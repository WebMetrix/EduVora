import pool, { sql } from '../../config/db.js';
import logger from '../../utils/logger.js';

const AVATAR_PALETTES = [
  'bg-indigo-100 text-indigo-700 border-indigo-200',
  'bg-emerald-100 text-emerald-700 border-emerald-200',
  'bg-sky-100 text-sky-700 border-sky-200',
  'bg-violet-100 text-violet-700 border-violet-200',
  'bg-amber-100 text-amber-700 border-amber-200',
  'bg-rose-100 text-rose-700 border-rose-200',
];

const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const pickAvatarBg = (seed = '') => {
  let hash = 0;
  const s = String(seed || '');
  for (let i = 0; i < s.length; i += 1) {
    hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
};

// SQL Server GETDATE() stores IST (+05:30) wall-clock values in naive DATETIME columns;
// node-mssql reads those wall-clock components into UTC getters. Format with timeZone: 'UTC'
// so displayed date/time matches SQL Server wall clock cleanly without double-shifting.
const formatSqlDateTime = (val) => {
  if (!val) return '-';
  const d = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(d.getTime())) return '-';
  const datePart = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const timePart = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });
  return `${datePart}, ${timePart}`;
};

const formatSqlDateOnly = (val) => {
  if (!val) return '-';
  const d = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(d.getTime())) return '-';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};

const formatCompactAmount = (val) => {
  const num = Number(val || 0);
  if (num >= 100000) {
    return `₹ ${(num / 100000).toFixed(2)}L`;
  }
  return `₹ ${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const toNullableInt = (val) => {
  if (val === undefined || val === null || val === '' || val === 'all') return null;
  const parsed = parseInt(val, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

const toNullableDecimal = (val) => {
  if (val === undefined || val === null || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
};

const toNullableDate = (val) => {
  if (!val) return null;
  const str = String(val).trim();
  const ddmmyyyy = str.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
  if (ddmmyyyy) {
    const [, dd, mm, yyyy] = ddmmyyyy;
    const d = new Date(`${yyyy}-${mm}-${dd}T00:00:00.000Z`);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(str);
  return Number.isNaN(d.getTime()) ? null : d;
};

const WALLET_STATUS_LABEL = {
  1: 'Active',
  2: 'Restricted',
  3: 'Inactive',
};

const WALLET_STATUS_TO_INT = {
  active: 1,
  restricted: 2,
  inactive: 3,
};

const TXN_TYPE_TO_INT = {
  credit: 1,
  debit: 2,
  hold: 3,
};

const TXN_STATUS_TO_INT = {
  success: 1,
  'on hold': 2,
  on_hold: 2,
  pending: 2,
  reversed: 3,
};

const ADJ_STATUS_TO_INT = {
  completed: 1,
  approved: 1,
  pending: 2,
};

// Parse structured metadata prefixes inside Tb_WalletTransaction.Description:
// - [WADJ|Source|Status|AdminName|RefId] Reason
// - [ADJ|Type|Level|COM12] Reason
const parseWalletDescriptionMeta = (rawDesc = '', typeId = 1, kind = 'TXN') => {
  const str = String(rawDesc || '').trim();

  const wadjMatch = str.match(
    /^\[WADJ\|([^|\]]+)\|([^|\]]+)\|([^|\]]+)(?:\|([^\]]*))?\]\s*(.*)$/
  );
  if (wadjMatch) {
    return {
      walletSource: wadjMatch[1] || 'Admin',
      status: wadjMatch[2] || 'Completed',
      actor: wadjMatch[3] || 'Admin User',
      referenceId: wadjMatch[4] || '',
      cleanDescription: wadjMatch[5] || 'Manual Wallet Adjustment',
      isAdjustment: true,
    };
  }

  const adjMatch = str.match(
    /^\[ADJ\|([^|\]]+)\|([^|\]]+)(?:\|([^\]]*))?\]\s*(.*)$/
  );
  if (adjMatch) {
    return {
      walletSource: 'Admin',
      status: adjMatch[1] === 'Reversal' ? 'Reversed' : 'Completed',
      actor: 'Admin User',
      referenceId: adjMatch[3] || '',
      cleanDescription: adjMatch[4] || 'Commission Adjustment',
      isAdjustment: true,
    };
  }

  if (kind === 'HOLD' || Number(typeId) === 3) {
    return {
      walletSource: 'Commission',
      status: 'On Hold',
      actor: 'System',
      referenceId: '',
      cleanDescription: str || 'Commission Hold',
      isAdjustment: false,
    };
  }

  const lower = str.toLowerCase();
  let walletSource = 'System';
  if (lower.includes('referral')) walletSource = 'Referral Bonus';
  else if (lower.includes('commission')) walletSource = 'Commission';
  else if (lower.includes('payout') || lower.includes('withdraw')) walletSource = 'Payout';
  else if (lower.includes('adjust')) walletSource = 'Adjustment';

  let status = 'Success';
  if (lower.includes('refunded') || lower.includes('reversed')) status = 'Reversed';
  else if (lower.includes('pending')) status = 'Pending';

  return {
    walletSource,
    status,
    actor: 'System',
    referenceId: '',
    cleanDescription: str === 'PayoutRequest' ? 'Payout Request (Withdrawal)' : str || '-',
    isAdjustment: lower.includes('adjust'),
  };
};

const formatTransactionTypeLabel = (typeId, rawDesc = '', recordKind = 'TXN') => {
  const numType = Number(typeId);
  if (recordKind === 'HOLD' || numType === 3) return 'Hold';
  const meta = parseWalletDescriptionMeta(rawDesc, numType, recordKind);
  if (meta.isAdjustment) return numType === 1 ? 'Credit' : 'Debit';
  return numType === 1 ? 'Credit' : 'Debit';
};

const formatRecentTypeLabel = (typeId, rawDesc = '', recordKind = 'TXN') => {
  if (recordKind === 'HOLD' || Number(typeId) === 3) return 'Commission Hold';
  const lower = String(rawDesc || '').toLowerCase();
  if (lower.includes('[wadj|') || lower.includes('[adj|') || lower.includes('adjust')) {
    return 'Adjustment';
  }
  if (lower.includes('referral')) return 'Referral Bonus';
  if (lower.includes('commission')) return 'Commission Credit';
  if (lower.includes('payout') || lower.includes('withdraw')) return 'Payout Debit';
  return Number(typeId) === 1 ? 'Wallet Credit' : 'Wallet Debit';
};

// GET /admin/wallet/overview (ActionType 1)
export const getWalletOverview = async (req, res) => {
  // #swagger.tags = ['Admin Wallet']
  try {
    const request = pool.request();
    request.input('ActionType', sql.Int, 1);

    const result = await request.execute('dbo.EV_AdminManageWallets');
    const kpiRow = result.recordsets[0]?.[0] || {};
    const trendRows = result.recordsets[1] || [];
    const recentRows = result.recordsets[2] || [];

    const totalBalance = Number(kpiRow.TotalBalance || 0);
    const availableBalance = Number(kpiRow.AvailableBalance || 0);
    const onHoldBalance = Number(kpiRow.OnHoldBalance || 0);
    const totalTransactions = Number(kpiRow.TotalTransactions || 0);

    const availablePct =
      totalBalance > 0 ? Number(((availableBalance / totalBalance) * 100).toFixed(1)) : 0;
    const onHoldPct =
      totalBalance > 0 ? Number(((onHoldBalance / totalBalance) * 100).toFixed(1)) : 0;

    const totalChangePct = Number(kpiRow.TotalBalanceChangePct ?? 0);
    const availChangePct = Number(kpiRow.AvailableBalanceChangePct ?? 0);
    const holdChangePct = Number(kpiRow.OnHoldBalanceChangePct ?? 0);
    const txnChangePct = Number(kpiRow.TransactionsChangePct ?? 0);

    const insights = [
      totalChangePct >= 0
        ? `Total wallet balance changed by +${totalChangePct.toFixed(1)}% compared to the previous 30 days.`
        : `Total wallet balance changed by ${totalChangePct.toFixed(1)}% compared to the previous 30 days.`,
      `${availablePct}% of total platform wallet funds (${formatCompactAmount(availableBalance)}) are currently available for withdrawals.`,
      `On hold balance accounts for ${onHoldPct}% (${formatCompactAmount(onHoldBalance)}) of the total wallet pool.`,
      totalTransactions > 0
        ? `Total wallet ledger records: ${totalTransactions.toLocaleString('en-IN')} (${txnChangePct >= 0 ? '+' : ''}${txnChangePct.toFixed(1)}% 30-day activity).`
        : 'No wallet ledger transactions have been recorded yet.',
    ];

    res.status(200).json({
      success: true,
      kpis: {
        totalBalance,
        totalBalanceChangePct: totalChangePct,
        availableBalance,
        availableBalanceChangePct: availChangePct,
        onHoldBalance,
        onHoldBalanceChangePct: holdChangePct,
        totalTransactions,
        transactionsChangePct: txnChangePct,
      },
      trendData: trendRows.map((pt) => ({
        rawDate: pt.RawDate,
        date: pt.DateLabel,
        totalBalance: Number(pt.TotalBalance || 0),
        available: Number(pt.AvailableBalance || 0),
        onHold: Number(pt.OnHoldBalance || 0),
      })),
      distribution: {
        totalLakhs: formatCompactAmount(totalBalance),
        availableAmount: availableBalance,
        availableLakhs: formatCompactAmount(availableBalance),
        availablePct,
        onHoldAmount: onHoldBalance,
        onHoldLakhs: formatCompactAmount(onHoldBalance),
        onHoldPct,
      },
      recentTransactions: recentRows.map((r) => {
        const meta = parseWalletDescriptionMeta(r.RawDescription, r.TypeId, r.RecordKind);
        const isHold = Boolean(r.IsHold) || Number(r.TypeId) === 3;
        const isCredit = Number(r.TypeId) === 1;
        const prefix = r.RecordKind === 'HOLD' ? 'HOLD' : 'WTX';
        return {
          id: `${prefix}-${String(r.RawId).padStart(5, '0')}`,
          rawId: r.RawId,
          dateTime: formatSqlDateTime(r.TxDate),
          memberId: r.MemberId || '-',
          memberName: r.MemberName || 'Member',
          packageName: r.PackageName || 'No Package',
          source: meta.walletSource,
          transactionType: formatRecentTypeLabel(r.TypeId, r.RawDescription, r.RecordKind),
          description: meta.cleanDescription,
          amount: Number(r.Amount || 0),
          isCredit,
          isHold,
          balanceAfter: Number(r.BalanceAfter || 0),
          status: isHold ? 'On Hold' : meta.status === 'Pending' ? 'Pending' : 'Success',
        };
      }),
      insights,
    });
  } catch (error) {
    logger.error(`Error fetching admin wallet overview: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to fetch wallet overview' });
  }
};

// GET /admin/wallet/users (ActionType 2)
export const getUserWallets = async (req, res) => {
  // #swagger.tags = ['Admin Wallet']
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const statusKey = String(req.query.status || '').trim().toLowerCase();
    const walletStatusId = WALLET_STATUS_TO_INT[statusKey] || null;
    const sortDirKey = String(req.query.sortDir || '').trim().toLowerCase();

    const request = pool.request();
    request.input('ActionType', sql.Int, 2);
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('WalletStatusId', sql.Int, walletStatusId);
    request.input('PackageId', sql.Int, toNullableInt(req.query.packageId));
    request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
    request.input('SortColumn', sql.Int, sortDirKey === 'asc' || sortDirKey === 'desc' ? 4 : 1);
    request.input('SortDirection', sql.Int, sortDirKey === 'asc' ? 1 : 2);
    request.input('PageNumber', sql.Int, page);
    request.input('PageSize', sql.Int, limit);

    const result = await request.execute('dbo.EV_AdminManageWallets');
    const summaryRow = result.recordsets[0]?.[0] || {};
    const rows = result.recordsets[1] || [];
    const packages = result.recordsets[2] || [];
    const filteredTotal = Number(rows[0]?.FilteredCount || 0);

    res.status(200).json({
      success: true,
      summary: {
        totalUsers: Number(summaryRow.TotalUsers || 0),
        totalWalletBalance: Number(summaryRow.TotalWalletBalance || 0),
        totalAvailableBalance: Number(summaryRow.TotalAvailableBalance || 0),
        totalOnHoldBalance: Number(summaryRow.TotalOnHoldBalance || 0),
      },
      wallets: rows.map((w) => {
        const name = w.FullName || 'User';
        const memberId = w.MemberId || w.UUID;
        return {
          id: w.WalletNumber || `WAL-${memberId}`,
          walletId: w.WalletId || null,
          walletNumber: w.WalletNumber || null,
          uuid: w.UUID,
          memberId,
          name,
          email: w.EmailAddress || '-',
          mobile: w.MobileNumber || '-',
          profilePicturePath: w.ProfilePicturePath || null,
          initials: getInitials(name),
          avatarBg: pickAvatarBg(memberId || name),
          packageId: w.PackageId || null,
          packageName: w.PackageName || 'No Package',
          totalEarned: Number(w.TotalEarned || 0),
          availableBalance: Number(w.AvailableBalance || 0),
          onHoldBalance: Number(w.OnHoldBalance || 0),
          totalBalance: Number(w.TotalBalance || 0),
          totalWithdrawn: Number(w.TotalWithdrawn || 0),
          walletStatus: WALLET_STATUS_LABEL[w.WalletStatusId] || 'Active',
          joinedDate: formatSqlDateOnly(w.JoinedDate),
          lastTransaction: w.LastTransactionDate ? formatSqlDateTime(w.LastTransactionDate) : 'No transactions yet',
        };
      }),
      packages: packages.map((p) => ({
        packageId: p.PackageId,
        packageName: p.PackageName,
        price: Number(p.Price || 0),
      })),
      pagination: {
        page,
        limit,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
      },
    });
  } catch (error) {
    logger.error(`Error fetching user wallets: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to fetch user wallets' });
  }
};

// GET /admin/wallet/users/:identifier (ActionType 3)
export const getUserWalletDetails = async (req, res) => {
  // #swagger.tags = ['Admin Wallet']
  try {
    const identifier = String(req.params.identifier || '').trim();
    if (!identifier) {
      return res.status(400).json({ success: false, message: 'Member identifier is required.' });
    }

    const tabMap = {
      transactions: 1,
      adjustments: 2,
      payouts: 3,
      audithistory: 4,
      audit: 4,
    };
    const subTabKey = String(req.query.tab || 'transactions').trim().toLowerCase();
    const subTabId = tabMap[subTabKey] || 1;

    const typeKey = String(req.query.type || 'all').trim().toLowerCase();
    const typeId = TXN_TYPE_TO_INT[typeKey] || null;

    const sortKeyMap = {
      datetime: 1,
      date: 1,
      amount: 2,
      balanceafter: 3,
    };
    const sortCol = sortKeyMap[String(req.query.sortKey || '').trim().toLowerCase()] || 1;
    const sortDir = String(req.query.sortDir || 'desc').trim().toLowerCase() === 'asc' ? 1 : 2;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const request = pool.request();
    request.input('ActionType', sql.Int, 3);
    request.input('UserIdentifier', sql.VarChar(100), identifier);
    request.input('SubTabId', sql.Int, subTabId);
    request.input('TypeId', sql.Int, typeId);
    request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
    request.input('SortColumn', sql.Int, sortCol);
    request.input('SortDirection', sql.Int, sortDir);
    request.input('PageNumber', sql.Int, page);
    request.input('PageSize', sql.Int, limit);

    const result = await request.execute('dbo.EV_AdminManageWallets');
    const profileRow = result.recordsets[0]?.[0];

    if (!profileRow || profileRow.Found === 0) {
      return res.status(404).json({ success: false, message: 'User wallet record not found.' });
    }

    const ledgerRows = result.recordsets[1] || [];
    const total = Number(ledgerRows[0]?.FilteredCount || 0);
    const fullName = profileRow.FullName || 'User';

    res.status(200).json({
      success: true,
      wallet: {
        id: profileRow.WalletNumber || `WAL-${profileRow.MemberId}`,
        walletId: profileRow.WalletId || null,
        walletNumber: profileRow.WalletNumber || null,
        uuid: profileRow.UUID,
        memberId: profileRow.MemberId,
        name: fullName,
        email: profileRow.EmailAddress || '-',
        mobile: profileRow.MobileNumber || '-',
        profilePicturePath: profileRow.ProfilePicturePath || null,
        initials: getInitials(fullName),
        avatarBg: pickAvatarBg(profileRow.MemberId || fullName),
        packageName: profileRow.PackageName || 'No Package',
        joinedDate: formatSqlDateOnly(profileRow.JoinedDate),
        walletStatus: WALLET_STATUS_LABEL[profileRow.WalletStatusId] || 'Active',
        totalEarned: Number(profileRow.TotalEarned || 0),
        availableBalance: Number(profileRow.AvailableBalance || 0),
        onHoldBalance: Number(profileRow.OnHoldBalance || 0),
        totalBalance: Number(profileRow.TotalBalance || 0),
        totalWithdrawn: Number(profileRow.TotalWithdrawn || 0),
      },
      rows: ledgerRows.map((row) => {
        const meta = parseWalletDescriptionMeta(row.RawDescription, row.TypeId, row.RecordKind);
        const isHold = row.RecordKind === 'HOLD' || Number(row.TypeId) === 3;
        const typeLabel = isHold ? 'Hold' : Number(row.TypeId) === 1 ? 'Credit' : 'Debit';
        const prefix =
          row.RecordKind === 'ADJ'
            ? 'ADJ'
            : row.RecordKind === 'PAY'
            ? 'PAY'
            : row.RecordKind === 'AUD'
            ? 'AUD'
            : row.RecordKind === 'HOLD'
            ? 'HOLD'
            : 'TXN';
        return {
          id: `${prefix}${String(row.RawId).padStart(6, '0')}`,
          rawId: row.RawId,
          dateTime: formatSqlDateTime(row.TxDate),
          type: typeLabel,
          description: meta.cleanDescription,
          amount: Number(row.Amount || 0),
          isCredit: Number(row.TypeId) === 1 || isHold,
          isHold,
          balanceBefore: Number(row.BalanceBefore || 0),
          balanceAfter: Number(row.BalanceAfter || 0),
          status: isHold ? 'On Hold' : meta.status === 'Pending' ? 'Pending' : 'Success',
        };
      }),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    logger.error(`Error fetching user wallet details: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to fetch user wallet details' });
  }
};

// GET /admin/wallet/transactions (ActionType 4)
export const getWalletTransactions = async (req, res) => {
  // #swagger.tags = ['Admin Wallet']
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const typeId = TXN_TYPE_TO_INT[String(req.query.transactionType || '').trim().toLowerCase()] || null;
    const statusId = TXN_STATUS_TO_INT[String(req.query.status || '').trim().toLowerCase()] || null;

    const sortKeyMap = {
      datetime: 1,
      date: 1,
      amount: 2,
      balanceafter: 3,
    };
    const sortCol = sortKeyMap[String(req.query.sortKey || '').trim().toLowerCase()] || 1;
    const sortDir = String(req.query.sortDir || 'desc').trim().toLowerCase() === 'asc' ? 1 : 2;

    const request = pool.request();
    request.input('ActionType', sql.Int, 4);
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('TypeId', sql.Int, typeId);
    request.input('StatusId', sql.Int, statusId);
    request.input('PackageId', sql.Int, toNullableInt(req.query.packageId));
    request.input('SourceFilter', sql.VarChar(50), req.query.source && req.query.source !== 'all' ? req.query.source : null);
    request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
    request.input('SortColumn', sql.Int, sortCol);
    request.input('SortDirection', sql.Int, sortDir);
    request.input('PageNumber', sql.Int, page);
    request.input('PageSize', sql.Int, limit);

    const result = await request.execute('dbo.EV_AdminManageWallets');
    const summaryRow = result.recordsets[0]?.[0] || {};
    const rows = result.recordsets[1] || [];
    const packages = result.recordsets[2] || [];
    const sources = result.recordsets[3] || [];
    const filteredTotal = Number(rows[0]?.FilteredCount || 0);

    res.status(200).json({
      success: true,
      summary: {
        totalTransactions: Number(summaryRow.TotalTransactions || 0),
        totalCredits: Number(summaryRow.TotalCredits || 0),
        totalDebits: Number(summaryRow.TotalDebits || 0),
        netWalletChange: Number(summaryRow.NetWalletChange || 0),
      },
      transactions: rows.map((r) => {
        const meta = parseWalletDescriptionMeta(r.RawDescription, r.TypeId, r.RecordKind);
        const isHold = r.RecordKind === 'HOLD' || Number(r.TypeId) === 3;
        const isCredit = Number(r.TypeId) === 1;
        const fullName = r.FullName || 'Member';
        const statusLabel =
          Number(r.TxStatusId) === 3
            ? 'Reversed'
            : Number(r.TxStatusId) === 2 || isHold
            ? 'On Hold'
            : 'Success';
        return {
          txnId: `${isHold ? 'HOLD' : 'TXN'}${String(r.RawId).padStart(6, '0')}`,
          rawId: r.RawId,
          uuid: r.UUID,
          memberId: r.MemberId || '-',
          memberName: fullName,
          email: r.EmailAddress || '-',
          profilePicturePath: r.ProfilePicturePath || null,
          initials: getInitials(fullName),
          avatarBg: pickAvatarBg(r.MemberId || fullName),
          packageId: r.PackageId || null,
          packageName: r.PackageName || 'No Package',
          source: r.WalletSource || meta.walletSource,
          transactionType: formatTransactionTypeLabel(r.TypeId, r.RawDescription, r.RecordKind),
          description: meta.cleanDescription,
          amount: Number(r.Amount || 0),
          sign: isHold ? '' : isCredit ? '+' : '-',
          isCredit,
          isHold,
          balanceAfter: Number(r.BalanceAfter || 0),
          dateTime: formatSqlDateTime(r.TxDate),
          status: statusLabel,
        };
      }),
      packages: packages.map((p) => ({
        packageId: p.PackageId,
        packageName: p.PackageName,
        price: Number(p.Price || 0),
      })),
      sources: sources.map((s) => s.SourceName).filter(Boolean),
      pagination: {
        page,
        limit,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
      },
    });
  } catch (error) {
    logger.error(`Error fetching wallet transactions: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to fetch wallet transactions' });
  }
};

// GET /admin/wallet/adjustments (ActionType 5)
export const getWalletAdjustments = async (req, res) => {
  // #swagger.tags = ['Admin Wallet']
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const typeId = TXN_TYPE_TO_INT[String(req.query.adjustmentType || '').trim().toLowerCase()] || null;
    const statusId = ADJ_STATUS_TO_INT[String(req.query.status || '').trim().toLowerCase()] || null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 5);
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('TypeId', sql.Int, typeId === 1 || typeId === 2 ? typeId : null);
    request.input('StatusId', sql.Int, statusId);
    request.input(
      'SourceFilter',
      sql.VarChar(50),
      req.query.walletSource && req.query.walletSource !== 'all' ? req.query.walletSource : null
    );
    request.input(
      'PerformedByFilter',
      sql.NVarChar(100),
      req.query.adjustedBy && req.query.adjustedBy !== 'all' ? req.query.adjustedBy : null
    );
    request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
    request.input('PageNumber', sql.Int, page);
    request.input('PageSize', sql.Int, limit);

    const result = await request.execute('dbo.EV_AdminManageWallets');
    const summaryRow = result.recordsets[0]?.[0] || {};
    const rows = result.recordsets[1] || [];
    const memberRows = result.recordsets[2] || [];
    const adminRows = result.recordsets[3] || [];
    const filteredTotal = Number(rows[0]?.FilteredCount || 0);

    res.status(200).json({
      success: true,
      summary: {
        totalAdjustments: Number(summaryRow.TotalAdjustments || 0),
        totalCreditAdjustments: Number(summaryRow.TotalCreditAdjustments || 0),
        totalDebitAdjustments: Number(summaryRow.TotalDebitAdjustments || 0),
        netAdjustment: Number(summaryRow.NetAdjustment || 0),
      },
      adjustments: rows.map((r) => {
        const meta = parseWalletDescriptionMeta(r.RawDescription, r.TypeId, 'ADJ');
        const fullName = r.FullName || 'Member';
        const isCredit = Number(r.TypeId) === 1;
        return {
          adjustmentId: `ADJ${String(r.RawId).padStart(6, '0')}`,
          rawId: r.RawId,
          uuid: r.UUID,
          memberId: r.MemberId || '-',
          memberName: fullName,
          email: r.EmailAddress || '-',
          profilePicturePath: r.ProfilePicturePath || null,
          initials: getInitials(fullName),
          avatarBg: pickAvatarBg(r.MemberId || fullName),
          adjustmentType: isCredit ? 'Credit' : 'Debit',
          amount: Number(r.Amount || 0),
          walletSource: r.WalletSource || meta.walletSource || 'Admin',
          reason: meta.cleanDescription,
          referenceId: meta.referenceId || '',
          adjustedBy: meta.actor || 'Admin User',
          adjustedOn: formatSqlDateTime(r.AdjustedOn),
          status: Number(r.AdjStatusId) === 2 ? 'Pending' : 'Completed',
        };
      }),
      members: memberRows.map((m) => {
        const name = m.FullName || 'User';
        const memberId = m.MemberId || m.UUID;
        return {
          uuid: m.UUID,
          memberId,
          name,
          email: m.EmailAddress || '-',
          profilePicturePath: m.ProfilePicturePath || null,
          initials: getInitials(name),
          avatarBg: pickAvatarBg(memberId || name),
          packageName: m.PackageName || 'No Package',
          joinedDate: formatSqlDateOnly(m.JoinedDate),
          availableBalance: Number(m.AvailableBalance || 0),
          onHoldBalance: Number(m.OnHoldBalance || 0),
        };
      }),
      admins: Array.from(new Set(['Admin User', ...adminRows.map((a) => a.ActorName).filter(Boolean)])),
      pagination: {
        page,
        limit,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
      },
    });
  } catch (error) {
    logger.error(`Error fetching wallet adjustments: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to fetch wallet adjustments' });
  }
};

// POST /admin/wallet/adjustments (ActionType 6)
export const createWalletAdjustment = async (req, res) => {
  // #swagger.tags = ['Admin Wallet']
  try {
    const {
      memberId,
      adjustmentType = 'Credit',
      amount,
      walletSource = 'Admin',
      reason,
      referenceId = '',
      attachmentName = '',
    } = req.body;

    const numericAmount = Number(String(amount ?? '').replace(/[^0-9.]/g, ''));
    if (!memberId || !Number.isFinite(numericAmount) || numericAmount <= 0 || !String(reason || '').trim()) {
      return res.status(400).json({
        success: false,
        message: 'Member, valid positive amount, and reason are required.',
      });
    }

    const typeId = String(adjustmentType).trim().toLowerCase() === 'debit' ? 2 : 1;

    const request = pool.request();
    request.input('ActionType', sql.Int, 6);
    request.input('UserIdentifier', sql.VarChar(100), String(memberId).trim());
    request.input('TypeId', sql.Int, typeId);
    request.input('Amount', sql.Decimal(18, 2), numericAmount);
    request.input('SourceFilter', sql.VarChar(50), String(walletSource || 'Admin').trim());
    request.input('Remarks', sql.NVarChar(255), String(reason).trim());
    request.input('ReferenceId', sql.NVarChar(60), String(referenceId || '').trim() || null);
    request.input('AttachmentName', sql.NVarChar(80), String(attachmentName || '').trim() || null);
    request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

    const result = await request.execute('dbo.EV_AdminManageWallets');
    const dbRes = result.recordset?.[0] || {};
    if (dbRes.Success !== 1) {
      return res.status(400).json({
        success: false,
        message: dbRes.Message || 'Failed to apply wallet adjustment.',
      });
    }

    res.status(200).json({
      success: true,
      message: dbRes.Message || 'Wallet adjustment applied successfully.',
      adjustmentId: dbRes.TransactionId ? `ADJ${String(dbRes.TransactionId).padStart(6, '0')}` : null,
      newAvailableBalance: Number(dbRes.NewAvailableBalance || 0),
    });
  } catch (error) {
    logger.error(`Error creating wallet adjustment: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to create wallet adjustment' });
  }
};

// PATCH /admin/wallet/adjustments/:adjustmentId/complete (ActionType 7)
export const completeWalletAdjustment = async (req, res) => {
  // #swagger.tags = ['Admin Wallet']
  try {
    const rawId = String(req.params.adjustmentId || '').replace(/^ADJ/i, '');
    const txId = parseInt(rawId, 10);
    if (Number.isNaN(txId) || txId <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid adjustment ID.' });
    }

    const request = pool.request();
    request.input('ActionType', sql.Int, 7);
    request.input('AdjustmentTxId', sql.Int, txId);
    request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

    const result = await request.execute('dbo.EV_AdminManageWallets');
    const dbRes = result.recordset?.[0] || {};
    if (dbRes.Success !== 1) {
      return res.status(400).json({
        success: false,
        message: dbRes.Message || 'Unable to complete wallet adjustment.',
      });
    }

    res.status(200).json({
      success: true,
      message: dbRes.Message || 'Adjustment marked as Completed.',
    });
  } catch (error) {
    logger.error(`Error completing wallet adjustment: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to complete wallet adjustment' });
  }
};

// GET /admin/wallet/audit-history (ActionType 8)
export const getWalletAuditHistory = async (req, res) => {
  // #swagger.tags = ['Admin Wallet']
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const typeId = TXN_TYPE_TO_INT[String(req.query.actionType || '').trim().toLowerCase()] || null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 8);
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('TypeId', sql.Int, typeId === 1 || typeId === 2 ? typeId : null);
    request.input(
      'SourceFilter',
      sql.VarChar(50),
      req.query.walletSource && req.query.walletSource !== 'all' ? req.query.walletSource : null
    );
    request.input(
      'PerformedByFilter',
      sql.NVarChar(100),
      req.query.performedBy && req.query.performedBy !== 'all' ? req.query.performedBy : null
    );
    request.input('MinAmount', sql.Decimal(18, 2), toNullableDecimal(req.query.minAmount));
    request.input('MaxAmount', sql.Decimal(18, 2), toNullableDecimal(req.query.maxAmount));
    request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
    request.input('PageNumber', sql.Int, page);
    request.input('PageSize', sql.Int, limit);

    const result = await request.execute('dbo.EV_AdminManageWallets');
    const summaryRow = result.recordsets[0]?.[0] || {};
    const rows = result.recordsets[1] || [];
    const sources = result.recordsets[2] || [];
    const actorRows = result.recordsets[3] || [];
    const filteredTotal = Number(rows[0]?.FilteredCount || 0);

    res.status(200).json({
      success: true,
      summary: {
        totalAuditLogs: Number(summaryRow.TotalAuditLogs || 0),
        creditLogs: Number(summaryRow.CreditLogs || 0),
        debitLogs: Number(summaryRow.DebitLogs || 0),
        uniqueUsers: Number(summaryRow.UniqueUsers || 0),
      },
      logs: rows.map((r) => {
        const meta = parseWalletDescriptionMeta(r.RawDescription, r.TypeId, 'AUD');
        const fullName = r.FullName || 'Member';
        const isCredit = Number(r.TypeId) === 1;
        return {
          logId: `WA${String(r.RawId).padStart(8, '0')}`,
          rawId: r.RawId,
          dateTime: formatSqlDateTime(r.LogDate),
          uuid: r.UUID,
          memberId: r.MemberId || '-',
          memberName: fullName,
          email: r.EmailAddress || '-',
          profilePicturePath: r.ProfilePicturePath || null,
          initials: getInitials(fullName),
          avatarBg: pickAvatarBg(r.MemberId || fullName),
          actionType: isCredit ? 'Credit' : 'Debit',
          walletSource: r.WalletSource || meta.walletSource,
          amount: Number(r.Amount || 0),
          balanceBefore: Number(r.BalanceBefore || 0),
          balanceAfter: Number(r.BalanceAfter || 0),
          remarks: meta.cleanDescription,
          performedBy: meta.actor || 'System',
          adjustmentId: meta.isAdjustment ? `ADJ${String(r.RawId).padStart(6, '0')}` : '',
        };
      }),
      sources: sources.map((s) => s.SourceName).filter(Boolean),
      actors: Array.from(new Set(['System', 'Admin User', ...actorRows.map((a) => a.ActorName).filter(Boolean)])),
      pagination: {
        page,
        limit,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
      },
    });
  } catch (error) {
    logger.error(`Error fetching wallet audit history: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to fetch wallet audit history' });
  }
};
