import path from 'path';
import pool, { sql } from '../../config/db.js';
import logger from '../../utils/logger.js';
import { sendEmail } from '../../services/emailService.js';
import EmailEvents from '../../utils/emailEvents.js';
import { generateAndSaveInvoice, getInvoicesRepositoryPath } from '../../services/invoiceService.js';
import { canReachUncHost, resolveInvoicePdfPath } from '../../utils/invoicePathResolver.js';

const formatAmountPlain = (val) => Math.round(Number(val || 0)).toLocaleString('en-IN');

const formatDateTime = (dateVal) => {
    if (!dateVal) return '-';
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return '-';
    const datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    return `${datePart}, ${timePart}`;
};

const toNullableInt = (val) => {
    if (val === undefined || val === null || val === '' || val === 'all') return null;
    const parsed = parseInt(val, 10);
    return Number.isNaN(parsed) ? null : parsed;
};

const toNullableDate = (val) => {
    if (!val) return null;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? null : d;
};

const buildAvatarUrl = (picturePath, fullName = 'User') => {
    if (!picturePath || !String(picturePath).trim()) {
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName || 'User')}&background=eef2ff&color=4f46e5`;
    }
    const raw = String(picturePath).trim();
    if (/^https?:\/\//i.test(raw)) return raw;
    const baseUrl = String(process.env.APP_URL || '').replace(/\/+$/, '');
    const normalized = raw.replace(/\\/g, '/');
    const userDataIdx = normalized.toLowerCase().indexOf('userdata');
    if (userDataIdx !== -1) {
        const rel = normalized.substring(userDataIdx);
        return baseUrl ? `${baseUrl}/${rel}` : `/${rel}`;
    }
    const cleanRel = normalized.replace(/^\/+/, '');
    return baseUrl ? `${baseUrl}/avatars/${cleanRel}` : `/avatars/${cleanRel}`;
};

const stripHtmlText = (html = '') => {
    if (!html) return '';
    return String(html)
        .replace(/<\/li>/gi, ' • ')
        .replace(/<br\s*\/?>/gi, ' • ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/\s+/g, ' ')
        .replace(/(?:\s*•\s*)+/g, ' • ')
        .replace(/^[\s•]+|[\s•]+$/g, '')
        .trim();
};

const TAB_MODE_TO_INT = {
    orders: 1,
    invoices: 2,
    refunds: 3,
    history: 4,
    exceptions: 5,
};

const ORDER_ACTION_TO_STATUS_ID = {
    pending: 1,
    mark_pending: 1,
    completed: 2,
    mark_completed: 2,
    failed: 3,
    mark_failed: 3,
    cancelled: 4,
    refunded: 4,
    mark_refunded: 4,
};

const resolveTabModeInt = (tabMode) => {
    const num = Number(tabMode);
    if (Number.isInteger(num) && num >= 1 && num <= 5) return num;
    return TAB_MODE_TO_INT[String(tabMode || 'orders').trim().toLowerCase()] || 1;
};

const applyOrderFilters = (request, query = {}) => {
    request.input('TabMode', sql.Int, resolveTabModeInt(query.tabMode));
    request.input('StartDate', sql.DateTime, toNullableDate(query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(query.endDate));
    request.input('PackageId', sql.Int, toNullableInt(query.packageId));
    request.input('PaymentMethod', sql.VarChar(50), query.paymentMethod || null);
    request.input('StatusFilter', sql.VarChar(50), query.status || null);
    request.input('SearchQuery', sql.NVarChar(150), query.search?.trim() || null);
    request.input('PageNumber', sql.Int, parseInt(query.page, 10) || 1);
    request.input('PageSize', sql.Int, parseInt(query.limit, 10) || 10);
};

const detectOrderGateway = (rawJson, txnId, dbGatewayName) => {
    if (rawJson) {
        try {
            const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
            if (parsed?.data?.payment?.cf_payment_id || parsed?.data?.payment_gateway_details) {
                return 'Cashfree';
            }
            if (
                parsed?.razorpay_payment_id ||
                parsed?.payload?.payment?.entity ||
                parsed?.entity === 'payment' ||
                parsed?.entity === 'order' ||
                parsed?.expired ||
                /^pay_|^order_/i.test(String(parsed?.id || ''))
            ) {
                return 'Razorpay';
            }
        } catch {
            // Fall through
        }
    }
    if (/^pay_|^order_/i.test(String(txnId || '').trim())) return 'Razorpay';
    if (dbGatewayName && !/cashfree/i.test(dbGatewayName)) return dbGatewayName;
    return rawJson ? 'Razorpay' : 'Razorpay (Initiated)';
};

// Normalize SP order row for Admin Orders tables, modals & CSV export
const mapOrderRow = (row) => {
    const rawTxnId =
        row.TransactionId && !/^PAY-\d+$/i.test(String(row.TransactionId).trim())
            ? String(row.TransactionId).trim()
            : null;
    const totalNumeric = Number(row.TotalAmount || 0);
    const gstNumeric = Number(row.GSTAmount || 0);
    const pkgPriceNumeric = Number(row.PackagePrice ?? totalNumeric);

    return {
        id: row.OrderId,
        numericOrderId: row.OrderId,
        orderId: row.OrderNumber || `ORD-${row.OrderId}`,
        paymentId: row.PaymentId || null,
        txnId: rawTxnId,
        invoiceId: row.InvoiceId || null,
        invoiceNo: row.InvoiceNumber || null,
        hasInvoice: row.HasInvoice === 1 || row.HasInvoice === true || Boolean(row.InvoiceNumber),
        billingName: row.BillingName || row.FullName || 'Customer',
        billingAddress: row.BillingAddress || '',
        subTotalNumeric:
            row.InvoiceSubTotal !== undefined && row.InvoiceSubTotal !== null
                ? Number(row.InvoiceSubTotal)
                : Number((totalNumeric - gstNumeric).toFixed(2)),
        gstAmountNumeric:
            row.InvoiceGSTAmount !== undefined && row.InvoiceGSTAmount !== null
                ? Number(row.InvoiceGSTAmount)
                : gstNumeric,
        amountNumeric: totalNumeric,
        packagePriceNumeric: pkgPriceNumeric,
        discountNumeric: Math.max(0, pkgPriceNumeric - totalNumeric),
        amount: formatAmountPlain(totalNumeric),
        invoiceDate: row.InvoiceDate ? formatDateTime(row.InvoiceDate) : null,
        userId: row.UserID || '-',
        name: row.FullName || 'User',
        email: row.EmailAddress || '-',
        mobile: row.MobileNumber || '-',
        avatar: buildAvatarUrl(row.ProfilePicturePath, row.FullName),
        packageId: row.PackageId || null,
        package: row.PackageName || 'Package',
        paymentMethod: row.NormalizedMethod || 'Not Selected',
        gateway: detectOrderGateway(row.GatewayResponse, row.TransactionId, row.GatewayName),
        status: row.DisplayStatus || 'Pending',
        paymentStatus: row.PaymentStatusDisplay || 'Pending',
        orderDate: formatDateTime(row.OrderDate),
        paymentDate: row.PaymentDate ? formatDateTime(row.PaymentDate) : null,
        trailDate: row.TrailDate ? formatDateTime(row.TrailDate) : null,
        rawDate: row.OrderDate,
        latestRemarks: row.LatestTrailRemarks || '',
        latestChangedBy: row.LatestChangedByName || 'System',
        isRefunded: Boolean(row.IsRefunded),
    };
};

const bindOrderTarget = (request, rawParam) => {
    const numericId = /^\d+$/.test(String(rawParam || '').trim()) ? parseInt(rawParam, 10) : null;
    if (numericId) {
        request.input('OrderId', sql.Int, numericId);
        request.input('OrderIdentifier', sql.NVarChar(100), null);
    } else {
        request.input('OrderId', sql.Int, null);
        request.input('OrderIdentifier', sql.NVarChar(100), String(rawParam || '').trim() || null);
    }
};

// GET /admin/orders (ActionType 1)
export const getOrdersList = async (req, res) => {
    // #swagger.tags = ['Admin Order']
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const request = pool.request();
        request.input('ActionType', sql.Int, 1);
        applyOrderFilters(request, req.query);

        const result = await request.execute('dbo.EV_AdminManageOrders');
        const statsRow = result.recordsets[0]?.[0] || {};
        const rawRows = result.recordsets[1] || [];
        const packages = result.recordsets[2] || [];
        const dbMethods = result.recordsets[3] || [];

        const filteredTotal = Number(statsRow.FilteredCount || 0);

        res.status(200).json({
            success: true,
            stats: {
                total: Number(statsRow.TotalOrders || 0),
                completed: Number(statsRow.CompletedOrders || 0),
                pending: Number(statsRow.PendingOrders || 0),
                failed: Number(statsRow.FailedOrders || 0),
                refunded: Number(statsRow.RefundedOrders || 0),
            },
            tabCounts: {
                orders: Number(statsRow.TotalOrders || 0),
                invoices: Number(statsRow.InvoicesCount || 0),
                refunds: Number(statsRow.RefundsTabCount || 0),
                history: Number(statsRow.HistoryTabCount || 0),
                exceptions: Number(statsRow.ExceptionsTabCount || 0),
            },
            orders: rawRows.map(mapOrderRow),
            packages: packages.map((p) => ({
                packageId: p.PackageId,
                packageName: p.PackageName,
                price: Number(p.Price || 0),
            })),
            methods: dbMethods.map((m) => m.MethodName).filter(Boolean),
            pagination: {
                page,
                limit,
                total: filteredTotal,
                totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
            },
        });
    } catch (error) {
        logger.error(`Error fetching admin orders: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch orders' });
    }
};

// GET /admin/orders/:orderId (ActionType 2)
export const getOrderDetails = async (req, res) => {
    // #swagger.tags = ['Admin Order']
    try {
        const orderParam = req.params.orderId;
        if (!orderParam) {
            return res.status(400).json({ success: false, message: 'Order ID or Order Number is required.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 2);
        bindOrderTarget(request, orderParam);

        const result = await request.execute('dbo.EV_AdminManageOrders');
        const raw = result.recordsets[0]?.[0];
        const trailRows = result.recordsets[1] || [];

        if (!raw) {
            return res.status(404).json({ success: false, message: 'Order record not found.' });
        }

        const mapped = mapOrderRow(raw);
        const resolvedInvoicePath =
            raw.InvoicePath || raw.InvoiceNumber ? await resolveInvoicePdfPath(raw) : null;
        const locationParts = [raw.CityName, raw.StateName, raw.CountryName].filter(Boolean);

        res.status(200).json({
            success: true,
            order: {
                ...mapped,
                dob: raw.DateOfBirth ? formatDateTime(raw.DateOfBirth).split(',')[0] : '-',
                location: locationParts.length > 0 ? locationParts.join(', ') : '-',
                packageDescription: stripHtmlText(raw.PackageDescription),
                invoicePath: raw.InvoicePath || null,
                invoiceFileExists: Boolean(resolvedInvoicePath),
                customerUuid: raw.CustomerUUID || null,
                totalCourses: Number(raw.TotalCourses || 0),
                totalEBooks: Number(raw.TotalEBooks || 0),
                totalAudio: Number(raw.TotalAudio || 0),
                hasActivePackageAccess: Boolean(raw.HasActivePackageAccess),
                trail: trailRows.map((t) => ({
                    trailId: t.TrailId,
                    prevStatusId: t.PrevStatusId,
                    nextStatusId: t.NextStatusId,
                    comments: t.Comments || '',
                    changedBy: t.ChangedByName || 'System',
                    modifiedDate: formatDateTime(t.ModifiedDate),
                })),
            },
        });
    } catch (error) {
        logger.error(`Error fetching order details: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch order details' });
    }
};

// PATCH /admin/orders/status (ActionType 3)
export const updateOrderStatus = async (req, res) => {
    // #swagger.tags = ['Admin Order']
    try {
        const { orderIds, action, statusId, remarks } = req.body;
        const normalizedIds = Array.isArray(orderIds)
            ? orderIds.filter((x) => Number.isInteger(Number(x))).join(',')
            : String(orderIds || '');

        if (!normalizedIds) {
            return res.status(400).json({ success: false, message: 'Select at least one order.' });
        }

        const targetStatusId =
            toNullableInt(statusId) ||
            ORDER_ACTION_TO_STATUS_ID[String(action || '').trim().toLowerCase()];

        if (!targetStatusId) {
            return res.status(400).json({ success: false, message: 'Invalid order status action.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 3);
        request.input('OrderIds', sql.VarChar(sql.MAX), normalizedIds);
        request.input('TargetStatusId', sql.Int, targetStatusId);
        request.input('Remarks', sql.NVarChar(255), remarks || null);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManageOrders');
        const row = result.recordsets[0]?.[0] || {};
        const success = Number(row.Success) === 1;

        res.status(success ? 200 : 400).json({
            success,
            message: row.Message || (success ? 'Order status updated.' : 'Failed to update order status.'),
            affectedCount: Number(row.AffectedCount || 0),
        });
    } catch (error) {
        logger.error(`Error updating order status: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to update order status' });
    }
};

// POST /admin/orders/generate-invoices (Generates PDFs + DB records for Completed orders missing an invoice)
export const generateOrderInvoices = async (req, res) => {
    // #swagger.tags = ['Admin Order']
    try {
        const rawIds = Array.isArray(req.body?.orderIds) ? req.body.orderIds : [];
        const numericIds = rawIds
            .map((x) => parseInt(x, 10))
            .filter((n) => Number.isInteger(n) && n > 0);

        if (numericIds.length === 0) {
            return res.status(400).json({ success: false, message: 'Select at least one order to generate invoices.' });
        }

        const baseRepoPath = process.env.INVOICE_REPOSITORY_PATH || (await getInvoicesRepositoryPath());
        const uncMatch = String(baseRepoPath || '').match(/^\\\\([^\\]+)\\/);
        if (uncMatch && !(await canReachUncHost(uncMatch[1]))) {
            return res.status(503).json({
                success: false,
                message: `Invoice repository path (${baseRepoPath}) is not reachable from this server.`,
            });
        }

        let generatedCount = 0;
        let skippedCount = 0;

        for (const oid of numericIds) {
            const request = pool.request();
            request.input('ActionType', sql.Int, 2);
            request.input('OrderId', sql.Int, oid);
            const result = await request.execute('dbo.EV_AdminManageOrders');
            const raw = result.recordsets[0]?.[0];

            if (!raw || raw.DisplayStatus !== 'Completed' || raw.InvoiceId || raw.InvoiceNumber) {
                skippedCount += 1;
                continue;
            }

            await generateAndSaveInvoice({
                orderNumber: raw.OrderNumber,
                orderId: raw.OrderId,
                userUuid: raw.CustomerUUID,
                customerDetails: {
                    name: raw.FullName,
                    email: raw.EmailAddress,
                    phone: raw.MobileNumber,
                    addressLine1: raw.AddressLine1,
                    addressLine2: raw.AddressLine2,
                    city: raw.CityName,
                    state: raw.StateName,
                    postalCode: raw.Pincode,
                    country: raw.CountryName,
                },
                packageDetails: {
                    packageName: raw.PackageName,
                    price: raw.TotalAmount,
                },
                paymentDetails: {
                    paymentDate: raw.PaymentDate || raw.OrderDate,
                    paymentMethod: raw.NormalizedMethod,
                    transactionId: raw.TransactionId || raw.OrderNumber,
                },
            });
            generatedCount += 1;
        }

        res.status(200).json({
            success: generatedCount > 0,
            generatedCount,
            skippedCount,
            message:
                generatedCount > 0
                    ? `Generated ${generatedCount} invoice(s)${skippedCount ? ` (${skippedCount} skipped as already invoiced or not Completed)` : ''}.`
                    : 'Selected orders are either not Completed or already have invoices.',
        });
    } catch (error) {
        logger.error(`Error generating order invoices: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to generate invoices' });
    }
};

// GET /admin/orders/export (ActionType 4)
export const exportOrders = async (req, res) => {
    // #swagger.tags = ['Admin Order']
    try {
        const request = pool.request();
        request.input('ActionType', sql.Int, 4);
        request.input('TabMode', sql.Int, resolveTabModeInt(req.query.tabMode));
        request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
        request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
        request.input('PackageId', sql.Int, toNullableInt(req.query.packageId));
        request.input('PaymentMethod', sql.VarChar(50), req.query.paymentMethod || null);
        request.input('StatusFilter', sql.VarChar(50), req.query.status || null);
        request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
        request.input('OrderIds', sql.VarChar(sql.MAX), req.query.orderIds || null);

        const result = await request.execute('dbo.EV_AdminManageOrders');
        const rows = result.recordsets[0] || [];

        const headers = [
            'Order ID',
            'Invoice No',
            'Transaction ID',
            'User ID',
            'User Name',
            'Email',
            'Package',
            'Amount (INR)',
            'GST (INR)',
            'Payment Method',
            'Order Date',
            'Status',
        ];
        const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const csvLines = [
            headers.map(escapeCell).join(','),
            ...rows.map((r) =>
                [
                    r.OrderNumber,
                    r.InvoiceNumber || '-',
                    r.TransactionId || 'Not generated yet',
                    r.UserID || '-',
                    r.FullName || '-',
                    r.EmailAddress || '-',
                    r.PackageName || '-',
                    Number(r.TotalAmount || 0).toFixed(2),
                    Number(r.GSTAmount || 0).toFixed(2),
                    r.NormalizedMethod || 'Not Selected',
                    formatDateTime(r.OrderDate),
                    r.DisplayStatus || 'Pending',
                ]
                    .map(escapeCell)
                    .join(',')
            ),
        ];

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="orders_export.csv"');
        res.status(200).send(csvLines.join('\n'));
    } catch (error) {
        logger.error(`Error exporting admin orders: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to export orders' });
    }
};

// GET /admin/orders/:orderId/invoice (Streams real Invoice PDF strictly from stored InvoicePath / repo path)
export const downloadOrderInvoice = async (req, res) => {
    // #swagger.tags = ['Admin Order']
    try {
        const orderParam = req.params.orderId;
        if (!orderParam) {
            return res.status(400).json({ success: false, message: 'Valid Order ID is required.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 2);
        bindOrderTarget(request, orderParam);

        const result = await request.execute('dbo.EV_AdminManageOrders');
        const raw = result.recordsets[0]?.[0];

        if (!raw) {
            return res.status(404).json({ success: false, message: 'Order record not found.' });
        }

        const filePath = await resolveInvoicePdfPath(raw);
        if (!filePath) {
            return res.status(404).json({
                success: false,
                message: 'Invoice PDF does not exist at the configured path.',
            });
        }

        const downloadName = path.basename(filePath);
        res.download(filePath, downloadName);
    } catch (error) {
        logger.error(`Error downloading order invoice: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to download order invoice' });
    }
};

// POST /admin/orders/:orderId/resend-invoice
export const resendOrderInvoice = async (req, res) => {
    // #swagger.tags = ['Admin Order']
    try {
        const orderParam = req.params.orderId;
        if (!orderParam) {
            return res.status(400).json({ success: false, message: 'Valid Order ID is required.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 2);
        bindOrderTarget(request, orderParam);

        const result = await request.execute('dbo.EV_AdminManageOrders');
        const raw = result.recordsets[0]?.[0];

        if (!raw) {
            return res.status(404).json({ success: false, message: 'Order record not found.' });
        }
        if (!raw.EmailAddress) {
            return res.status(400).json({ success: false, message: 'Customer email address is missing.' });
        }
        if (!raw.InvoiceNumber && !raw.InvoicePath) {
            return res.status(400).json({
                success: false,
                message: 'No generated invoice exists in Tb_Invoice for this order yet.',
            });
        }

        const filePath = await resolveInvoicePdfPath(raw);
        const attachments = filePath
            ? [
                  {
                      filename: `Invoice_${raw.InvoiceNumber || path.basename(filePath, '.pdf')}.pdf`,
                      path: filePath,
                      contentType: 'application/pdf',
                  },
              ]
            : [];

        await sendEmail({
            eventId: EmailEvents.INVOICE_GENERATED,
            to: raw.EmailAddress,
            replacements: {
                FullName: raw.FullName || 'Valued Member',
                InvoiceNumber: raw.InvoiceNumber,
                OrderId: raw.OrderNumber,
                InvoiceDate: raw.InvoiceDate
                    ? new Date(raw.InvoiceDate).toLocaleDateString('en-IN')
                    : new Date().toLocaleDateString('en-IN'),
                PackageName: raw.PackageName || 'Package',
                InvoiceAmount: `₹${formatAmountPlain(raw.InvoiceTotalAmount ?? raw.TotalAmount)}`,
            },
            attachments,
        });

        res.status(200).json({
            success: true,
            message: `Invoice ${raw.InvoiceNumber} resent to ${raw.EmailAddress}.`,
        });
    } catch (error) {
        logger.error(`Error resending order invoice: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to resend order invoice' });
    }
};
