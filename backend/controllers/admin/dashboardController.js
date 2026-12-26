import pool, { sql } from '../../config/db.js';
import logger from '../../utils/logger.js';
import { decryptData } from '../../utils/encryption.js';

const toNullableInt = (val) => {
  if (val === undefined || val === null || val === '' || val === 'all') return null;
  const parsed = parseInt(val, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

const toNullableDate = (val) => {
  if (!val) return null;
  const str = String(val).trim();
  const ddmmyyyy = str.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
  if (ddmmyyyy) {
    const [, dd, mm, yyyy] = ddmmyyyy;
    const parsed = new Date(`${yyyy}-${mm}-${dd}T00:00:00.000Z`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const PERIOD_TO_INT = {
  daily: 1,
  weekly: 2,
  monthly: 3,
};

const resolvePeriodInt = (val, fallback = 3) => {
  const num = Number(val);
  if (Number.isInteger(num) && num >= 1 && num <= 3) return num;
  return PERIOD_TO_INT[String(val || '').trim().toLowerCase()] || fallback;
};

const KYC_STATUS_TO_INT = {
  pending: 1,
  approved: 2,
  verified: 2,
  rejected: 3,
  'under review': 4,
  under_review: 4,
};

const PAYOUT_STATUS_TO_INT = {
  pending: 1,
  paid: 2,
  approved: 2,
  rejected: 3,
  failed: 3,
};

const PAYOUT_TYPE_TO_INT = {
  commission: 1,
  'wallet withdrawal': 2,
  'referral commission': 3,
  'rank bonus': 4,
};

const ORDER_STATUS_TO_INT = {
  pending: 1,
  processing: 1,
  completed: 2,
  failed: 3,
  cancelled: 4,
  refunded: 4,
};

const PAYMENT_STATUS_TO_INT = {
  pending: 1,
  paid: 2,
  success: 2,
  failed: 3,
  refunded: 4,
};

const ACCOUNT_STATUS_TO_INT = {
  active: 1,
  inactive: 0,
};

const formatDateOnly = (dateVal) => {
  if (!dateVal) return '-';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatDateTime = (dateVal) => {
  if (!dateVal) return '-';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return '-';
  const datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${datePart}, ${timePart}`;
};

const formatCurrency = (val) => `₹ ${Math.round(Number(val || 0)).toLocaleString('en-IN')}`;

const safeDecrypt = (val) => {
  if (!val) return '';
  try {
    return decryptData(val) || String(val);
  } catch {
    return String(val);
  }
};

const AVATAR_PALETTES = [
  'bg-purple-100 text-purple-700',
  'bg-blue-100 text-blue-700',
  'bg-emerald-100 text-emerald-700',
  'bg-indigo-100 text-indigo-700',
  'bg-amber-100 text-amber-700',
];

const deriveInitials = (name = '') => {
  const parts = String(name || 'U').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0]?.slice(0, 2) || 'U').toUpperCase();
};

const buildAvatarUrl = (picturePath) => {
  if (!picturePath || !String(picturePath).trim()) return null;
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

const formatAddressText = (row) =>
  [row.AddressLine1, row.AddressLine2, row.CityName, row.StateName, row.Pincode, row.Country]
    .filter((v) => v && String(v).trim() !== '')
    .join(', ') || '-';

const mapRecentUserRow = (row, idx = 0) => {
  const name = row.FullName || 'User';
  const kycId = Number(row.KYCStatusId || 0);
  const kycLabel =
    kycId === 2 ? 'Verified' : kycId === 3 ? 'Rejected' : row.KYCDisplayStatus || 'Pending';
  return {
    id: row.RowNum || idx + 1,
    uuid: row.UUID,
    userId: row.UserID || '-',
    name,
    email: row.EmailAddress || '-',
    mobile: row.MobileNumber || '-',
    avatar: buildAvatarUrl(row.ProfilePicturePath),
    initials: deriveInitials(name),
    initialsBg: AVATAR_PALETTES[idx % AVATAR_PALETTES.length],
    package: row.PackageName || 'No Package',
    packageId: row.PackageId || null,
    regDate: formatDateOnly(row.CreatedDate),
    registrationDate: formatDateTime(row.CreatedDate),
    status: row.IsActive ? 'Active' : 'Inactive',
    accountStatus: row.IsActive ? 'Active' : 'Inactive',
    kycStatus: kycLabel,
    dob: formatDateOnly(row.DateOfBirth),
    gender: row.Gender || '-',
    address: formatAddressText(row),
    referralId: row.UserID || row.ReferralCode || '-',
  };
};

const mapRecentOrderRow = (row, idx = 0) => {
  const statusName =
    row.OrderStatusName ||
    (Number(row.OrderStatusId) === 2
      ? 'Completed'
      : Number(row.OrderStatusId) === 3
      ? 'Failed'
      : Number(row.OrderStatusId) === 4
      ? 'Cancelled'
      : 'Pending');
  const payName =
    row.PaymentStatusDisplay ||
    row.PaymentStatusName ||
    (Number(row.PaymentStatusId) === 2
      ? 'Paid'
      : Number(row.PaymentStatusId) === 3
      ? 'Failed'
      : 'Pending');

  return {
    id: row.RowNum || idx + 1,
    numericOrderId: row.OrderId,
    orderId: row.OrderNumber || `ORD-${row.OrderId}`,
    userId: row.UserID || '-',
    userName: row.FullName || 'Customer',
    name: row.FullName || 'Customer',
    email: row.EmailAddress || '-',
    mobile: row.MobileNumber || '-',
    avatar: buildAvatarUrl(row.ProfilePicturePath),
    package: row.PackageName || 'Package',
    packageId: row.PackageId || null,
    amount: formatCurrency(row.TotalAmount),
    amountPlain: Math.round(Number(row.TotalAmount || 0)).toLocaleString('en-IN'),
    amountNumeric: Number(row.TotalAmount || 0),
    gstAmount: Number(row.GSTAmount || 0),
    paymentMethod: row.PaymentMethod || 'Not Selected',
    paymentStatus: payName,
    date: formatDateOnly(row.OrderDate),
    orderDate: formatDateTime(row.OrderDate),
    status: statusName,
    orderStatus: statusName,
    txnId: row.TransactionId || '-',
    invoiceNumber: row.InvoiceNumber || null,
    hasInvoice: Boolean(row.InvoiceNumber),
    dob: formatDateOnly(row.DateOfBirth),
    gender: row.Gender || '-',
    address: formatAddressText(row),
  };
};

const buildDonutItems = (total, segments) => {
  const denom = total > 0 ? total : 1;
  return segments.map((s) => ({
    label: s.label,
    count: Number(s.count || 0),
    percentage: total > 0 ? Math.round((Number(s.count || 0) * 100) / denom) : 0,
    color: s.color,
  }));
};

// GET /admin/dashboard/overview
export const getAdminDashboardOverview = async (req, res) => {
  // #swagger.tags = ['Admin Dashboard']
  try {
    const request = pool.request();
    request.input('ActionType', sql.Int, 1);
    request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
    request.input('TrendPeriod', sql.Int, resolvePeriodInt(req.query.trendPeriod, 3));
    request.input('RevenuePeriod', sql.Int, resolvePeriodInt(req.query.revenuePeriod, 3));

    const result = await request.execute('dbo.EV_AdminManageDashboard');
    const sets = result.recordsets || [];

    const kpi = sets[0]?.[0] || {};
    const registrationRows = sets[1] || [];
    const revenueRows = sets[2] || [];
    const kycRow = sets[3]?.[0] || {};
    const payoutRow = sets[4]?.[0] || {};
    const orderStatusRow = sets[5]?.[0] || {};
    const recentUsersRows = sets[6] || [];
    const recentOrdersRows = sets[7] || [];
    const packages = sets[8] || [];
    const identityTypes = sets[9] || [];

    const totalKyc = Number(kycRow.TotalKYCs || 0);
    const totalPayouts = Number(payoutRow.TotalPayouts || 0);
    const totalOrderStatus = Number(orderStatusRow.TotalOrders || 0);

    const hasCustomRange = Boolean(req.query.startDate || req.query.endDate);
    const windowText = hasCustomRange ? 'in range' : 'this month';

    const usersGrowth = Number(kpi.UsersGrowthPct || 0);
    const activeGrowth = Number(kpi.ActiveUsersGrowthPct || 0);
    const ordersGrowth = Number(kpi.OrdersGrowthPct || 0);
    const revenueGrowth = Number(kpi.RevenueGrowthPct || 0);

    return res.status(200).json({
      stats: {
        totalUsers: Number(kpi.TotalUsers || 0).toLocaleString('en-IN'),
        totalUsersTrend: `${Math.abs(usersGrowth).toFixed(0)}%`,
        totalUsersPositive: usersGrowth >= 0,
        totalUsersSub: `+${Number(kpi.NewUsersCount || 0).toLocaleString('en-IN')} ${windowText}`,
        activeUsers: Number(kpi.ActiveUsers || 0).toLocaleString('en-IN'),
        activeUsersTrend: `${Math.abs(activeGrowth).toFixed(0)}%`,
        activeUsersPositive: activeGrowth >= 0,
        activeUsersSub: `${Number(kpi.ActiveUsersPct || 0).toFixed(1)}% of total`,
        totalOrders: Number(kpi.TotalOrders || 0).toLocaleString('en-IN'),
        totalOrdersTrend: `${Math.abs(ordersGrowth).toFixed(0)}%`,
        totalOrdersPositive: ordersGrowth >= 0,
        totalOrdersSub: `+${Number(kpi.NewOrdersCount || 0).toLocaleString('en-IN')} ${windowText}`,
        totalRevenue: formatCurrency(kpi.TotalRevenue),
        totalRevenueTrend: `${Math.abs(revenueGrowth).toFixed(0)}%`,
        totalRevenuePositive: revenueGrowth >= 0,
        totalRevenueSub: `+${formatCurrency(kpi.NewRevenueAmount)} ${windowText}`,
      },
      registrationTrend: registrationRows.map((r) => ({
        date: r.DateLabel,
        users: Number(r.RegistrationsCount || 0),
      })),
      revenueOverview: revenueRows.map((r) => ({
        date: r.DateLabel,
        packageSales: Number(r.PackageSalesAmount || 0),
        commissions: Number(r.CommissionAmount || 0),
      })),
      donuts: {
        kyc: {
          total: totalKyc.toLocaleString('en-IN'),
          items: buildDonutItems(totalKyc, [
            { label: 'Approved', count: kycRow.ApprovedCount, color: '#10b981' },
            { label: 'Under Review', count: kycRow.UnderReviewCount, color: '#f59e0b' },
            { label: 'Rejected', count: kycRow.RejectedCount, color: '#ef4444' },
            { label: 'Pending', count: kycRow.PendingCount, color: '#94a3b8' },
          ]),
        },
        payouts: {
          total: totalPayouts.toLocaleString('en-IN'),
          items: buildDonutItems(totalPayouts, [
            { label: 'Paid', count: payoutRow.PaidCount, color: '#10b981' },
            { label: 'Pending', count: payoutRow.PendingCount, color: '#f59e0b' },
            { label: 'Rejected', count: payoutRow.RejectedCount, color: '#ef4444' },
          ]),
        },
        orders: {
          total: totalOrderStatus.toLocaleString('en-IN'),
          items: buildDonutItems(totalOrderStatus, [
            { label: 'Completed', count: orderStatusRow.CompletedCount, color: '#10b981' },
            { label: 'Pending', count: orderStatusRow.PendingCount, color: '#f59e0b' },
            { label: 'Failed', count: orderStatusRow.FailedCount, color: '#ef4444' },
          ]),
        },
      },
      recentUsers: recentUsersRows.map(mapRecentUserRow),
      recentOrders: recentOrdersRows.map(mapRecentOrderRow),
      lookups: {
        packages: packages.map((p) => ({
          packageId: p.PackageId,
          packageName: p.PackageName,
          price: Number(p.Price || 0),
        })),
        identityTypes: identityTypes.map((t) => ({
          id: t.IdentityTypeId,
          name: t.IdentityTypeName,
        })),
      },
    });
  } catch (err) {
    logger.error(`ADMIN DASHBOARD OVERVIEW ERROR: ${err.message}`, { stack: err.stack });
    return res.status(500).json({ message: 'Failed to load admin dashboard overview' });
  }
};

// GET /admin/dashboard/charts
export const getAdminDashboardChart = async (req, res) => {
  // #swagger.tags = ['Admin Dashboard']
  try {
    const chartKind = String(req.query.kind || '').toLowerCase() === 'revenue' ? 2 : 1;
    const periodType = resolvePeriodInt(req.query.period, 3);

    const request = pool.request();
    request.input('ActionType', sql.Int, 2);
    request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
    request.input('ChartKind', sql.Int, chartKind);
    request.input('PeriodType', sql.Int, periodType);

    const result = await request.execute('dbo.EV_AdminManageDashboard');
    const rows = result.recordset || [];

    if (chartKind === 1) {
      return res.status(200).json({
        kind: 'registration',
        series: rows.map((r) => ({
          date: r.DateLabel,
          users: Number(r.RegistrationsCount || 0),
        })),
      });
    }

    return res.status(200).json({
      kind: 'revenue',
      series: rows.map((r) => ({
        date: r.DateLabel,
        packageSales: Number(r.PackageSalesAmount || 0),
        commissions: Number(r.CommissionAmount || 0),
      })),
    });
  } catch (err) {
    logger.error(`ADMIN DASHBOARD CHART ERROR: ${err.message}`, { stack: err.stack });
    return res.status(500).json({ message: 'Failed to load dashboard chart series' });
  }
};

// GET /admin/dashboard/kyc
export const getDashboardKycModal = async (req, res) => {
  // #swagger.tags = ['Admin Dashboard']
  try {
    const statusStr = String(req.query.status || '').trim().toLowerCase();
    const statusCode =
      statusStr && statusStr !== 'all status' && statusStr !== 'all'
        ? KYC_STATUS_TO_INT[statusStr] || null
        : null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 3);
    request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
    request.input('StatusCode', sql.Int, statusCode);
    request.input('TypeId', sql.Int, toNullableInt(req.query.typeId));
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('PageNumber', sql.Int, parseInt(req.query.page, 10) || 1);
    request.input('PageSize', sql.Int, parseInt(req.query.limit, 10) || 10);

    const result = await request.execute('dbo.EV_AdminManageDashboard');
    const sets = result.recordsets || [];
    const summaryRow = sets[0]?.[0] || {};
    const filteredTotal = Number(sets[1]?.[0]?.FilteredTotal || 0);
    const rows = sets[2] || [];

    return res.status(200).json({
      summary: {
        total: Number(summaryRow.TotalUsers || 0),
        approved: Number(summaryRow.ApprovedCount || 0),
        underReview: Number(summaryRow.UnderReviewCount || 0),
        rejected: Number(summaryRow.RejectedCount || 0),
        pending: Number(summaryRow.PendingCount || 0),
      },
      total: filteredTotal,
      records: rows.map((row, idx) => {
        const plainPan = safeDecrypt(row.PanNumber);
        const plainId = safeDecrypt(row.IdentityProofNumber);
        return {
          id: row.KYCId || idx + 1,
          uuid: row.UUID,
          userId: row.UserID || '-',
          name: row.FullName || 'User',
          email: row.EmailAddress || '-',
          mobile: row.MobileNumber || '-',
          avatar: buildAvatarUrl(row.ProfilePicturePath),
          initials: deriveInitials(row.FullName || 'User'),
          kycType: row.IdentityTypeName || 'Aadhar Card',
          identityTypeId: row.IdentityTypeId,
          registeredOn: formatDateTime(row.RegisteredOn),
          submissionDate: formatDateTime(row.SubmittedDate),
          status: row.DisplayStatus || 'Pending',
          reviewedBy: row.KYCStatusId === 1 ? '-' : 'Compliance Admin',
          reviewedDate: row.KYCStatusId === 1 || !row.ModifiedDate ? '-' : formatDateTime(row.ModifiedDate),
          aadharNumber: plainId || '-',
          documentNumber: plainId || '-',
          panNumber: plainPan || '-',
          nameOnDocument: row.FullName || '-',
          dob: formatDateOnly(row.DateOfBirth),
          gender: row.Gender || '-',
          address: formatAddressText(row),
          rejectReason: row.RejectionReason || undefined,
          remarks:
            row.RejectionReason ||
            (row.KYCStatusId === 2
              ? 'Documents verified successfully.'
              : 'KYC verification awaiting compliance review.'),
        };
      }),
    });
  } catch (err) {
    logger.error(`ADMIN DASHBOARD KYC MODAL ERROR: ${err.message}`, { stack: err.stack });
    return res.status(500).json({ message: 'Failed to load KYC status records' });
  }
};

// GET /admin/dashboard/payouts
export const getDashboardPayoutsModal = async (req, res) => {
  // #swagger.tags = ['Admin Dashboard']
  try {
    const statusStr = String(req.query.status || '').trim().toLowerCase();
    const statusCode =
      statusStr && statusStr !== 'all status' && statusStr !== 'all'
        ? PAYOUT_STATUS_TO_INT[statusStr] || null
        : null;

    const typeStr = String(req.query.type || '').trim().toLowerCase();
    const typeId =
      typeStr && typeStr !== 'all types' && typeStr !== 'all'
        ? PAYOUT_TYPE_TO_INT[typeStr] || null
        : null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 4);
    request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
    request.input('StatusCode', sql.Int, statusCode);
    request.input('TypeId', sql.Int, typeId);
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('PageNumber', sql.Int, parseInt(req.query.page, 10) || 1);
    request.input('PageSize', sql.Int, parseInt(req.query.limit, 10) || 10);

    const result = await request.execute('dbo.EV_AdminManageDashboard');
    const sets = result.recordsets || [];
    const summaryRow = sets[0]?.[0] || {};
    const filteredTotal = Number(sets[1]?.[0]?.FilteredTotal || 0);
    const rows = sets[2] || [];

    return res.status(200).json({
      summary: {
        total: Number(summaryRow.TotalRequests || 0),
        pending: Number(summaryRow.PendingCount || 0),
        approved: Number(summaryRow.ApprovedCount || 0),
        rejected: Number(summaryRow.RejectedCount || 0),
        totalAmount: Number(summaryRow.TotalPayoutAmount || 0),
      },
      total: filteredTotal,
      records: rows.map((row, idx) => ({
        id: row.TransactionId || idx + 1,
        requestId: row.RequestId,
        uuid: row.UUID,
        userId: row.UserID || '-',
        name: row.FullName || 'User',
        email: row.EmailAddress || '-',
        avatar: buildAvatarUrl(row.ProfilePicturePath),
        initials: deriveInitials(row.FullName || 'User'),
        requestType: row.RequestType || 'Wallet Withdrawal',
        amount: Math.round(Number(row.Amount || 0)).toLocaleString('en-IN'),
        paymentMethod: row.PaymentMethod || 'Bank Transfer',
        requestedOn: formatDateTime(row.RequestedOn),
        status: row.DisplayStatus || 'Approved',
        processedOn: row.DisplayStatus === 'Pending' ? '-' : formatDateTime(row.RequestedOn),
        bankAccount: row.BankAccount || '-',
        ifsc: row.IFSCCode || '-',
        rejectReason: row.DisplayStatus === 'Rejected' ? row.RawDescription : undefined,
      })),
    });
  } catch (err) {
    logger.error(`ADMIN DASHBOARD PAYOUTS MODAL ERROR: ${err.message}`, { stack: err.stack });
    return res.status(500).json({ message: 'Failed to load payout requests' });
  }
};

// GET /admin/dashboard/orders
export const getDashboardOrdersModal = async (req, res) => {
  // #swagger.tags = ['Admin Dashboard']
  try {
    const statusStr = String(req.query.status || '').trim().toLowerCase();
    const statusCode =
      statusStr && statusStr !== 'all status' && statusStr !== 'all'
        ? ORDER_STATUS_TO_INT[statusStr] || null
        : null;

    const payStr = String(req.query.paymentStatus || '').trim().toLowerCase();
    const payStatusCode =
      payStr && payStr !== 'payment status' && payStr !== 'all'
        ? PAYMENT_STATUS_TO_INT[payStr] || null
        : null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 5);
    request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
    request.input('StatusCode', sql.Int, statusCode);
    request.input('PaymentStatusCode', sql.Int, payStatusCode);
    request.input('PackageId', sql.Int, toNullableInt(req.query.packageId));
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('PageNumber', sql.Int, parseInt(req.query.page, 10) || 1);
    request.input('PageSize', sql.Int, parseInt(req.query.limit, 10) || 10);

    const result = await request.execute('dbo.EV_AdminManageDashboard');
    const sets = result.recordsets || [];
    const summaryRow = sets[0]?.[0] || {};
    const filteredTotal = Number(sets[1]?.[0]?.FilteredTotal || 0);
    const rows = sets[2] || [];

    return res.status(200).json({
      summary: {
        total: Number(summaryRow.TotalOrders || 0),
        completed: Number(summaryRow.CompletedCount || 0),
        pending: Number(summaryRow.PendingCount || 0),
        failed: Number(summaryRow.FailedCount || 0),
        refunded: Number(summaryRow.RefundedCount || 0),
        totalAmount: Number(summaryRow.TotalOrderAmount || 0),
      },
      total: filteredTotal,
      records: rows.map(mapRecentOrderRow),
    });
  } catch (err) {
    logger.error(`ADMIN DASHBOARD ORDERS MODAL ERROR: ${err.message}`, { stack: err.stack });
    return res.status(500).json({ message: 'Failed to load orders' });
  }
};

// GET /admin/dashboard/users
export const getDashboardUsersModal = async (req, res) => {
  // #swagger.tags = ['Admin Dashboard']
  try {
    const statusStr = String(req.query.accountStatus || '').trim().toLowerCase();
    const statusCode =
      statusStr && statusStr !== 'all status' && statusStr !== 'all'
        ? ACCOUNT_STATUS_TO_INT[statusStr] ?? null
        : null;

    const kycStr = String(req.query.kycStatus || '').trim().toLowerCase();
    const kycCode =
      kycStr && kycStr !== 'all status' && kycStr !== 'all'
        ? KYC_STATUS_TO_INT[kycStr] || null
        : null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 6);
    request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
    request.input('StatusCode', sql.Int, statusCode);
    request.input('KycStatusCode', sql.Int, kycCode);
    request.input('PackageId', sql.Int, toNullableInt(req.query.packageId));
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('PageNumber', sql.Int, parseInt(req.query.page, 10) || 1);
    request.input('PageSize', sql.Int, parseInt(req.query.limit, 10) || 10);

    const result = await request.execute('dbo.EV_AdminManageDashboard');
    const sets = result.recordsets || [];
    const summaryRow = sets[0]?.[0] || {};
    const filteredTotal = Number(sets[1]?.[0]?.FilteredTotal || 0);
    const rows = sets[2] || [];

    return res.status(200).json({
      summary: {
        total: Number(summaryRow.TotalUsers || 0),
        active: Number(summaryRow.ActiveUsers || 0),
        pendingKyc: Number(summaryRow.PendingKycUsers || 0),
        inactive: Number(summaryRow.InactiveUsers || 0),
      },
      total: filteredTotal,
      records: rows.map(mapRecentUserRow),
    });
  } catch (err) {
    logger.error(`ADMIN DASHBOARD USERS MODAL ERROR: ${err.message}`, { stack: err.stack });
    return res.status(500).json({ message: 'Failed to load recent users' });
  }
};
