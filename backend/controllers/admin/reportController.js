import pool, { sql } from '../../config/db.js';
import logger from '../../utils/logger.js';

const DATE_RANGE_TO_INT = {
  all_time: 0,
  all: 0,
  last_7_days: 1,
  last_30_days: 2,
  last_90_days: 3,
};

const GRANULARITY_TO_INT = {
  daily: 1,
  weekly: 2,
  monthly: 3,
};

const DIST_PALETTE = ['#22C55E', '#7C3AED', '#FACC15', '#0EA5E9', '#EC4899', '#F97316', '#94A3B8'];

const toNullableInt = (val) => {
  if (val === undefined || val === null || val === '' || val === 'all') return null;
  const n = parseInt(val, 10);
  return Number.isNaN(n) ? null : n;
};

const toNullableStr = (val) => {
  if (val === undefined || val === null) return null;
  const s = String(val).trim();
  if (!s || s.toLowerCase() === 'all') return null;
  return s;
};

const resolveDateRangeInt = (val) => {
  const num = Number(val);
  if (Number.isInteger(num) && num >= 0 && num <= 3) return num;
  return DATE_RANGE_TO_INT[String(val || '').trim().toLowerCase()] ?? 0;
};

const resolveGranularityInt = (val) => {
  const num = Number(val);
  if (Number.isInteger(num) && num >= 1 && num <= 3) return num;
  return GRANULARITY_TO_INT[String(val || '').trim().toLowerCase()] ?? 3;
};

const calcGrowthPct = (cur, prev) => {
  const c = Number(cur || 0);
  const p = Number(prev || 0);
  if (p <= 0) return c > 0 ? 100 : 0;
  return Number((((c - p) / p) * 100).toFixed(1));
};

const formatDateOnly = (val) => {
  if (!val) return '-';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

const formatDateTime = (val) => {
  if (!val) return '-';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '-';
  const datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'UTC' });
  return `${datePart}, ${timePart}`;
};

const getCompareLabel = (dateRangeInt) => {
  if (dateRangeInt === 1) return 'vs. previous 7 days';
  if (dateRangeInt === 2) return 'vs. previous 30 days';
  if (dateRangeInt === 3) return 'vs. previous 90 days';
  return 'all time total';
};

const buildDistColor = (name = '', idx = 0) => {
  const s = String(name).toLowerCase();
  if (s.includes('active') && !s.includes('inactive')) return '#22C55E';
  if (s.includes('verified') || s.includes('approved') || s.includes('completed') || s.includes('success')) return '#22C55E';
  if (s.includes('inactive')) return '#7C3AED';
  if (s.includes('pending') || s.includes('review')) return '#FACC15';
  if (s.includes('reject') || s.includes('fail') || s.includes('cancel')) return '#EC4899';
  return DIST_PALETTE[idx % DIST_PALETTE.length];
};

const buildRequest = (actionType, query = {}) => {
  const req = pool.request();
  const dateRangeInt = resolveDateRangeInt(query.dateRange);
  const granularityInt = resolveGranularityInt(query.granularity);

  req.input('ActionType', sql.Int, actionType);
  req.input('DateRange', sql.Int, dateRangeInt);
  req.input('StartDate', sql.DateTime, query.startDate ? new Date(query.startDate) : null);
  req.input('EndDate', sql.DateTime, query.endDate ? new Date(query.endDate) : null);
  req.input('Granularity', sql.Int, granularityInt);
  req.input('Search', sql.NVarChar(200), toNullableStr(query.search));
  req.input('PackageId', sql.Int, toNullableInt(query.packageId));
  req.input('RankId', sql.Int, toNullableInt(query.rankId));
  req.input('AchievementId', sql.Int, toNullableInt(query.achievementId));
  req.input('StatusId', sql.Int, toNullableInt(query.statusId));
  req.input('StatusName', sql.NVarChar(64), toNullableStr(query.statusName));
  req.input('Level', sql.Int, toNullableInt(query.level));
  req.input('PaymentMethod', sql.NVarChar(64), toNullableStr(query.paymentMethod));
  req.input('TransactionType', sql.NVarChar(64), toNullableStr(query.transactionType));
  req.input('IdentityTypeId', sql.Int, toNullableInt(query.identityTypeId));
  req.input('ProductType', sql.NVarChar(64), toNullableStr(query.productType));
  req.input('UserUUID', sql.VarChar(36), toNullableStr(query.userUuid));
  req.input('PageNumber', sql.Int, Math.max(1, parseInt(query.page, 10) || 1));
  req.input('PageSize', sql.Int, Math.max(1, parseInt(query.pageSize, 10) || 10));

  return { req, dateRangeInt, granularityInt };
};

// Action 1: Business Overview
export const getBusinessOverview = async (req, res) => {
  try {
    const { req: spReq, dateRangeInt } = buildRequest(1, req.query);
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const kpiRow = result.recordsets[0]?.[0] || {};
    const trendRows = result.recordsets[1] || [];
    const distRows = result.recordsets[2] || [];

    const distTotal = distRows.reduce((s, r) => s + Number(r.UserCount || 0), 0);

    res.json({
      success: true,
      dateRange: dateRangeInt,
      kpis: {
        totalUsers: Number(kpiRow.TotalUsers || 0),
        usersGrowthPct: calcGrowthPct(kpiRow.TotalUsers, kpiRow.PrevUsers),
        totalOrders: Number(kpiRow.TotalOrders || 0),
        ordersGrowthPct: calcGrowthPct(kpiRow.TotalOrders, kpiRow.PrevOrders),
        totalRevenue: Number(kpiRow.TotalRevenue || 0),
        revenueGrowthPct: calcGrowthPct(kpiRow.TotalRevenue, kpiRow.PrevRevenue),
        totalReferrals: Number(kpiRow.TotalReferrals || 0),
        referralsGrowthPct: calcGrowthPct(kpiRow.TotalReferrals, kpiRow.PrevReferrals),
        compareLabel: getCompareLabel(dateRangeInt),
      },
      trendSeries: trendRows.map((r) => ({
        date: r.Label,
        registrations: Number(r.Registrations || 0),
        purchases: Number(r.Purchases || 0),
        revenue: Number(r.Revenue || 0),
      })),
      userDistribution: {
        totalUsers: distTotal,
        items: distRows.map((r, i) => {
          const cnt = Number(r.UserCount || 0);
          return {
            name: r.StatusLabel,
            count: cnt,
            pct: distTotal > 0 ? Number(((cnt / distTotal) * 100).toFixed(1)) : 0,
            color: buildDistColor(r.StatusLabel, i),
          };
        }),
      },
    });
  } catch (err) {
    logger.error(`Reports overview error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load business overview report.' });
  }
};

// Action 2: User Distribution Modal
export const getUserDistributionReport = async (req, res) => {
  try {
    const { req: spReq } = buildRequest(2, req.query);
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const statsRow = result.recordsets[0]?.[0] || {};
    const trendRows = result.recordsets[1] || [];
    const userRows = result.recordsets[2] || [];
    const pkgOpts = result.recordsets[3] || [];
    const rankOpts = result.recordsets[4] || [];
    const statusOpts = result.recordsets[5] || [];

    const totalUsers = Number(statsRow.TotalUsers || 0);
    const activeUsers = Number(statsRow.ActiveUsers || 0);
    const inactiveUsers = Number(statsRow.InactiveUsers || 0);
    const pendingUsers = Number(statsRow.PendingUsers || 0);

    const items = [
      { name: 'Active Users', count: activeUsers, color: '#22C55E' },
      { name: 'Inactive Users', count: inactiveUsers, color: '#7C3AED' },
      { name: 'Pending (KYC)', count: pendingUsers, color: '#FACC15' },
    ]
      .filter((x) => x.count > 0)
      .map((x) => ({
        ...x,
        pct: totalUsers > 0 ? Number(((x.count / totalUsers) * 100).toFixed(1)) : 0,
      }));

    res.json({
      success: true,
      totalUsers,
      activeUsers,
      inactiveUsers,
      pendingUsers,
      totalRecords: Number(userRows[0]?.TotalRecords ?? userRows.length ?? 0),
      items,
      statusTrend: trendRows.map((r) => ({
        date: r.Label,
        active: Number(r.ActiveCount || 0),
        inactive: Number(r.InactiveCount || 0),
        pending: Number(r.PendingCount || 0),
      })),
      usersList: userRows.map((u, idx) => ({
        id: idx + 1,
        uuid: u.UUID,
        userId: u.UserID,
        name: u.FullName || 'User',
        email: u.EmailAddress || '-',
        mobile: u.MobileNumber || '-',
        gender: u.Gender || '-',
        dob: u.DateOfBirth ? formatDateOnly(u.DateOfBirth) : '-',
        packageName: u.PackageName || 'No Package',
        rank: u.RankName || 'No Rank',
        kycStatus: u.KYCStatus || 'Not Submitted',
        accountStatus: u.AccountStatus || 'Active',
        sponsorId: u.SponsorUserID || '-',
        walletBalance: Number(u.WalletBalance || 0),
        registrationDate: formatDateTime(u.CreatedDate),
      })),
      filterOptions: {
        packages: pkgOpts.map((p) => ({ label: p.PackageName, value: String(p.PackageId) })),
        ranks: rankOpts.map((r) => ({ label: r.RankName, value: String(r.RankId) })),
        statuses: statusOpts.map((s) => ({ label: s.StatusName, value: s.StatusName })),
      },
    });
  } catch (err) {
    logger.error(`User distribution report error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load user distribution report.' });
  }
};

// Action 2 (User UUID): User Details Report Modal
export const getUserDetailsReport = async (req, res) => {
  try {
    const userUuid = String(req.params.userUuid || '').trim();
    if (!userUuid) {
      return res.status(400).json({ success: false, message: 'User UUID is required.' });
    }

    const { req: spReq } = buildRequest(2, { userUuid });
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const p = result.recordsets[0]?.[0];
    if (!p) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const orders = result.recordsets[1] || [];
    const walletTx = result.recordsets[2] || [];
    const referrals = result.recordsets[3] || [];
    const activityLogs = result.recordsets[4] || [];

    const accountStatus = !p.IsActive
      ? 'Inactive'
      : p.IsKYCVerified || String(p.KYCStatusName || '').toLowerCase() === 'verified'
        ? 'Active'
        : 'Pending';

    res.json({
      success: true,
      user: {
        uuid: p.UUID,
        userId: p.UserID,
        name: p.FullName || 'User',
        email: p.EmailAddress || '-',
        mobile: p.MobileNumber || '-',
        gender: p.Gender || '-',
        dob: p.DateOfBirth ? formatDateOnly(p.DateOfBirth) : '-',
        packageName: p.PackageName || 'No Package',
        rank: p.RankName || 'No Rank',
        kycStatus: p.KYCStatusName || 'Not Submitted',
        accountStatus,
        sponsorId: p.SponsorUserID || '-',
        sponsorName: p.SponsorName || '-',
        level1Count: Number(p.Level1Count || 0),
        level2Count: Number(p.Level2Count || 0),
        registrationDate: formatDateTime(p.CreatedDate),
        referralCode: p.ReferralCode || '-',
        address: [p.AddressLine1, p.City, p.State, p.Country, p.Pincode].filter(Boolean).join(', ') || '-',
        walletNumber: p.WalletNumber || '-',
        walletBalance: Number(p.CurrentBalance || 0),
        totalEarned: Number(p.TotalEarned || 0),
        totalWithdrawn: Number(p.TotalWithdrawn || 0),
        bankName: p.BankName || '-',
        accountHolderName: p.AccountHolderName || '-',
        accountNumber: p.AccountNumber || '-',
        ifscCode: p.IFSCCode || '-',
        kycDetails: {
          applicationId: p.KYCApplicationId || '-',
          idType: p.IdentityTypeName || '-',
          idNumber: p.IdentityProofNumber || '-',
          panNumber: p.PanNumber || '-',
          submittedOn: formatDateTime(p.KYCSubmittedDate),
          verifiedOn: formatDateTime(p.KYCModifiedDate),
        },
        orders: orders.map((o) => ({
          id: o.OrderId,
          orderId: o.OrderNumber,
          packageName: o.PackageName,
          amount: Number(o.TotalAmount || 0),
          paymentMethod: o.PaymentMethod || '-',
          status: o.StatusName,
          date: formatDateTime(o.OrderDate),
        })),
        walletTransactions: walletTx.map((w) => ({
          id: w.TransactionId,
          type: w.TransactionTypeName,
          isCredit: Number(w.TransactionTypeId) === 1,
          amount: Number(w.Amount || 0),
          closingBalance: Number(w.ClosingBalance || 0),
          description: w.Description || '-',
          date: formatDateTime(w.TransactionDate),
        })),
        referrals: referrals.map((r) => ({
          id: r.ReferralId,
          name: r.ReferredName,
          userId: r.ReferredUserID,
          level: `Level ${r.ReferralLevel}`,
          status: r.StatusName,
          date: formatDateTime(r.RegistrationDate),
        })),
        activityLogs: activityLogs.map((a) => ({
          id: a.ID,
          sessionId: a.SessionId || '-',
          macId: a.MacID || '-',
          loginAt: formatDateTime(a.LogInAt),
          logoutAt: formatDateTime(a.LogOutAt),
        })),
      },
    });
  } catch (err) {
    logger.error(`User details report error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load user details report.' });
  }
};

// Action 3: User & Growth Reports
export const getUserGrowthReport = async (req, res) => {
  try {
    const { req: spReq, dateRangeInt } = buildRequest(3, req.query);
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const kpiRow = result.recordsets[0]?.[0] || {};
    const distRows = result.recordsets[1] || [];
    const trendRows = result.recordsets[2] || [];
    const dailyRows = result.recordsets[3] || [];
    const pkgOpts = result.recordsets[4] || [];
    const rankOpts = result.recordsets[5] || [];
    const statusOpts = result.recordsets[6] || [];

    const totalUsers = Number(kpiRow.TotalUsers || 0);
    const newRegs = Number(kpiRow.NewRegistrations || 0);
    const activeUsers = Number(kpiRow.ActiveUsers || 0);
    const inactiveUsers = Number(kpiRow.InactiveUsers || 0);
    const pendingKycUsers = Number(kpiRow.PendingKycUsers || 0);
    const periodActs = Number(kpiRow.PeriodActivations || 0);
    const spanDays = Math.max(1, Number(kpiRow.SpanDays || 1));

    const distTotal = distRows.reduce((s, r) => s + Number(r.UserCount || 0), 0);

    res.json({
      success: true,
      compareLabel: getCompareLabel(dateRangeInt),
      kpis: {
        totalUsers,
        totalUsersGrowthPct: calcGrowthPct(newRegs, kpiRow.PrevRegistrations),
        newRegistrations: newRegs,
        newRegistrationsGrowthPct: calcGrowthPct(newRegs, kpiRow.PrevRegistrations),
        activeUsers,
        activeUsersGrowthPct: calcGrowthPct(periodActs, kpiRow.PrevPeriodActivations),
        inactiveUsers,
        pendingKycUsers,
        activationRatePct: newRegs > 0 ? Number(((periodActs / newRegs) * 100).toFixed(1)) : 0,
        activationRateRatio: `${periodActs.toLocaleString('en-IN')} of ${newRegs.toLocaleString('en-IN')}`,
        avgDailyRegistrations: Number((newRegs / spanDays).toFixed(1)),
        avgDailyActivations: Number((periodActs / spanDays).toFixed(1)),
      },
      distribution: distRows.map((r, i) => {
        const cnt = Number(r.UserCount || 0);
        return {
          name: r.StatusLabel,
          count: cnt,
          pct: distTotal > 0 ? Number(((cnt / distTotal) * 100).toFixed(1)) : 0,
          color: buildDistColor(r.StatusLabel, i),
        };
      }),
      trendSeries: trendRows.map((r) => ({
        label: r.Label,
        registrations: Number(r.Registrations || 0),
        activations: Number(r.Activations || 0),
      })),
      records: dailyRows.map((r, idx) => ({
        id: idx + 1,
        date: r.DateLabel,
        newRegistrations: Number(r.NewRegistrations || 0),
        activations: Number(r.Activations || 0),
        activeUsers: Number(r.ActiveUsers || 0),
        inactiveUsers: Number(r.InactiveUsers || 0),
        pendingKyc: Number(r.PendingKyc || 0),
      })),
      filterOptions: {
        packages: pkgOpts.map((p) => ({ label: p.PackageName, value: String(p.PackageId) })),
        ranks: rankOpts.map((r) => ({ label: r.RankName, value: String(r.RankId) })),
        statuses: statusOpts.map((s) => ({ label: s.StatusName, value: s.StatusName })),
      },
    });
  } catch (err) {
    logger.error(`User growth report error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load user & growth report.' });
  }
};

// Action 4: Sales & Revenue Reports
export const getSalesRevenueReport = async (req, res) => {
  try {
    const { req: spReq, dateRangeInt } = buildRequest(4, req.query);
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const kpiRow = result.recordsets[0]?.[0] || {};
    const statusRows = result.recordsets[1] || [];
    const pkgRows = result.recordsets[2] || [];
    const trendRows = result.recordsets[3] || [];
    const txRows = result.recordsets[4] || [];
    const pkgOpts = result.recordsets[5] || [];
    const statusOpts = result.recordsets[6] || [];
    const typeOpts = result.recordsets[7] || [];

    const totalRevenue = Number(kpiRow.TotalRevenue || 0);
    const totalOrders = Number(kpiRow.TotalOrders || 0);

    res.json({
      success: true,
      compareLabel: getCompareLabel(dateRangeInt),
      kpis: {
        totalOrders,
        totalOrdersGrowthPct: calcGrowthPct(totalOrders, kpiRow.PrevOrders),
        totalRevenue,
        totalRevenueGrowthPct: calcGrowthPct(totalRevenue, kpiRow.PrevRevenue),
      },
      statusBreakdown: statusRows.map((s, i) => {
        const amt = Number(s.RevenueAmount || 0);
        const cnt = Number(s.OrderCount || 0);
        return {
          statusId: s.StatusId,
          statusName: s.StatusName,
          count: cnt,
          revenue: amt,
          sharePct: totalOrders > 0 ? Number(((cnt / totalOrders) * 100).toFixed(1)) : 0,
          color: buildDistColor(s.StatusName, i),
        };
      }),
      packages: pkgRows.map((p, i) => {
        const rev = Number(p.RevenueAmount || 0);
        return {
          packageId: p.PackageId,
          name: p.PackageName,
          orders: Number(p.OrderCount || 0),
          revenue: rev,
          sharePct: totalRevenue > 0 ? Number(((rev / totalRevenue) * 100).toFixed(1)) : 0,
          color: DIST_PALETTE[i % DIST_PALETTE.length],
        };
      }),
      trendSeries: trendRows.map((r) => ({
        label: r.Label,
        revenue: Number(r.Revenue || 0),
      })),
      transactions: txRows.map((t) => ({
        id: t.OrderId,
        orderId: t.OrderNumber,
        userId: t.UserID,
        userName: t.FullName,
        email: t.EmailAddress,
        packageName: t.PackageName,
        orderType: t.OrderType,
        amount: Number(t.TotalAmount || 0),
        gstAmount: Number(t.GSTAmount || 0),
        paymentStatus: t.StatusName,
        orderDate: formatDateTime(t.OrderDate),
        activationDate: t.ActivationDate ? formatDateTime(t.ActivationDate) : '—',
      })),
      filterOptions: {
        packages: pkgOpts.map((p) => ({ label: p.PackageName, value: String(p.PackageId) })),
        statuses: statusOpts.map((s) => ({ label: s.StatusName, value: String(s.StatusId) })),
        orderTypes: typeOpts.map((t) => ({ label: t.OrderType, value: t.OrderType })),
      },
    });
  } catch (err) {
    logger.error(`Sales revenue report error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load sales & revenue report.' });
  }
};

// Action 5: Network & Referral Reports
export const getNetworkReferralReport = async (req, res) => {
  try {
    const { req: spReq, dateRangeInt } = buildRequest(5, req.query);
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const kpiRow = result.recordsets[0]?.[0] || {};
    const statusRows = result.recordsets[1] || [];
    const levelRows = result.recordsets[2] || [];
    const pkgRows = result.recordsets[3] || [];
    const trendRows = result.recordsets[4] || [];
    const refRows = result.recordsets[5] || [];
    const pkgOpts = result.recordsets[6] || [];
    const statusOpts = result.recordsets[7] || [];
    const levelOpts = result.recordsets[8] || [];

    const totalReferrals = Number(kpiRow.TotalReferrals || 0);
    const activeReferrals = Number(kpiRow.ActiveReferrals || 0);
    const uniqueSponsors = Math.max(1, Number(kpiRow.UniqueSponsors || 0));

    res.json({
      success: true,
      compareLabel: getCompareLabel(dateRangeInt),
      kpis: {
        totalReferrals,
        totalGrowthPct: calcGrowthPct(totalReferrals, kpiRow.PrevReferrals),
        level1Referrals: Number(kpiRow.Level1Referrals || 0),
        level2Referrals: Number(kpiRow.Level2Referrals || 0),
        activeReferrals,
        activeSharePct: totalReferrals > 0 ? Number(((activeReferrals / totalReferrals) * 100).toFixed(1)) : 0,
        pendingReferrals: Number(kpiRow.PendingReferrals || 0),
        topSponsorId: kpiRow.TopSponsorId || '-',
        topSponsorName: kpiRow.TopSponsorName || '-',
        topSponsorCount: Number(kpiRow.TopSponsorCount || 0),
        avgReferralsPerUser: kpiRow.UniqueSponsors > 0 ? Number((totalReferrals / uniqueSponsors).toFixed(2)) : 0,
        activationRatePct: totalReferrals > 0 ? Number(((activeReferrals / totalReferrals) * 100).toFixed(1)) : 0,
      },
      statusBreakdown: statusRows.map((s) => ({
        statusId: s.StatusId,
        name: s.StatusName,
        count: Number(s.Cnt || 0),
        sharePct: totalReferrals > 0 ? Number(((Number(s.Cnt || 0) / totalReferrals) * 100).toFixed(1)) : 0,
      })),
      levelDistribution: levelRows.map((l, i) => {
        const cnt = Number(l.Cnt || 0);
        return {
          name: l.Name,
          count: cnt,
          pct: totalReferrals > 0 ? Number(((cnt / totalReferrals) * 100).toFixed(1)) : 0,
          color: i === 0 ? '#6D28D9' : '#C4B5FD',
        };
      }),
      packageReferrals: pkgRows.map((p) => ({
        name: p.Name,
        count: Number(p.Cnt || 0),
      })),
      trendSeries: trendRows.map((r) => ({
        label: r.Label,
        level1: Number(r.Level1Count || 0),
        level2: Number(r.Level2Count || 0),
      })),
      referrals: refRows.map((r) => ({
        id: r.ReferralId,
        userId: r.ReferredUserID,
        userName: r.ReferredName,
        email: r.ReferredEmail,
        sponsorId: r.SponsorUserID,
        sponsorName: r.SponsorName,
        referralLevel: r.LevelLabel,
        totalReferrals: Number(r.MemberTotalReferrals || 0),
        activeReferrals: Number(r.MemberActiveReferrals || 0),
        pendingReferrals: Number(r.MemberPendingReferrals || 0),
        packageName: r.PackageName,
        status: r.StatusName,
        registrationDate: formatDateTime(r.RegistrationDate),
      })),
      filterOptions: {
        packages: pkgOpts.map((p) => ({ label: p.PackageName, value: String(p.PackageId) })),
        statuses: statusOpts.map((s) => ({ label: s.StatusName, value: String(s.StatusId) })),
        levels: levelOpts.map((l) => ({ label: l.LevelLabel, value: String(l.ReferralLevel) })),
      },
    });
  } catch (err) {
    logger.error(`Network referral report error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load network & referral report.' });
  }
};

// Action 6: Commission Reports
export const getCommissionReport = async (req, res) => {
  try {
    const { req: spReq, dateRangeInt } = buildRequest(6, req.query);
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const kpiRow = result.recordsets[0]?.[0] || {};
    const statusRows = result.recordsets[1] || [];
    const levelRows = result.recordsets[2] || [];
    const pkgRows = result.recordsets[3] || [];
    const trendRows = result.recordsets[4] || [];
    const txRows = result.recordsets[5] || [];
    const pkgOpts = result.recordsets[6] || [];
    const statusOpts = result.recordsets[7] || [];
    const levelOpts = result.recordsets[8] || [];

    const totalCommission = Number(kpiRow.TotalCommission || 0);
    const level1 = Number(kpiRow.Level1Commission || 0);
    const level2 = Number(kpiRow.Level2Commission || 0);

    res.json({
      success: true,
      compareLabel: getCompareLabel(dateRangeInt),
      kpis: {
        totalCommission,
        totalGrowthPct: calcGrowthPct(totalCommission, kpiRow.PrevCommission),
        level1Commission: level1,
        level1SharePct: totalCommission > 0 ? Number(((level1 / totalCommission) * 100).toFixed(1)) : 0,
        level2Commission: level2,
        level2SharePct: totalCommission > 0 ? Number(((level2 / totalCommission) * 100).toFixed(1)) : 0,
      },
      statusBreakdown: statusRows.map((s) => ({
        statusId: s.StatusId,
        statusName: s.StatusName,
        count: Number(s.Cnt || 0),
        amount: Number(s.Amount || 0),
        sharePct: totalCommission > 0 ? Number(((Number(s.Amount || 0) / totalCommission) * 100).toFixed(1)) : 0,
      })),
      levelDistribution: levelRows.map((l, i) => {
        const amt = Number(l.Amount || 0);
        return {
          name: l.Name,
          amount: amt,
          pct: totalCommission > 0 ? Number(((amt / totalCommission) * 100).toFixed(1)) : 0,
          color: i === 0 ? '#6D28D9' : '#C4B5FD',
        };
      }),
      packageCommissions: pkgRows.map((p) => ({
        name: p.Name,
        amount: Number(p.Amount || 0),
      })),
      trendSeries: trendRows.map((r) => ({
        label: r.Label,
        commission: Number(r.Commission || 0),
      })),
      transactions: txRows.map((t) => ({
        id: t.LedgerId,
        transactionId: t.TransactionId,
        userId: t.UserID,
        userName: t.UserName,
        sponsorId: t.FromUserID,
        level: t.LevelLabel,
        packageName: t.PackageName,
        commission: Number(t.CommissionAmount || 0),
        transactionType: t.TransactionType,
        status: t.StatusName,
        transactionDate: formatDateTime(t.CreatedDate),
      })),
      filterOptions: {
        packages: pkgOpts.map((p) => ({ label: p.PackageName, value: String(p.PackageId) })),
        statuses: statusOpts.map((s) => ({ label: s.StatusName, value: String(s.StatusId) })),
        levels: levelOpts.map((l) => ({ label: l.LevelLabel, value: String(l.LevelNumber) })),
      },
    });
  } catch (err) {
    logger.error(`Commission report error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load commission report.' });
  }
};

// Action 7: Wallet & Payout Reports
export const getWalletPayoutReport = async (req, res) => {
  try {
    const { req: spReq, dateRangeInt } = buildRequest(7, req.query);
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const kpiRow = result.recordsets[0]?.[0] || {};
    const payoutDistRows = result.recordsets[1] || [];
    const trendRows = result.recordsets[2] || [];
    const txRows = result.recordsets[3] || [];
    const payoutRows = result.recordsets[4] || [];
    const typeOpts = result.recordsets[5] || [];
    const statusOpts = result.recordsets[6] || [];

    const totalCredits = Number(kpiRow.TotalCredits || 0);
    const totalDebits = Number(kpiRow.TotalDebits || 0);
    const totalBalance = Number(kpiRow.TotalWalletBalance || 0);
    const uniqueUsers = Math.max(0, Number(kpiRow.UniqueUsers || 0));
    const payoutTotalCnt = payoutDistRows.reduce((s, r) => s + Number(r.Cnt || 0), 0);

    res.json({
      success: true,
      compareLabel: getCompareLabel(dateRangeInt),
      kpis: {
        totalCredits,
        creditsGrowthPct: calcGrowthPct(totalCredits, kpiRow.PrevCredits),
        totalDebits,
        debitsGrowthPct: calcGrowthPct(totalDebits, kpiRow.PrevDebits),
        currentBalance: totalBalance,
        payoutsTotalAmount: Number(kpiRow.PayoutsTotalAmount || 0),
        payoutsTotalCount: Number(kpiRow.PayoutsTotalCount || 0),
        payoutsApprovedAmount: Number(kpiRow.PayoutsApprovedAmount || 0),
        payoutsApprovedCount: Number(kpiRow.PayoutsApprovedCount || 0),
        payoutsRejectedAmount: Number(kpiRow.PayoutsRejectedAmount || 0),
        payoutsRejectedCount: Number(kpiRow.PayoutsRejectedCount || 0),
        payoutsPendingAmount: Number(kpiRow.PayoutsPendingAmount || 0),
        payoutsPendingCount: Number(kpiRow.PayoutsPendingCount || 0),
        uniqueUsers,
        avgBalancePerUser: uniqueUsers > 0 ? Number((totalBalance / uniqueUsers).toFixed(2)) : 0,
        highestBalanceUserId: kpiRow.HighestBalanceUserId || '-',
        highestBalanceAmount: Number(kpiRow.HighestBalanceAmount || 0),
        payoutSuccessRatePct:
          Number(kpiRow.PayoutsTotalCount || 0) > 0
            ? Number(((Number(kpiRow.PayoutsApprovedCount || 0) / Number(kpiRow.PayoutsTotalCount || 1)) * 100).toFixed(1))
            : 0,
      },
      flowComparison: [
        { name: 'Credits', subtitle: '(Earnings, Adjustments etc.)', amount: totalCredits, color: '#4ADE80' },
        { name: 'Debits', subtitle: '(Payouts, Adjustments etc.)', amount: totalDebits, color: '#A78BFA' },
      ],
      payoutStatusDistribution: payoutDistRows.map((r, i) => {
        const cnt = Number(r.Cnt || 0);
        return {
          name: r.StatusName,
          count: cnt,
          amount: Number(r.Amount || 0),
          pct: payoutTotalCnt > 0 ? Number(((cnt / payoutTotalCnt) * 100).toFixed(1)) : 0,
          color: buildDistColor(r.StatusName, i),
        };
      }),
      trendSeries: trendRows.map((r) => ({
        label: r.Label,
        balance: Number(r.Balance || 0),
      })),
      walletTransactions: txRows.map((t) => ({
        id: t.TransactionId,
        transactionId: t.TxDisplayId,
        userId: t.UserID,
        userName: t.UserName,
        email: t.EmailAddress,
        transactionType: t.CategoryType,
        walletType: t.WalletType,
        amount: Number(t.TransactionTypeId) === 2 ? -Math.abs(Number(t.Amount || 0)) : Number(t.Amount || 0),
        balanceAfter: Number(t.ClosingBalance || 0),
        transactionDate: formatDateTime(t.TransactionDate),
        status: t.StatusName,
      })),
      payoutRequests: payoutRows.map((p) => ({
        id: p.TransactionId,
        requestId: p.RequestId,
        userId: p.UserID,
        userName: p.UserName,
        email: p.EmailAddress,
        amount: Number(p.Amount || 0),
        paymentMode: p.PaymentMode,
        requestDate: formatDateTime(p.RequestDate),
        status: p.StatusName,
      })),
      filterOptions: {
        transactionTypes: typeOpts.map((t) => ({ label: t.TypeName, value: t.TypeName })),
        statuses: statusOpts.map((s) => ({ label: s.StatusName, value: s.StatusName })),
      },
    });
  } catch (err) {
    logger.error(`Wallet payout report error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load wallet & payout report.' });
  }
};

// Action 8: Payment & Refund Reports
export const getPaymentRefundReport = async (req, res) => {
  try {
    const { req: spReq, dateRangeInt } = buildRequest(8, req.query);
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const kpiRow = result.recordsets[0]?.[0] || {};
    const statusRows = result.recordsets[1] || [];
    const payTrendRows = result.recordsets[2] || [];
    const refTrendRows = result.recordsets[3] || [];
    const payRows = result.recordsets[4] || [];
    const refRows = result.recordsets[5] || [];
    const pkgOpts = result.recordsets[6] || [];
    const methodOpts = result.recordsets[7] || [];
    const payStatusOpts = result.recordsets[8] || [];
    const refStatusOpts = result.recordsets[9] || [];

    const totalPaymentsAmount = Number(kpiRow.TotalPaymentsAmount || 0);
    const totalPaymentsCount = Number(kpiRow.TotalPaymentsCount || 0);
    const totalRefundsAmount = Number(kpiRow.TotalRefundsAmount || 0);
    const totalRefundsCount = Number(kpiRow.TotalRefundsCount || 0);
    const netCollectionsAmount = Number(kpiRow.NetCollectionsAmount || 0);
    const topMethodAmount = Number(kpiRow.TopMethodAmount || 0);

    res.json({
      success: true,
      compareLabel: getCompareLabel(dateRangeInt),
      kpis: {
        totalPaymentsAmount,
        totalPaymentsCount,
        totalRefundsAmount,
        totalRefundsCount,
        netCollectionsAmount,
        netCollectionsGrowthPct: calcGrowthPct(netCollectionsAmount, kpiRow.PrevNetCollections),
        topMethod: kpiRow.TopMethod || '-',
        topMethodAmount,
        topMethodSharePct:
          totalPaymentsAmount > 0 ? Number(((topMethodAmount / totalPaymentsAmount) * 100).toFixed(1)) : 0,
        refundRatePct:
          totalPaymentsAmount > 0 ? Number(((totalRefundsAmount / totalPaymentsAmount) * 100).toFixed(1)) : 0,
      },
      statusDistribution: statusRows.map((s, i) => {
        const cnt = Number(s.Cnt || 0);
        return {
          statusId: s.StatusId,
          name: s.StatusName,
          count: cnt,
          amount: Number(s.Amount || 0),
          pct: totalPaymentsCount > 0 ? Number(((cnt / totalPaymentsCount) * 100).toFixed(1)) : 0,
          color: buildDistColor(s.StatusName, i),
        };
      }),
      paymentTrend: payTrendRows.map((r) => ({ label: r.Label, amount: Number(r.Amount || 0) })),
      refundTrend: refTrendRows.map((r) => ({ label: r.Label, amount: Number(r.Amount || 0) })),
      paymentTransactions: payRows.map((p) => ({
        id: p.PaymentId,
        transactionId: p.TxDisplayId,
        orderId: p.OrderNumber,
        userId: p.UserID,
        userName: p.UserName,
        email: p.EmailAddress,
        packageName: p.PackageName,
        amount: Number(p.PaymentAmount || 0),
        paymentMethod: p.PaymentMethod,
        status: p.StatusName,
        paymentDate: formatDateTime(p.PaymentDate),
      })),
      refundTransactions: refRows.map((r) => ({
        id: r.TrailId,
        refundId: r.RefundId,
        orderId: r.OrderNumber,
        userId: r.UserID,
        userName: r.UserName,
        packageName: r.PackageName,
        amount: Number(r.RefundAmount || 0),
        refundMethod: r.RefundMethod,
        status: r.RefundStatus,
        refundDate: formatDateTime(r.RefundDate),
      })),
      filterOptions: {
        packages: pkgOpts.map((p) => ({ label: p.PackageName, value: String(p.PackageId) })),
        methods: methodOpts.map((m) => ({ label: m.MethodName, value: m.MethodName })),
        paymentStatuses: payStatusOpts.map((s) => ({ label: s.StatusName, value: String(s.StatusId) })),
        refundStatuses: refStatusOpts.map((s) => ({ label: s.StatusName, value: s.StatusName })),
      },
    });
  } catch (err) {
    logger.error(`Payment refund report error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load payment & refund report.' });
  }
};

// Action 9: KYC & Compliance Reports
export const getKycComplianceReport = async (req, res) => {
  try {
    const { req: spReq } = buildRequest(9, req.query);
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const kpiRow = result.recordsets[0]?.[0] || {};
    const statusRows = result.recordsets[1] || [];
    const proofRows = result.recordsets[2] || [];
    const trendRows = result.recordsets[3] || [];
    const detailRows = result.recordsets[4] || [];
    const kycStatusOpts = result.recordsets[5] || [];
    const proofOpts = result.recordsets[6] || [];
    const compOpts = result.recordsets[7] || [];

    const totalUsers = Number(kpiRow.TotalUsers || 0);
    const kycSubmitted = Number(kpiRow.KycSubmitted || 0);
    const complianceCompleted = Number(kpiRow.ComplianceCompleted || 0);

    res.json({
      success: true,
      kpis: {
        totalUsers,
        kycSubmitted,
        kycSubmittedPct: totalUsers > 0 ? Number(((kycSubmitted / totalUsers) * 100).toFixed(1)) : 0,
        complianceCompleted,
        complianceCompletedPct: totalUsers > 0 ? Number(((complianceCompleted / totalUsers) * 100).toFixed(1)) : 0,
        kycCompletionRatePct: totalUsers > 0 ? Number(((kycSubmitted / totalUsers) * 100).toFixed(1)) : 0,
        complianceRatePct: kycSubmitted > 0 ? Number(((complianceCompleted / kycSubmitted) * 100).toFixed(1)) : 0,
        avgVerificationTimeDays: Number(kpiRow.AvgVerificationDays || 0).toFixed(1),
        pendingOver7Days: Number(kpiRow.PendingOver7Days || 0),
      },
      statusDistribution: statusRows.map((s, i) => {
        const cnt = Number(s.Cnt || 0);
        return {
          statusId: s.StatusId,
          name: s.StatusName,
          count: cnt,
          pct: kycSubmitted > 0 ? Number(((cnt / kycSubmitted) * 100).toFixed(1)) : 0,
          color: buildDistColor(s.StatusName, i),
        };
      }),
      proofTypes: proofRows.map((p) => {
        const cnt = Number(p.Cnt || 0);
        return {
          identityTypeId: p.IdentityTypeId,
          name: p.ProofType,
          count: cnt,
          pct: kycSubmitted > 0 ? `${((cnt / kycSubmitted) * 100).toFixed(1)}%` : '0.0%',
        };
      }),
      trendSeries: trendRows.map((r) => ({ label: r.Label, submissions: Number(r.Submissions || 0) })),
      kycDetails: detailRows.map((k) => ({
        id: k.KYCId,
        applicationId: k.ApplicationId || '-',
        userId: k.UserID,
        userName: k.UserName,
        email: k.EmailAddress,
        proofType: k.ProofType,
        submissionDate: formatDateTime(k.SubmittedDate),
        verificationDate: k.ModifiedDate ? formatDateTime(k.ModifiedDate) : '—',
        kycStatus: k.KycStatus,
        complianceStatus: k.ComplianceStatus,
        rejectionReason: k.RejectionReason || '-',
      })),
      filterOptions: {
        kycStatuses: kycStatusOpts.map((s) => ({ label: s.StatusName, value: String(s.StatusId) })),
        proofTypes: proofOpts.map((p) => ({ label: p.IdentityTypeName, value: String(p.IdentityTypeId) })),
        complianceStatuses: compOpts.map((c) => ({ label: c.ComplianceStatus, value: c.ComplianceStatus })),
      },
    });
  } catch (err) {
    logger.error(`KYC compliance report error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load KYC & compliance report.' });
  }
};

// Action 10: Rank & Achievement Reports
export const getRankAchievementReport = async (req, res) => {
  try {
    const { req: spReq } = buildRequest(10, req.query);
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const kpiRow = result.recordsets[0]?.[0] || {};
    const rankDistRows = result.recordsets[1] || [];
    const upgradeTrendRows = result.recordsets[2] || [];
    const achTrendRows = result.recordsets[3] || [];
    const rankedUserRows = result.recordsets[4] || [];
    const achEarnedRows = result.recordsets[5] || [];
    const rankOpts = result.recordsets[6] || [];
    const achOpts = result.recordsets[7] || [];
    const statusOpts = result.recordsets[8] || [];

    const totalUsers = Number(kpiRow.TotalUsers || 0);
    const rankedUsers = Number(kpiRow.RankedUsers || 0);
    const totalRankEntries = rankDistRows.reduce((s, r) => s + Number(r.UserCount || 0), 0);

    res.json({
      success: true,
      kpis: {
        totalUsers,
        rankedUsers,
        rankedUsersSharePct: totalUsers > 0 ? Number(((rankedUsers / totalUsers) * 100).toFixed(1)) : 0,
        achievementsEarned: Number(kpiRow.AchievementsEarned || 0),
        rankUpgrades: Number(kpiRow.RankUpgrades || 0),
        topRankName: kpiRow.TopRankName || '-',
        topRankUsers: Number(kpiRow.TopRankUsers || 0),
        topRankSharePct: rankedUsers > 0 ? Number(((Number(kpiRow.TopRankUsers || 0) / rankedUsers) * 100).toFixed(1)) : 0,
        avgAchievementPerUser: totalUsers > 0 ? Number((Number(kpiRow.AchievementsEarned || 0) / totalUsers).toFixed(2)) : 0,
        totalRanks: Number(kpiRow.TotalRanks || 0),
      },
      rankDistribution: rankDistRows.map((r, i) => {
        const cnt = Number(r.UserCount || 0);
        return {
          rankId: r.RankId,
          name: r.RankName,
          count: cnt,
          pct: totalRankEntries > 0 ? Number(((cnt / totalRankEntries) * 100).toFixed(1)) : 0,
          color: r.Color || DIST_PALETTE[i % DIST_PALETTE.length],
        };
      }),
      upgradeTrend: upgradeTrendRows.map((r) => ({ label: r.Label, upgrades: Number(r.Upgrades || 0) })),
      achievementTrend: achTrendRows.map((r) => ({ label: r.Label, earned: Number(r.Earned || 0) })),
      rankedUsers: rankedUserRows.map((u) => ({
        id: u.UserRankId,
        userId: u.UserID,
        userName: u.UserName,
        email: u.EmailAddress,
        currentRank: u.CurrentRank,
        achievedOn: formatDateOnly(u.AchievedDate),
        nextRank: u.NextRank || 'Max Rank',
        achievementsEarned: Number(u.AchievementsEarned || 0),
        status: u.StatusName,
      })),
      achievementsList: achEarnedRows.map((a) => ({
        id: a.UserAchievementId,
        userId: a.UserID,
        userName: a.UserName,
        email: a.EmailAddress,
        achievementTitle: a.AchievementTitle,
        reward: a.Reward || '-',
        points: Number(a.Points || 0),
        earnedDate: formatDateTime(a.EarnedDate),
        status: a.StatusName,
      })),
      filterOptions: {
        ranks: rankOpts.map((r) => ({ label: r.RankName, value: String(r.RankId) })),
        achievements: achOpts.map((a) => ({ label: a.Title, value: String(a.AchievementId) })),
        statuses: statusOpts.map((s) => ({ label: s.StatusName, value: s.StatusName })),
      },
    });
  } catch (err) {
    logger.error(`Rank achievement report error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load rank & achievement report.' });
  }
};

// Action 11: Product & Engagement Reports
export const getProductEngagementReport = async (req, res) => {
  try {
    const { req: spReq } = buildRequest(11, req.query);
    const result = await spReq.execute('dbo.EV_AdminManageReports');

    const kpiRow = result.recordsets[0]?.[0] || {};
    const prodRows = result.recordsets[1] || [];
    const contentRows = result.recordsets[2] || [];
    const userEngRows = result.recordsets[3] || [];
    const trendRows = result.recordsets[4] || [];
    const pkgOpts = result.recordsets[5] || [];

    const totalPurchases = Number(kpiRow.TotalPurchases || 0);
    const uniqueBuyers = Number(kpiRow.UniqueBuyers || 0);
    const contentViews = Number(kpiRow.ContentViews || 0);
    const audioPlays = Number(kpiRow.AudioPlays || 0);
    const totalEng = contentViews + audioPlays;

    res.json({
      success: true,
      kpis: {
        totalProducts: Number(kpiRow.TotalProducts || 0),
        totalPackages: Number(kpiRow.TotalPackages || 0),
        totalPurchases,
        uniqueBuyers,
        uniqueBuyersSharePct: totalPurchases > 0 ? Number(((uniqueBuyers / totalPurchases) * 100).toFixed(1)) : 0,
        contentViews,
        audioPlays,
        completedCount: Number(kpiRow.CompletedCount || 0),
      },
      packagePurchases: prodRows.map((p) => ({
        packageId: p.PackageId,
        name: p.PackageName,
        count: Number(p.PurchaseCount || 0),
      })),
      engagementByType: [
        {
          name: 'E-Book Views & Downloads',
          count: contentViews,
          pct: totalEng > 0 ? Number(((contentViews / totalEng) * 100).toFixed(1)) : 0,
          color: '#6D28D9',
        },
        {
          name: 'Audio Plays',
          count: audioPlays,
          pct: totalEng > 0 ? Number(((audioPlays / totalEng) * 100).toFixed(1)) : 0,
          color: '#FACC15',
        },
      ].filter((e) => e.count > 0),
      trendSeries: trendRows.map((r) => ({ label: r.Label, engagements: Number(r.Engagements || 0) })),
      productPerformance: prodRows.map((p) => {
        const eb = Number(p.TotalDownloads || 0) + Number(p.ProgressRows || 0);
        const au = Number(p.AudioActiveRows || 0);
        const tot = eb + au;
        return {
          id: p.PackageId,
          packageName: p.PackageName,
          contentCount: Number(p.CourseCount || 0) + Number(p.EBookCount || 0) + Number(p.AudioCount || 0),
          purchases: Number(p.PurchaseCount || 0),
          uniqueBuyers: Number(p.UniqueBuyers || 0),
          totalEngagements: tot,
          ebookViews: eb,
          audioPlays: au,
          completionRatePct: Number(p.ProgressRows || 0) > 0
            ? Number(((Number(p.CompletedRows || 0) / Number(p.ProgressRows || 1)) * 100).toFixed(1))
            : 0,
          revenue: Number(p.Revenue || 0),
        };
      }),
      contentConsumptionRows: contentRows.map((c) => {
        const views = Number(c.DownloadCount || 0) + Number(c.ViewsCount || 0);
        const comp = Number(c.CompletionsCount || 0);
        return {
          id: c.EBookId,
          title: c.Title,
          packageName: c.PackageName,
          viewsOrPlays: views,
          audioPlays: Number(c.AudioPlaysCount || 0),
          completions: comp,
          completionRatePct: views > 0 ? Number(((comp / views) * 100).toFixed(1)) : 0,
        };
      }),
      userEngagementRows: userEngRows.map((u, idx) => ({
        id: idx + 1,
        userId: u.UserID,
        userName: u.UserName,
        packageName: u.PackageName,
        sessions: Number(u.SessionsCount || 0),
        ebookViews: Number(u.EBookViews || 0),
        audioPlays: Number(u.AudioPlays || 0),
        completedCount: Number(u.CompletedCount || 0),
      })),
      filterOptions: {
        packages: pkgOpts.map((p) => ({ label: p.PackageName, value: String(p.PackageId) })),
      },
    });
  } catch (err) {
    logger.error(`Product engagement report error: ${err.message}`, { err });
    res.status(500).json({ success: false, message: 'Failed to load product & engagement report.' });
  }
};
