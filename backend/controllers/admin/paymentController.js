import fs from 'fs';
import path from 'path';
import pool, { sql } from '../../config/db.js';
import logger from '../../utils/logger.js';
import { sendEmail } from '../../services/emailService.js';
import EmailEvents from '../../utils/emailEvents.js';
import { resolveInvoicePdfPath } from '../../utils/invoicePathResolver.js';

const METHOD_COLORS = {
    UPI: '#4F46E5',
    'Credit Card': '#0EA5E9',
    'Debit Card': '#22C55E',
    'Net Banking': '#F59E0B',
    Wallet: '#A855F7',
};

const formatINR = (val) => `₹${Math.round(Number(val || 0)).toLocaleString('en-IN')}`;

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

// Detect whether a payment record came from Razorpay or legacy Cashfree
const detectGatewayName = (rawJson, fallbackTxnId, dbGatewayName) => {
    const txn = String(fallbackTxnId || '').trim();
    if (rawJson) {
        try {
            const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
            if (parsed?.data?.payment?.cf_payment_id || parsed?.data?.payment_gateway_details) {
                return 'Cashfree';
            }
            if (
                parsed?.razorpay_payment_id ||
                parsed?.payload?.payment?.entity ||
                parsed?.payload?.order?.entity ||
                parsed?.entity === 'payment' ||
                parsed?.entity === 'order' ||
                parsed?.expired ||
                /^pay_|^order_/i.test(String(parsed?.id || ''))
            ) {
                return 'Razorpay';
            }
        } catch {
            // Fall through to ID / SP hint
        }
    }
    if (/^pay_|^order_/i.test(txn)) return 'Razorpay';
    if (dbGatewayName && !/cashfree/i.test(dbGatewayName)) return dbGatewayName;
    return rawJson ? 'Razorpay' : 'Razorpay (Initiated)';
};

// Parse Razorpay (or legacy Cashfree) GatewayResponse JSON safely for gateway IDs, ref & message
const parseGatewayMeta = (rawJson, fallbackTxnId, paymentId) => {
    const syntheticId = paymentId ? `PAY-${paymentId}` : null;
    const realDbTxnId = fallbackTxnId && fallbackTxnId !== syntheticId ? String(fallbackTxnId) : null;
    if (!rawJson) {
        return {
            gatewayTxnId: realDbTxnId || '-',
            gatewayRefNo: '-',
            gatewayMessage: '',
            webhookType: 'Initiated (No Webhook)',
            gatewayOrderId: '-',
        };
    }
    try {
        const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;

        // Legacy Cashfree payload support for historical orders
        if (parsed?.data?.payment || parsed?.data?.payment_gateway_details) {
            const pay = parsed?.data?.payment || {};
            const gw = parsed?.data?.payment_gateway_details || {};
            return {
                gatewayTxnId: String(pay.cf_payment_id || gw.gateway_payment_id || realDbTxnId || '-'),
                gatewayRefNo: String(pay.bank_reference || gw.gateway_order_id || '-'),
                gatewayMessage: String(pay.payment_message || ''),
                webhookType: String(parsed?.type || 'PAYMENT_WEBHOOK'),
                gatewayOrderId: String(gw.gateway_order_id || '-'),
            };
        }

        // Razorpay payment / order / webhook / timeout payloads
        const rzpPay = parsed?.payload?.payment?.entity || (parsed?.entity === 'payment' ? parsed : null);
        const rzpOrder = parsed?.payload?.order?.entity || parsed?.rzpOrder || (parsed?.entity === 'order' ? parsed : null);
        const acq = rzpPay?.acquirer_data || {};

        return {
            gatewayTxnId: String(
                rzpPay?.id ||
                parsed?.razorpay_payment_id ||
                (String(parsed?.id || '').startsWith('pay_') ? parsed.id : null) ||
                realDbTxnId ||
                '-'
            ),
            gatewayRefNo: String(
                acq.rrn ||
                acq.bank_transaction_id ||
                acq.upi_transaction_id ||
                acq.auth_code ||
                rzpOrder?.id ||
                rzpPay?.order_id ||
                '-'
            ),
            gatewayMessage: String(
                rzpPay?.error_description ||
                parsed?.error_description ||
                (parsed?.expired ? 'Checkout session expired (15 min timeout)' : '')
            ),
            webhookType: String(
                parsed?.event ||
                (parsed?.expired ? 'SESSION_EXPIRED' : rzpPay ? 'RAZORPAY_PAYMENT' : 'RAZORPAY_ORDER')
            ),
            gatewayOrderId: String(
                rzpPay?.order_id ||
                parsed?.razorpay_order_id ||
                rzpOrder?.id ||
                (String(parsed?.id || '').startsWith('order_') ? parsed.id : null) ||
                '-'
            ),
        };
    } catch {
        return {
            gatewayTxnId: realDbTxnId || '-',
            gatewayRefNo: '-',
            gatewayMessage: '',
            webhookType: 'PAYMENT_WEBHOOK',
            gatewayOrderId: '-',
        };
    }
};

// Format growth percentage string vs previous period window
const computeDeltaLabel = (current, prev) => {
    if (prev === null || prev === undefined) return null;
    const curNum = Number(current || 0);
    const prevNum = Number(prev || 0);
    if (prevNum === 0) {
        if (curNum === 0) return { label: '0.0% vs previous period', positive: true };
        return { label: '↑ +100% vs previous period', positive: true };
    }
    const diffPct = ((curNum - prevNum) / prevNum) * 100;
    const positive = diffPct >= 0;
    const arrow = positive ? '↑ +' : '↓ ';
    return {
        label: `${arrow}${diffPct.toFixed(1)}% vs previous period`,
        positive,
    };
};

// Normalize DB payment row into unified shape shared by Overview, Tables, Modals & CSV export
const mapPaymentRow = (row) => {
    const rawTxnId =
        row.TransactionId && !/^PAY-\d+$/i.test(String(row.TransactionId).trim())
            ? String(row.TransactionId).trim()
            : null;
    const gwMeta = parseGatewayMeta(row.GatewayResponse, rawTxnId, row.PaymentId);
    const displayStatus = row.DisplayStatus || 'Pending';
    const orderStatus =
        displayStatus === 'Refunded'
            ? 'Refunded'
            : displayStatus === 'Paid'
            ? 'Completed'
            : displayStatus === 'Failed'
            ? 'Failed'
            : 'Pending';

    return {
        paymentId: row.PaymentId,
        txnId: rawTxnId,
        orderId: row.OrderNumber || `ORD-${row.OrderId}`,
        numericOrderId: row.OrderId,
        invoiceNo: row.InvoiceNumber || null,
        hasInvoice: row.HasInvoice === 1 || row.HasInvoice === true || Boolean(row.InvoiceNumber),
        billingName: row.BillingName || row.FullName || 'Customer',
        billingAddress: row.BillingAddress || '',
        subTotalNumeric:
            row.InvoiceSubTotal !== undefined && row.InvoiceSubTotal !== null
                ? Number(row.InvoiceSubTotal)
                : Number((Number(row.PaymentAmount || 0) - Number(row.GSTAmount || 0)).toFixed(2)),
        gstAmountNumeric:
            row.InvoiceGSTAmount !== undefined && row.InvoiceGSTAmount !== null
                ? Number(row.InvoiceGSTAmount)
                : Number(row.GSTAmount || 0),
        invoiceDate: row.InvoiceDate ? formatDateTime(row.InvoiceDate) : null,
        userId: row.UserID || '-',
        name: row.FullName || 'User',
        email: row.EmailAddress || '-',
        mobile: row.MobileNumber || '-',
        avatar: buildAvatarUrl(row.ProfilePicturePath, row.FullName),
        packageId: row.PackageId,
        package: row.PackageName || 'Package',
        amount: formatAmountPlain(row.PaymentAmount),
        amountNumeric: Number(row.PaymentAmount || 0),
        packagePriceNumeric: Number(row.PackagePrice ?? row.PaymentAmount ?? 0),
        discountNumeric: Math.max(0, Number(row.PackagePrice ?? row.PaymentAmount ?? 0) - Number(row.PaymentAmount || 0)),
        paymentMethod: row.NormalizedMethod || 'Not Selected',
        paymentStatus: displayStatus,
        status: orderStatus,
        orderDate: formatDateTime(row.PaymentDate),
        orderInitiatedDate: formatDateTime(row.OrderDate || row.PaymentDate),
        rawDate: row.PaymentDate,
        gateway: detectGatewayName(row.GatewayResponse, rawTxnId, row.GatewayName),
        gatewayTxnId: gwMeta.gatewayTxnId,
        gatewayRefNo: gwMeta.gatewayRefNo,
        gatewayMessage: gwMeta.gatewayMessage,
        webhookType: gwMeta.webhookType,
        registeredOn: formatDateTime(row.UserRegisteredDate),
        isReconciled: Boolean(row.IsReconciled),
        latestRemarks: row.LatestTrailRemarks || '',
    };
};

// Map string tabMode query values to INT @TabMode for EV_AdminManagePayments
const TAB_MODE_TO_INT = {
    transactions: 1,
    verification: 2,
    reconciliation: 3,
    webhooks: 4,
};

// Map UI payment action strings to INT @TargetStatusId (Action 4)
const PAYMENT_ACTION_TO_STATUS_ID = {
    mark_successful: 2,
    successful: 2,
    verify: 2,
    mark_failed: 3,
    failed: 3,
    reconcile: 4,
    reconciled: 4,
};

// Map UI refund status strings to INT @TargetStatusId (Action 7)
const REFUND_STATUS_TO_ID = {
    requested: 1,
    'in progress': 2,
    in_progress: 2,
    rejected: 3,
    refunded: 4,
};

const resolveTabModeInt = (tabMode) => {
    const num = Number(tabMode);
    if (Number.isInteger(num) && num >= 1 && num <= 4) return num;
    return TAB_MODE_TO_INT[String(tabMode || 'transactions').trim().toLowerCase()] || 1;
};

// Apply common filters to mssql Request for EV_AdminManagePayments
const applyCommonPaymentFilters = (request, query = {}) => {
    request.input('StartDate', sql.DateTime, toNullableDate(query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(query.endDate));
    request.input('PackageId', sql.Int, toNullableInt(query.packageId));
    request.input('PaymentMethod', sql.VarChar(50), query.paymentMethod || null);
    request.input('StatusFilter', sql.VarChar(50), query.status || null);
    request.input('TabMode', sql.Int, resolveTabModeInt(query.tabMode));
    request.input('SearchQuery', sql.NVarChar(150), query.search?.trim() || null);
    request.input('PageNumber', sql.Int, parseInt(query.page, 10) || 1);
    request.input('PageSize', sql.Int, parseInt(query.limit, 10) || 10);
};

// GET /admin/payments/overview (ActionType 1)
export const getPaymentOverview = async (req, res) => {
    // #swagger.tags = ['Admin Payment']
    try {
        const request = pool.request();
        request.input('ActionType', sql.Int, 1);
        applyCommonPaymentFilters(request, req.query);

        const result = await request.execute('dbo.EV_AdminManagePayments');
        const kpiRow = result.recordsets[0]?.[0] || {};
        const trendRows = result.recordsets[1] || [];
        const methodRows = result.recordsets[2] || [];
        const packageRows = result.recordsets[3] || [];
        const recentRows = result.recordsets[4] || [];
        const packages = result.recordsets[5] || [];
        const dbMethods = result.recordsets[6] || [];

        const totalTxns = Number(kpiRow.TotalTransactions || 0);
        const successCount = Number(kpiRow.SuccessfulCount || 0);
        const pendingCount = Number(kpiRow.PendingCount || 0);
        const failedCount = Number(kpiRow.FailedCount || 0);
        const refundedCount = Number(kpiRow.RefundedCount || 0);
        const totalAmount = Number(kpiRow.TotalPaymentAmount || 0);
        const refundedAmount = Number(kpiRow.RefundedAmount || 0);

        const totalDelta = computeDeltaLabel(totalTxns, kpiRow.PrevTotalTransactions);
        const amountDelta = computeDeltaLabel(totalAmount, kpiRow.PrevTotalPaymentAmount);
        const successDelta = computeDeltaLabel(successCount, kpiRow.PrevSuccessfulCount);
        const pendingDelta = computeDeltaLabel(pendingCount, kpiRow.PrevPendingCount);
        const failedDelta = computeDeltaLabel(failedCount, kpiRow.PrevFailedCount);

        const pctOf = (count) => (totalTxns > 0 ? `${((count / totalTxns) * 100).toFixed(1)}%` : '0.0%');

        const methodSum = Math.max(
            1,
            methodRows.reduce((acc, m) => acc + Number(m.TotalAmount || 0), 0)
        );

        res.status(200).json({
            success: true,
            kpis: {
                totalTransactions: totalTxns,
                totalPaymentAmount: totalAmount,
                successfulCount: successCount,
                successfulPct: pctOf(successCount),
                pendingCount,
                pendingPct: pctOf(pendingCount),
                failedCount,
                failedPct: pctOf(failedCount),
                refundedCount,
                refundedAmount,
                deltas: {
                    totalTransactions: totalDelta,
                    totalPaymentAmount: amountDelta,
                    successfulCount: successDelta,
                    pendingCount: pendingDelta,
                    failedCount: failedDelta,
                },
            },
            trendData: trendRows.map((pt) => ({
                date: pt.DateLabel,
                amount: Number(pt.TotalAmount || 0),
                txns: Number(pt.TransactionCount || 0),
            })),
            methodBreakdown: methodRows.map((m, idx) => {
                const amt = Number(m.TotalAmount || 0);
                const fallbackColors = ['#4F46E5', '#0EA5E9', '#22C55E', '#F59E0B', '#A855F7'];
                return {
                    name: m.MethodName,
                    value: amt,
                    txns: Number(m.TransactionCount || 0),
                    pct: `${((amt / methodSum) * 100).toFixed(1)}%`,
                    amount: formatINR(amt),
                    color: METHOD_COLORS[m.MethodName] || fallbackColors[idx % fallbackColors.length],
                };
            }),
            packageBreakdown: packageRows.map((p) => {
                const txns = Number(p.TransactionCount || 0);
                const succ = Number(p.SuccessCount || 0);
                const rate = txns > 0 ? `${((succ / txns) * 100).toFixed(1)}%` : '0.0%';
                return {
                    packageId: p.PackageId,
                    name: p.PackageName,
                    txns: txns.toLocaleString('en-IN'),
                    amount: formatINR(p.TotalAmount),
                    rate,
                };
            }),
            recentPayments: recentRows.map(mapPaymentRow),
            packages: packages.map((p) => ({
                packageId: p.PackageId,
                packageName: p.PackageName,
                price: Number(p.Price || 0),
            })),
            methods: dbMethods.map((m) => m.MethodName).filter(Boolean),
        });
    } catch (error) {
        logger.error(`Error fetching admin payment overview: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch payment overview' });
    }
};

// GET /admin/payments/transactions (ActionType 2)
export const getPaymentTransactions = async (req, res) => {
    // #swagger.tags = ['Admin Payment']
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const request = pool.request();
        request.input('ActionType', sql.Int, 2);
        applyCommonPaymentFilters(request, req.query);

        const result = await request.execute('dbo.EV_AdminManagePayments');
        const statsRow = result.recordsets[0]?.[0] || {};
        const rawRows = result.recordsets[1] || [];
        const packages = result.recordsets[2] || [];
        const dbMethods = result.recordsets[3] || [];
        const eligibleRows = result.recordsets[4] || [];

        const globalTotal = Number(statsRow.GlobalTotalTransactions || 0);
        const filteredTotal = Number(statsRow.FilteredCount || 0);
        const gPct = (n) => (globalTotal > 0 ? `${((Number(n || 0) / globalTotal) * 100).toFixed(1)}%` : '0.0%');

        res.status(200).json({
            success: true,
            stats: {
                totalTransactions: globalTotal,
                successfulCount: Number(statsRow.GlobalSuccessfulCount || 0),
                successfulPct: gPct(statsRow.GlobalSuccessfulCount),
                pendingCount: Number(statsRow.GlobalPendingCount || 0),
                pendingPct: gPct(statsRow.GlobalPendingCount),
                failedCount: Number(statsRow.GlobalFailedCount || 0),
                failedPct: gPct(statsRow.GlobalFailedCount),
                refundedCount: Number(statsRow.GlobalRefundedCount || 0),
                refundedPct: gPct(statsRow.GlobalRefundedCount),
            },
            transactions: rawRows.map(mapPaymentRow),
            packages: packages.map((p) => ({
                packageId: p.PackageId,
                packageName: p.PackageName,
                price: Number(p.Price || 0),
            })),
            methods: dbMethods.map((m) => m.MethodName).filter(Boolean),
            eligiblePayments: eligibleRows.map((p) => ({
                paymentId: p.PaymentId,
                txnId: p.TransactionId,
                orderId: p.OrderNumber,
                name: p.FullName || 'User',
                package: p.PackageName || 'Package',
                amount: formatAmountPlain(p.PaymentAmount),
                paymentMethod: p.NormalizedMethod || 'Not Selected',
            })),
            pagination: {
                page,
                limit,
                total: filteredTotal,
                totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
            },
        });
    } catch (error) {
        logger.error(`Error fetching admin payment transactions: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch payment transactions' });
    }
};

// GET /admin/payments/:paymentId (ActionType 3)
export const getPaymentDetails = async (req, res) => {
    // #swagger.tags = ['Admin Payment']
    try {
        const paymentId = toNullableInt(req.params.paymentId);
        if (!paymentId) {
            return res.status(400).json({ success: false, message: 'Valid Payment ID is required.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 3);
        request.input('PaymentId', sql.Int, paymentId);

        const result = await request.execute('dbo.EV_AdminManagePayments');
        const raw = result.recordsets[0]?.[0];
        const trailRows = result.recordsets[1] || [];

        if (!raw) {
            return res.status(404).json({ success: false, message: 'Payment record not found.' });
        }

        const mapped = mapPaymentRow(raw);
        const resolvedInvoicePath =
            raw.InvoicePath || raw.InvoiceNumber ? await resolveInvoicePdfPath(raw) : null;
        const cityLabel = raw.City && !/^\d+$/.test(String(raw.City).trim()) ? raw.City : null;
        const locationParts = [cityLabel, raw.State, raw.Country].filter(Boolean);

        res.status(200).json({
            success: true,
            payment: {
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
        logger.error(`Error fetching payment details: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch payment details' });
    }
};

// PATCH /admin/payments/status (ActionType 4)
export const updatePaymentStatus = async (req, res) => {
    // #swagger.tags = ['Admin Payment']
    try {
        const { paymentIds = [], action = 'mark_successful', remarks = '' } = req.body;
        const normalizedIds = (Array.isArray(paymentIds) ? paymentIds : [paymentIds])
            .map((id) => parseInt(id, 10))
            .filter((id) => !Number.isNaN(id));

        if (normalizedIds.length === 0) {
            return res.status(400).json({ success: false, message: 'Select at least one payment record.' });
        }

        const numericAction = Number(action);
        const targetStatusId = Number.isInteger(numericAction) && [2, 3, 4].includes(numericAction)
            ? numericAction
            : PAYMENT_ACTION_TO_STATUS_ID[String(action || '').trim().toLowerCase()];

        if (!targetStatusId) {
            return res.status(400).json({ success: false, message: 'Invalid target payment action.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 4);
        request.input('PaymentIds', sql.VarChar(sql.MAX), normalizedIds.join(','));
        request.input('TargetStatusId', sql.Int, targetStatusId);
        request.input('Remarks', sql.NVarChar(255), String(remarks).trim() || null);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePayments');
        const dbRes = result.recordset?.[0] || {};
        if (dbRes.Success === 0) {
            return res.status(400).json({ success: false, message: dbRes.Message || 'Status update failed.' });
        }

        res.status(200).json({
            success: true,
            message: dbRes.Message || 'Payment status updated successfully.',
            affectedCount: Number(dbRes.AffectedCount || 0),
        });
    } catch (error) {
        logger.error(`Error updating payment status: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to update payment status' });
    }
};

// GET /admin/payments/refunds (ActionType 5)
export const getPaymentRefunds = async (req, res) => {
    // #swagger.tags = ['Admin Payment']
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const request = pool.request();
        request.input('ActionType', sql.Int, 5);
        applyCommonPaymentFilters(request, { ...req.query, paymentMethod: req.query.refundMethod || req.query.paymentMethod });

        const result = await request.execute('dbo.EV_AdminManagePayments');
        const statsRow = result.recordsets[0]?.[0] || {};
        const rawRows = result.recordsets[1] || [];
        const packages = result.recordsets[2] || [];
        const dbMethods = result.recordsets[3] || [];
        const eligibleRows = result.recordsets[4] || [];

        const totalRefunds = Number(statsRow.TotalRefunds || 0);
        const filteredTotal = Number(statsRow.FilteredCount || 0);
        const rPct = (n) => (totalRefunds > 0 ? `${((Number(n || 0) / totalRefunds) * 100).toFixed(1)}%` : '0.0%');

        res.status(200).json({
            success: true,
            stats: {
                totalRefunds,
                refundedCount: Number(statsRow.RefundedCount || 0),
                refundedPct: rPct(statsRow.RefundedCount),
                inProgressCount: Number(statsRow.InProgressCount || 0),
                inProgressPct: rPct(statsRow.InProgressCount),
                rejectedCount: Number(statsRow.RejectedCount || 0),
                rejectedPct: rPct(statsRow.RejectedCount),
                requestedCount: Number(statsRow.RequestedCount || 0),
                requestedPct: rPct(statsRow.RequestedCount),
            },
            refunds: rawRows.map((r) => ({
                trailId: r.RefundTrailId,
                refundId: r.RefundId,
                orderId: r.OrderNumber,
                paymentId: r.PaymentId,
                txnId:
                    r.TransactionId && !/^PAY-\d+$/i.test(String(r.TransactionId).trim())
                        ? String(r.TransactionId).trim()
                        : null,
                userId: r.UserID || '-',
                name: r.FullName || 'User',
                email: r.EmailAddress || '-',
                avatar: buildAvatarUrl(r.ProfilePicturePath, r.FullName),
                packageId: r.PackageId,
                package: r.PackageName || 'Package',
                amount: formatAmountPlain(r.RefundAmount),
                amountNumeric: Number(r.RefundAmount || 0),
                requestDate: formatDateTime(r.RequestDate),
                refundMethod: r.RefundMethod || 'Original Method',
                status: r.RefundStatus || 'Requested',
                reason: r.Reason || '-',
                adminRemarks: r.AdminRemarks || '',
            })),
            packages: packages.map((p) => ({
                packageId: p.PackageId,
                packageName: p.PackageName,
                price: Number(p.Price || 0),
            })),
            methods: dbMethods.map((m) => m.MethodName).filter(Boolean),
            eligiblePayments: eligibleRows.map((p) => ({
                paymentId: p.PaymentId,
                txnId: p.TransactionId,
                orderId: p.OrderNumber,
                name: p.FullName || 'User',
                package: p.PackageName || 'Package',
                amount: formatAmountPlain(p.PaymentAmount),
                paymentMethod: p.NormalizedMethod || 'Not Selected',
            })),
            pagination: {
                page,
                limit,
                total: filteredTotal,
                totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
            },
        });
    } catch (error) {
        logger.error(`Error fetching payment refunds: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch payment refunds' });
    }
};

// POST /admin/payments/refunds (ActionType 6)
export const initiatePaymentRefund = async (req, res) => {
    // #swagger.tags = ['Admin Payment']
    try {
        const {
            orderId = '',
            txnId = '',
            paymentId = null,
            refundMethod = 'Original Method',
            reason = '',
            remarks = '',
        } = req.body;

        if ((!orderId.trim() && !txnId.trim() && !paymentId) || !String(reason).trim()) {
            return res.status(400).json({
                success: false,
                message: 'Order ID or Transaction ID and Refund Reason are required.',
            });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 6);
        request.input('OrderIdentifier', sql.NVarChar(100), orderId.trim() || null);
        request.input('TransactionIdentifier', sql.NVarChar(100), txnId.trim() || null);
        request.input('PaymentId', sql.Int, toNullableInt(paymentId));
        request.input('RefundMethod', sql.NVarChar(50), refundMethod || 'Original Method');
        request.input('Reason', sql.NVarChar(255), reason.trim());
        request.input('Remarks', sql.NVarChar(255), remarks?.trim() || null);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePayments');
        const dbRes = result.recordset?.[0] || {};
        if (dbRes.Success === 0) {
            return res.status(400).json({ success: false, message: dbRes.Message || 'Unable to initiate refund.' });
        }

        res.status(200).json({
            success: true,
            message: dbRes.Message || 'Refund request initiated.',
            refundId: dbRes.RefundId || null,
        });
    } catch (error) {
        logger.error(`Error initiating payment refund: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to initiate payment refund' });
    }
};

// PATCH /admin/payments/refunds/status (ActionType 7)
export const updateRefundStatus = async (req, res) => {
    // #swagger.tags = ['Admin Payment']
    try {
        const { refundIds = [], status = '', remarks = '' } = req.body;
        const trailIds = (Array.isArray(refundIds) ? refundIds : [refundIds])
            .map((raw) => parseInt(String(raw).replace(/^RFD/i, ''), 10))
            .filter((id) => !Number.isNaN(id));

        if (trailIds.length === 0 || !status) {
            return res.status(400).json({ success: false, message: 'Refund ID(s) and target status are required.' });
        }

        const numericRefundStatus = Number(status);
        const targetStatusId = Number.isInteger(numericRefundStatus) && numericRefundStatus >= 1 && numericRefundStatus <= 4
            ? numericRefundStatus
            : REFUND_STATUS_TO_ID[String(status || '').trim().toLowerCase()];

        if (!targetStatusId) {
            return res.status(400).json({ success: false, message: 'Invalid target refund status.' });
        }

        if (targetStatusId === 3 && !String(remarks).trim()) {
            return res.status(400).json({ success: false, message: 'Resolution remarks are required when rejecting a refund request.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 7);
        request.input('RefundIds', sql.VarChar(sql.MAX), trailIds.join(','));
        request.input('TargetStatusId', sql.Int, targetStatusId);
        request.input('Remarks', sql.NVarChar(255), String(remarks).trim() || null);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePayments');
        const dbRes = result.recordset?.[0] || {};
        if (dbRes.Success === 0) {
            return res.status(400).json({ success: false, message: dbRes.Message || 'Unable to update refund status.' });
        }

        res.status(200).json({
            success: true,
            message: dbRes.Message || 'Refund status updated successfully.',
            affectedCount: Number(dbRes.AffectedCount || 0),
        });
    } catch (error) {
        logger.error(`Error updating refund status: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to update refund status' });
    }
};

// GET /admin/payments/:paymentId/invoice (Streams real Invoice PDF strictly from file path on disk/UNC)
export const downloadPaymentInvoice = async (req, res) => {
    // #swagger.tags = ['Admin Payment']
    try {
        const paymentId = toNullableInt(req.params.paymentId);
        if (!paymentId) {
            return res.status(400).json({ success: false, message: 'Valid Payment ID is required.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 3);
        request.input('PaymentId', sql.Int, paymentId);
        const result = await request.execute('dbo.EV_AdminManagePayments');
        const raw = result.recordsets[0]?.[0];

        if (!raw) {
            return res.status(404).json({ success: false, message: 'Payment record not found.' });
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
        logger.error(`Error downloading payment invoice: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to download payment invoice' });
    }
};

// POST /admin/payments/:paymentId/resend-invoice (Dispatches INVOICE_GENERATED email with PDF attachment if present at path)
export const resendPaymentInvoice = async (req, res) => {
    // #swagger.tags = ['Admin Payment']
    try {
        const paymentId = toNullableInt(req.params.paymentId);
        if (!paymentId) {
            return res.status(400).json({ success: false, message: 'Valid Payment ID is required.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 3);
        request.input('PaymentId', sql.Int, paymentId);
        const result = await request.execute('dbo.EV_AdminManagePayments');
        const raw = result.recordsets[0]?.[0];

        if (!raw) {
            return res.status(404).json({ success: false, message: 'Payment record not found.' });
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
                InvoiceAmount: formatINR(raw.InvoiceTotalAmount ?? raw.PaymentAmount),
            },
            attachments,
        });

        res.status(200).json({
            success: true,
            message: `Invoice ${raw.InvoiceNumber} resent to ${raw.EmailAddress}.`,
        });
    } catch (error) {
        logger.error(`Error resending payment invoice: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to resend payment invoice' });
    }
};
