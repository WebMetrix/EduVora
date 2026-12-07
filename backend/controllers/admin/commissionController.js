import pool, { sql } from '../../config/db.js';
import logger from '../../utils/logger.js';

const formatCurrency = (val) => {
    const num = Number(val || 0);
    return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatShortDate = (dateVal) => {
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

// Parse '[ADJ|Type|Level|COM12] Reason text' produced by EV_AdminManageCommissions
const parseAdjustmentDescription = (rawDesc = '') => {
    const match = String(rawDesc).match(/^\[ADJ\|([^|\]]+)\|([^|\]]+)(?:\|([^\]]+))?\]\s*(.*)$/);
    if (!match) {
        return { relatedTxn: '-', reason: rawDesc || '-' };
    }
    return {
        relatedTxn: match[3] || '-',
        reason: match[4] || '-',
    };
};

// Map raw status & audit tag into Transaction tab label ('Paid' | 'Pending' | 'Adjusted')
const mapTransactionStatusLabel = (statusId, statusName = '', auditRemarks = '') => {
    const tag = String(auditRemarks || '').toUpperCase();
    if (tag.includes('[REVERSED]') || tag.includes('[ADJUSTED]') || tag.includes('[FLAGGED]')) {
        return 'Adjusted';
    }
    const id = Number(statusId);
    if (id === 1) return 'Pending';
    if (id === 2 || id === 3) return 'Paid';
    return statusName || 'Pending';
};

// Group per-package L1+L2 DB rows into unified UI rule items matching CommissionRulesSection
const groupCommissionRules = (rawRules = []) => {
    const byPkg = new Map();
    rawRules.forEach((row) => {
        if (!byPkg.has(row.PackageId)) {
            byPkg.set(row.PackageId, {
                packageId: row.PackageId,
                packageName: row.PackageName,
                packagePrice: Number(row.PackagePrice || 0),
                isActive: Boolean(row.IsActive),
                l1: null,
                l2: null,
                createdDate: row.CreatedDate,
            });
        }
        const entry = byPkg.get(row.PackageId);
        if (Number(row.LevelNumber) === 1) entry.l1 = row;
        if (Number(row.LevelNumber) === 2) entry.l2 = row;
    });

    const grouped = new Map();
    byPkg.forEach((entry) => {
        const l1Pct = entry.l1?.CommissionPercentage;
        const l1Flat = entry.l1?.CommissionFlatAmount;
        const l2Pct = entry.l2?.CommissionPercentage;
        const l2Flat = entry.l2?.CommissionFlatAmount;

        const isFixed = l1Flat !== null && l1Flat !== undefined && Number(l1Flat) > 0;
        const commissionType = isFixed ? 'fixed' : 'percentage';
        const level1Val = Number(isFixed ? l1Flat : (l1Pct ?? 0)).toFixed(2);
        const level2Val = Number(isFixed ? (l2Flat ?? 0) : (l2Pct ?? 0)).toFixed(2);

        const groupKey = `${commissionType}|${level1Val}|${level2Val}|${entry.isActive ? 1 : 0}`;
        if (!grouped.has(groupKey)) {
            grouped.set(groupKey, {
                id: `rule-${grouped.size + 1}`,
                commissionType,
                level1: level1Val,
                level2: level2Val,
                active: entry.isActive,
                packageIds: [],
                packages: [],
                updatedOn: formatDateTime(entry.createdDate),
                updatedBy: 'Admin',
            });
        }
        const target = grouped.get(groupKey);
        target.packageIds.push(entry.packageId);
        target.packages.push(entry.packageName);
    });

    const list = Array.from(grouped.values());
    const totalPackagesCount = byPkg.size;

    return list.map((rule, idx) => ({
        ...rule,
        name:
            rule.packages.length === totalPackagesCount && totalPackagesCount > 0
                ? 'Default Referral Commission'
                : `${rule.packages.map((p) => p.replace(' Package', '')).join(' / ')} Rule`,
        description:
            rule.commissionType === 'percentage'
                ? `${rule.level1}% L1 & ${rule.level2}% L2 referral commission on package price.`
                : `Fixed ₹${rule.level1} L1 & ₹${rule.level2} L2 referral commission per purchase.`,
        ruleIndex: idx + 1,
    }));
};

// Apply common date/package/level/filter inputs to an mssql Request for EV_AdminManageCommissions
const applyCommonCommissionFilters = (request, query = {}) => {
    request.input('StartDate', sql.DateTime, toNullableDate(query.startDate));
    request.input('EndDate', sql.DateTime, toNullableDate(query.endDate));
    request.input('PackageId', sql.Int, toNullableInt(query.packageId));
    request.input('LevelNumber', sql.Int, toNullableInt(query.level));
    request.input('StatusFilter', sql.VarChar(50), query.status || null);
    request.input('TypeFilter', sql.VarChar(50), query.type || null);
    request.input('SearchQuery', sql.NVarChar(150), query.search?.trim() || null);
    request.input('PageNumber', sql.Int, parseInt(query.page, 10) || 1);
    request.input('PageSize', sql.Int, parseInt(query.limit, 10) || 10);
};

// GET /admin/commissions/overview (ActionType 1)
export const getCommissionOverview = async (req, res) => {
    // #swagger.tags = ['Admin Commission']
    try {
        const request = pool.request();
        request.input('ActionType', sql.Int, 1);
        applyCommonCommissionFilters(request, req.query);

        const result = await request.execute('dbo.EV_AdminManageCommissions');
        const kpiRow = result.recordsets[0]?.[0] || {};
        const trendRows = result.recordsets[1] || [];
        const levelRow = result.recordsets[2]?.[0] || {};
        const pkgRows = result.recordsets[3] || [];
        const recentRows = result.recordsets[4] || [];
        const packages = result.recordsets[5] || [];

        const totalCommission = Number(kpiRow.TotalCommission || 0);
        const l1Total = Number(levelRow.L1Total || 0);
        const l2Total = Number(levelRow.L2Total || 0);
        const levelSum = Math.max(1, l1Total + l2Total);

        res.status(200).json({
            success: true,
            kpis: {
                totalCommission,
                paidCommission: Number(kpiRow.PaidCommission || 0),
                pendingCommission: Number(kpiRow.PendingCommission || 0),
                adjustedCommission: Number(kpiRow.AdjustedCommission || 0),
            },
            trendData: trendRows.map((pt) => ({
                date: pt.DateLabel,
                l1: Number(pt.L1Amount || 0),
                l2: Number(pt.L2Amount || 0),
            })),
            levelSummary: {
                l1Total,
                l2Total,
                l1Pct: l1Total + l2Total > 0 ? ((l1Total / levelSum) * 100).toFixed(1) : '0.0',
                l2Pct: l1Total + l2Total > 0 ? ((l2Total / levelSum) * 100).toFixed(1) : '0.0',
            },
            packageBreakdown: pkgRows.map((p) => {
                const comm = Number(p.TotalCommission || 0);
                const pctVal = totalCommission > 0 ? ((comm / totalCommission) * 100).toFixed(1) : '0.0';
                return {
                    packageId: p.PackageId,
                    name: p.PackageName,
                    salesCount: Number(p.SalesCount || 0),
                    commission: comm,
                    pct: `${pctVal}%`,
                };
            }),
            recentTransactions: recentRows.map((tx) => ({
                id: `COM${tx.LedgerId}`,
                ledgerId: tx.LedgerId,
                member: tx.SponsorUserId || '-',
                memberName: tx.SponsorName || 'Member',
                buyerName: tx.BuyerName || 'Buyer',
                level: `L${tx.LevelNumber || 1}`,
                pkg: tx.PackageName || 'Package',
                sourceOrder: tx.OrderNumber || '-',
                amount: formatCurrency(tx.CommissionAmount),
                status: tx.StatusName || mapTransactionStatusLabel(tx.LedgerStatusId, tx.StatusName, tx.AuditRemarks),
                date: formatShortDate(tx.CreatedDate),
                dateTime: formatDateTime(tx.CreatedDate),
            })),
            packages: packages.map((p) => ({
                packageId: p.PackageId,
                packageName: p.PackageName,
                price: Number(p.Price || 0),
            })),
        });
    } catch (error) {
        logger.error(`Error fetching admin commission overview: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch commission overview' });
    }
};

// GET /admin/commissions/rules (ActionType 1 of EV_AdminManageCommissionRules)
export const getCommissionRules = async (req, res) => {
    // #swagger.tags = ['Admin Commission']
    try {
        const request = pool.request();
        request.input('ActionType', sql.Int, 1);
        const result = await request.execute('dbo.EV_AdminManageCommissionRules');

        const rawRules = result.recordsets[0] || [];
        const rawPackages = result.recordsets[1] || [];

        res.status(200).json({
            success: true,
            rules: groupCommissionRules(rawRules),
            packages: rawPackages.map((p) => ({
                packageId: p.PackageId,
                packageName: p.PackageName,
                price: Number(p.Price || 0),
            })),
        });
    } catch (error) {
        logger.error(`Error fetching commission rules: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch commission rules' });
    }
};

// POST /admin/commissions/rules (ActionType 2 of EV_AdminManageCommissionRules)
export const saveCommissionRule = async (req, res) => {
    // #swagger.tags = ['Admin Commission']
    try {
        const { packageIds = [], commissionType = 'percentage', level1, level2, active = true } = req.body;
        const normalizedIds = (Array.isArray(packageIds) ? packageIds : [])
            .map((id) => parseInt(id, 10))
            .filter((id) => !Number.isNaN(id));

        if (normalizedIds.length === 0) {
            return res.status(400).json({ success: false, message: 'Select at least one applicable package.' });
        }

        const l1Val = Number(level1);
        const l2Val = Number(level2);
        if (!Number.isFinite(l1Val) || l1Val < 0 || !Number.isFinite(l2Val) || l2Val < 0) {
            return res.status(400).json({ success: false, message: 'Level 1 and Level 2 values must be valid non-negative numbers.' });
        }
        if (commissionType === 'percentage' && l1Val + l2Val > 100) {
            return res.status(400).json({ success: false, message: 'Combined Level 1 + Level 2 percentage cannot exceed 100%.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 2);
        request.input('PackageIds', sql.VarChar(sql.MAX), normalizedIds.join(','));
        request.input('CommissionType', sql.VarChar(20), commissionType === 'fixed' ? 'fixed' : 'percentage');
        request.input('Level1Value', sql.Decimal(18, 2), l1Val);
        request.input('Level2Value', sql.Decimal(18, 2), l2Val);
        request.input('IsActive', sql.Bit, active ? 1 : 0);

        const result = await request.execute('dbo.EV_AdminManageCommissionRules');
        const dbRes = result.recordset?.[0] || {};
        if (dbRes.Success === 0) {
            return res.status(400).json({ success: false, message: dbRes.Message || 'Unable to save rule.' });
        }

        // Return freshly queried rules list
        const refreshReq = pool.request();
        refreshReq.input('ActionType', sql.Int, 1);
        const refreshRes = await refreshReq.execute('dbo.EV_AdminManageCommissionRules');

        res.status(200).json({
            success: true,
            message: dbRes.Message || 'Commission rule saved successfully.',
            rules: groupCommissionRules(refreshRes.recordsets[0] || []),
        });
    } catch (error) {
        logger.error(`Error saving commission rule: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to save commission rule' });
    }
};

// DELETE /admin/commissions/rules (ActionType 3 of EV_AdminManageCommissionRules)
export const deleteCommissionRule = async (req, res) => {
    // #swagger.tags = ['Admin Commission']
    try {
        const rawIds = req.body?.packageIds || req.query?.packageIds || '';
        const idList = (Array.isArray(rawIds) ? rawIds : String(rawIds).split(','))
            .map((id) => parseInt(id, 10))
            .filter((id) => !Number.isNaN(id));

        if (idList.length === 0) {
            return res.status(400).json({ success: false, message: 'Package IDs are required.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 3);
        request.input('PackageIds', sql.VarChar(sql.MAX), idList.join(','));

        const result = await request.execute('dbo.EV_AdminManageCommissionRules');
        const dbRes = result.recordset?.[0] || {};
        if (dbRes.Success === 0) {
            return res.status(400).json({ success: false, message: dbRes.Message || 'Cannot delete rule.' });
        }

        const refreshReq = pool.request();
        refreshReq.input('ActionType', sql.Int, 1);
        const refreshRes = await refreshReq.execute('dbo.EV_AdminManageCommissionRules');

        res.status(200).json({
            success: true,
            message: dbRes.Message || 'Rule deactivated.',
            rules: groupCommissionRules(refreshRes.recordsets[0] || []),
        });
    } catch (error) {
        logger.error(`Error deleting commission rule: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to delete commission rule' });
    }
};

// GET /admin/commissions/transactions (ActionType 2 of EV_AdminManageCommissions)
export const getCommissionTransactions = async (req, res) => {
    // #swagger.tags = ['Admin Commission']
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const request = pool.request();
        request.input('ActionType', sql.Int, 2);
        applyCommonCommissionFilters(request, req.query);

        const result = await request.execute('dbo.EV_AdminManageCommissions');
        const statsRow = result.recordsets[0]?.[0] || {};
        const rawRows = result.recordsets[1] || [];
        const total = Number(statsRow.TotalCount || 0);

        res.status(200).json({
            success: true,
            stats: {
                totalCommission: Number(statsRow.TotalCommission || 0),
                paidCommission: Number(statsRow.PaidCommission || 0),
                pendingCommission: Number(statsRow.PendingCommission || 0),
                adjustedCommission: Number(statsRow.AdjustedCommission || 0),
            },
            transactions: rawRows.map((r) => ({
                id: `COM${r.LedgerId}`,
                ledgerId: r.LedgerId,
                orderId: r.OrderNumber || '-',
                member: `${r.SponsorName || 'Member'} (${r.SponsorUserId || '-'})`,
                memberName: r.SponsorName || 'Member',
                userId: r.SponsorUserId || '-',
                sponsor: `${r.BuyerName || 'Buyer'} (${r.BuyerUserId || '-'})`,
                sponsorName: r.BuyerName || 'Buyer',
                sponsorId: r.BuyerUserId || '-',
                pkg: r.PackageName || '-',
                level: `L${r.LevelNumber || 1}`,
                amount: formatCurrency(r.CommissionAmount),
                status: r.DisplayStatus || mapTransactionStatusLabel(r.LedgerStatusId, r.StatusName),
                date: formatShortDate(r.CreatedDate),
                creditedOn: formatDateTime(r.CreatedDate),
            })),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        });
    } catch (error) {
        logger.error(`Error fetching commission transactions: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch commission transactions' });
    }
};

// GET /admin/commissions/verification (ActionType 3 of EV_AdminManageCommissions)
export const getCommissionVerificationQueue = async (req, res) => {
    // #swagger.tags = ['Admin Commission']
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const request = pool.request();
        request.input('ActionType', sql.Int, 3);
        applyCommonCommissionFilters(request, req.query);

        const result = await request.execute('dbo.EV_AdminManageCommissions');
        const countRow = result.recordsets[0]?.[0] || {};
        const rawRows = result.recordsets[1] || [];
        const total = Number(rawRows[0]?.FilteredCount || 0);

        res.status(200).json({
            success: true,
            stats: {
                totalRecords: Number(countRow.TotalRecords || 0),
                pendingCount: Number(countRow.PendingCount || 0),
                verifiedCount: Number(countRow.VerifiedCount || 0),
                flaggedCount: Number(countRow.FlaggedCount || 0),
            },
            records: rawRows.map((r) => ({
                id: `COM${r.LedgerId}`,
                ledgerId: r.LedgerId,
                orderId: r.OrderNumber || '-',
                buyer: `${r.BuyerName || 'Buyer'} (${r.BuyerUserId || '-'})`,
                buyerName: r.BuyerName || 'Buyer',
                buyerId: r.BuyerUserId || '-',
                sponsor: `${r.SponsorName || 'Sponsor'} (${r.SponsorUserId || '-'})`,
                sponsorName: r.SponsorName || 'Sponsor',
                sponsorId: r.SponsorUserId || '-',
                pkg: r.PackageName || '-',
                level: `L${r.LevelNumber || 1}`,
                commission: formatCurrency(r.CommissionAmount),
                calculated: formatCurrency(r.CalculatedAmount),
                status: r.VerificationStatus || 'Pending',
                verifiedAt: r.VerificationStatus === 'Verified' ? formatDateTime(r.VerifiedAt || r.CreatedDate) : '-',
                date: formatShortDate(r.CreatedDate),
                notes: r.AuditRemarks || 'Pending admin rule verification.',
            })),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        });
    } catch (error) {
        logger.error(`Error fetching commission verification queue: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch verification queue' });
    }
};

// PATCH /admin/commissions/verification/status (ActionType 4 of EV_AdminManageCommissions)
export const updateCommissionVerificationStatus = async (req, res) => {
    // #swagger.tags = ['Admin Commission']
    try {
        const { ids = [], action = 'verify', remarks = '' } = req.body;
        const ledgerIds = (Array.isArray(ids) ? ids : [ids])
            .map((raw) => parseInt(String(raw).replace(/^COM/i, ''), 10))
            .filter((id) => !Number.isNaN(id));

        if (ledgerIds.length === 0) {
            return res.status(400).json({ success: false, message: 'Select at least one commission record.' });
        }

        // Uses existing Tb_CommissionLedgerStatusMaster IDs: 2 = Credited (Verified), 1 = Pending (Held/Flagged)
        const targetStatusId = action === 'flag' || action === 'dispute' ? 1 : 2;
        if (targetStatusId === 1 && !String(remarks).trim()) {
            return res.status(400).json({ success: false, message: 'A dispute reason is required when flagging commissions.' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 4);
        request.input('LedgerIds', sql.VarChar(sql.MAX), ledgerIds.join(','));
        request.input('TargetStatusId', sql.Int, targetStatusId);
        request.input('Remarks', sql.NVarChar(255), String(remarks).trim() || null);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManageCommissions');
        const dbRes = result.recordset?.[0] || {};
        if (dbRes.Success === 0) {
            return res.status(400).json({ success: false, message: dbRes.Message || 'Status update failed.' });
        }

        res.status(200).json({
            success: true,
            message: dbRes.Message || 'Verification status updated.',
        });
    } catch (error) {
        logger.error(`Error updating verification status: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to update verification status' });
    }
};

// GET /admin/commissions/adjustments (ActionType 5 of EV_AdminManageCommissions)
export const getCommissionAdjustments = async (req, res) => {
    // #swagger.tags = ['Admin Commission']
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const request = pool.request();
        request.input('ActionType', sql.Int, 5);
        applyCommonCommissionFilters(request, req.query);

        const result = await request.execute('dbo.EV_AdminManageCommissions');
        const statsRow = result.recordsets[0]?.[0] || {};
        const rawRows = result.recordsets[1] || [];
        const total = Number(rawRows[0]?.FilteredCount || 0);

        res.status(200).json({
            success: true,
            stats: {
                totalAdjustments: Number(statsRow.TotalAdjustments || 0),
                approvedCount: Number(statsRow.ApprovedCount || 0),
                pendingCount: Number(statsRow.PendingCount || 0),
                rejectedCount: Number(statsRow.RejectedCount || 0),
            },
            adjustments: rawRows.map((r) => {
                const { relatedTxn, reason } = parseAdjustmentDescription(r.RawDescription);
                const sign = r.AdjustmentType === 'Credit' ? '+' : '-';
                return {
                    id: `ADJ${r.AdjustmentId}`,
                    memberName: r.MemberName || 'Member',
                    userId: r.UserID || '-',
                    relatedTxn,
                    type: r.AdjustmentType || 'Credit',
                    level: r.LevelLabel || 'L1',
                    amountSigned: `${sign}${formatCurrency(r.Amount)}`,
                    reason,
                    requestedBy: 'Admin',
                    status: r.Status || 'Approved',
                    date: formatShortDate(r.CreatedDate),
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
        logger.error(`Error fetching commission adjustments: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch commission adjustments' });
    }
};

// POST /admin/commissions/adjustments (ActionType 6 of EV_AdminManageCommissions)
export const createCommissionAdjustment = async (req, res) => {
    // #swagger.tags = ['Admin Commission']
    try {
        const { userId, relatedTxn = '', type = 'Credit', level = 'L1', amount, reason } = req.body;
        const numericAmount = Number(String(amount || '').replace(/[^0-9.]/g, ''));
        if (!userId || !Number.isFinite(numericAmount) || numericAmount <= 0 || !String(reason || '').trim()) {
            return res.status(400).json({ success: false, message: 'User ID, valid positive Amount, and Reason are required.' });
        }

        const parsedLedgerId = relatedTxn && relatedTxn !== '-'
            ? parseInt(String(relatedTxn).replace(/^COM/i, ''), 10)
            : null;
        const parsedLevel = String(level).toUpperCase() === 'L2' ? 2 : 1;

        const request = pool.request();
        request.input('ActionType', sql.Int, 6);
        request.input('UserIdentifier', sql.VarChar(100), String(userId).trim());
        request.input('LedgerId', sql.Int, Number.isNaN(parsedLedgerId) ? null : parsedLedgerId);
        request.input('AdjustmentType', sql.VarChar(20), type);
        request.input('LevelNumber', sql.Int, parsedLevel);
        request.input('Amount', sql.Decimal(18, 2), numericAmount);
        request.input('Remarks', sql.NVarChar(255), String(reason).trim());
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManageCommissions');
        const dbRes = result.recordset?.[0] || {};
        if (dbRes.Success === 0) {
            return res.status(400).json({ success: false, message: dbRes.Message || 'Adjustment failed.' });
        }

        res.status(200).json({
            success: true,
            message: dbRes.Message || 'Adjustment applied successfully.',
            adjustmentId: dbRes.AdjustmentId ? `ADJ${dbRes.AdjustmentId}` : null,
        });
    } catch (error) {
        logger.error(`Error creating commission adjustment: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to create commission adjustment' });
    }
};

// GET /admin/commissions/history (ActionType 7 of EV_AdminManageCommissions)
export const getCommissionHistoryAndAudit = async (req, res) => {
    // #swagger.tags = ['Admin Commission']
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        const request = pool.request();
        request.input('ActionType', sql.Int, 7);
        applyCommonCommissionFilters(request, req.query);

        const result = await request.execute('dbo.EV_AdminManageCommissions');
        const kpiRow = result.recordsets[0]?.[0] || {};
        const rawHistory = result.recordsets[1] || [];
        const rawAudit = result.recordsets[2] || [];
        const total = Number(rawHistory[0]?.FilteredCount || 0);

        res.status(200).json({
            success: true,
            stats: {
                totalCommission: Number(kpiRow.TotalCommission || 0),
                paidCommission: Number(kpiRow.PaidCommission || 0),
                pendingCommission: Number(kpiRow.PendingCommission || 0),
                reversedFailedCommission: Number(kpiRow.ReversedFailedCommission || 0),
            },
            history: rawHistory.map((h) => ({
                id: h.RecordId,
                date: formatShortDate(h.CreatedDate),
                dateTime: formatDateTime(h.CreatedDate),
                memberName: h.MemberName || 'Member',
                userId: h.MemberUserId || '-',
                sourceOrder: h.SourceOrder || '-',
                pkg: h.PackageName || '-',
                type: h.RecordType || 'Earning',
                level: `L${h.LevelNumber || 1}`,
                amount: `${Number(h.SignedAmount) < 0 ? '-' : ''}${formatCurrency(h.AbsAmount)}`,
                negative: Number(h.SignedAmount) < 0,
                status: h.DisplayStatus || 'Paid',
                remarks: h.Remarks || '-',
            })),
            auditLogs: rawAudit.map((a) => ({
                id: a.AuditId,
                timestamp: formatDateTime(a.Timestamp),
                actor: a.Actor || 'System',
                role: a.ActorRole || 'Admin',
                category: a.Category || 'Payout',
                targetId: a.TargetId || '-',
                summary: a.Summary || '-',
                ip: '-',
            })),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        });
    } catch (error) {
        logger.error(`Error fetching commission history & audit: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch commission history' });
    }
};
