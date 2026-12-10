import pool, { sql } from '../../config/db.js';
import logger from '../../utils/logger.js';

const toNullableDate = (val) => {
    if (!val) return null;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? null : d;
};

const toNullableInt = (val) => {
    if (val === undefined || val === null || val === '' || val === 'all') return null;
    const parsed = parseInt(val, 10);
    return Number.isNaN(parsed) ? null : parsed;
};

const buildAvatarUrl = (picturePath, fullName = 'User') => {
    if (!picturePath || !String(picturePath).trim()) {
        return null;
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

const splitDateTime = (dateVal) => {
    if (!dateVal) return { date: '-', time: '-', full: '-' };
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return { date: '-', time: '-', full: '-' };
    const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    return { date, time, full: `${date}, ${time}` };
};

const formatAmountPlain = (val) => Math.round(Number(val || 0)).toLocaleString('en-IN');

const EXCEPTION_STATUS_TO_ID = {
    'under investigation': 1,
    investigating: 1,
    pending: 1,
    open: 2,
    registered: 2,
    resolved: 3,
    active: 3,
    dismissed: 4,
    cancelled: 4,
};

const handleSpError = (res, err, fallbackMessage) => {
    logger.error(`${fallbackMessage}:`, err);
    if (/Could not find stored procedure.*EV_AdminManageNetwork/i.test(err?.message || '')) {
        return res.status(503).json({
            success: false,
            message: 'Stored procedure dbo.EV_AdminManageNetwork is not created in SQL Server yet. Please execute backend/database/network_management_sp.sql in SSMS.',
        });
    }
    return res.status(500).json({ success: false, message: fallbackMessage });
};

const mapTreeNode = (r) => {
    const dt = splitDateTime(r.CreatedDate);
    return {
        id: r.UserID,
        uuid: r.UUID,
        userId: r.UserID,
        name: r.FullName || r.UserID,
        email: r.EmailAddress || '-',
        mobile: r.MobileNumber || '-',
        avatar: buildAvatarUrl(r.ProfilePicturePath, r.FullName),
        status: r.AccountStatus || 'Active',
        kycStatus: r.KycStatus || 'Not Submitted',
        emailVerified: Boolean(r.IsEmailVerified),
        joinDate: dt.date,
        joinDateTime: dt.full,
        packageName: r.PackageName || 'No Package',
        packageStatus: r.PackageStatus || 'No Package',
        packagePrice: Number(r.PackagePrice || 0),
        parentUserId: r.ParentUserId || null,
        sponsorId: r.ParentUserId || null,
        sponsorName: r.SponsorName || 'No Sponsor',
        depth: Number(r.Depth ?? 0),
        directCount: Number(r.DirectCount || 0),
        indirectCount: Number(r.IndirectCount || 0),
        totalEarned: formatAmountPlain(r.TotalCommissionEarned),
    };
};

// GET /admin/network/overview (ActionType = 1)
export const getReferralOverview = async (req, res) => {
    try {
        await pool.connect();
        const { startDate, endDate } = req.query;

        const request = pool.request();
        request.input('ActionType', sql.Int, 1);
        request.input('StartDate', sql.DateTime, toNullableDate(startDate));
        request.input('EndDate', sql.DateTime, toNullableDate(endDate));

        const result = await request.execute('dbo.EV_AdminManageNetwork');
        const kpi = result.recordsets?.[0]?.[0] || {};
        const trendRows = (result.recordsets?.[1] || []).map((t) => ({
            regDate: t.RegDate,
            label: t.DateLabel,
            totalReferrals: Number(t.TotalReferrals || 0),
            registeredUsers: Number(t.RegisteredUsers || 0),
            level1Count: Number(t.Level1Count || 0),
            level2Count: Number(t.Level2Count || 0),
        }));
        const levelRows = (result.recordsets?.[2] || []).map((l) => ({
            levelNumber: l.LevelNumber,
            level: l.LevelLabel,
            totalUsers: Number(l.TotalUsers || 0),
            totalReferrals: Number(l.TotalReferrals || 0),
            directReferrals: Number(l.DirectReferrals || 0),
            indirectReferrals: Number(l.IndirectReferrals || 0),
            activeUsers: Number(l.ActiveUsers || 0),
            inactiveUsers: Number(l.InactiveUsers || 0),
            pendingKycUsers: Number(l.PendingKycUsers || 0),
        }));

        const totalUsers = Number(kpi.TotalUsers || 0);
        const totalReferrals = Number(kpi.TotalReferrals || 0);
        const directReferrals = Number(kpi.DirectReferrals || 0);
        const indirectReferrals = Number(kpi.IndirectReferrals || 0);

        res.json({
            success: true,
            overview: {
                kpis: {
                    totalUsers,
                    totalReferrals,
                    directReferrals,
                    indirectReferrals,
                    activeUsers: Number(kpi.ActiveUsers || 0),
                    inactiveUsers: Number(kpi.InactiveUsers || 0),
                    pendingKycUsers: Number(kpi.PendingKycUsers || 0),
                    kycVerifiedUsers: Number(kpi.KycVerifiedUsers || 0),
                    kycRejectedUsers: Number(kpi.KycRejectedUsers || 0),
                    usersGrowthPct: Number(kpi.UsersGrowthPct || 0),
                    referralsGrowthPct: Number(kpi.ReferralsGrowthPct || 0),
                    directSharePct: Number(kpi.DirectSharePct || 0),
                    indirectSharePct: Number(kpi.IndirectSharePct || 0),
                },
                health: {
                    validSponsorUsers: Number(kpi.ValidSponsorUsers || 0),
                    withoutSponsorUsers: Number(kpi.WithoutSponsorUsers || 0),
                    duplicateIssues: Number(kpi.DuplicateIssues || 0),
                    suspiciousPatterns: Number(kpi.SuspiciousPatterns || 0),
                    invalidReferralData: Number(kpi.InvalidReferralData || 0),
                    totalUsers,
                },
                trend: trendRows,
                levels: levelRows,
            },
        });
    } catch (err) {
        return handleSpError(res, err, 'Failed to fetch referral overview');
    }
};

// GET /admin/network/tree (ActionType = 2)
export const getGenealogyTree = async (req, res) => {
    try {
        await pool.connect();
        const identifier = req.query.memberId || req.query.memberIdentifier || req.query.search || null;

        const request = pool.request();
        request.input('ActionType', sql.Int, 2);
        request.input('MemberIdentifier', sql.NVarChar(150), identifier ? String(identifier).trim() : null);

        const result = await request.execute('dbo.EV_AdminManageNetwork');
        const globalStatsRow = result.recordsets?.[0]?.[0] || {};
        const uplineRows = (result.recordsets?.[1] || []).map((u) => ({
            stepUp: Number(u.StepUp || 1),
            id: u.UserID,
            uuid: u.UUID,
            name: u.FullName || u.UserID,
            email: u.EmailAddress || '-',
            mobile: u.MobileNumber || '-',
            avatar: buildAvatarUrl(u.ProfilePicturePath, u.FullName),
            status: u.AccountStatus || 'Active',
            kycStatus: u.KycStatus || 'Not Submitted',
            joinDate: splitDateTime(u.CreatedDate).date,
            packageName: u.PackageName || 'No Package',
            directCount: Number(u.DirectCount || 0),
        }));
        const rawNodes = (result.recordsets?.[2] || []).map(mapTreeNode);
        const directory = (result.recordsets?.[3] || []).map((d) => ({
            userId: d.UserID,
            uuid: d.UUID,
            name: d.FullName || d.UserID,
            email: d.EmailAddress || '-',
            status: d.AccountStatus || 'Active',
            directCount: Number(d.DirectCount || 0),
        }));

        // Build nested recursive tree anchored at Depth = 0
        const nodeMap = {};
        let rootNode = null;
        for (const n of rawNodes) {
            nodeMap[n.userId] = { ...n, children: [] };
        }
        for (const n of rawNodes) {
            const node = nodeMap[n.userId];
            if (n.depth === 0 || !n.parentUserId || !nodeMap[n.parentUserId]) {
                if (!rootNode && n.depth === 0) rootNode = node;
            } else {
                nodeMap[n.parentUserId].children.push(node);
            }
        }
        if (!rootNode && rawNodes.length > 0) {
            rootNode = nodeMap[rawNodes[0].userId];
        }

        res.json({
            success: true,
            tree: {
                stats: {
                    totalUsers: Number(globalStatsRow.TotalUsers || 0),
                    totalReferrals: Number(globalStatsRow.TotalReferrals || 0),
                    directReferrals: Number(globalStatsRow.DirectReferrals || 0),
                    indirectReferrals: Number(globalStatsRow.IndirectReferrals || 0),
                    resolvedRootUserId: globalStatsRow.ResolvedRootUserId || rootNode?.userId || null,
                },
                uplineChain: uplineRows,
                rootNode,
                flatNodes: rawNodes,
                directory,
            },
        });
    } catch (err) {
        return handleSpError(res, err, 'Failed to fetch genealogy tree');
    }
};

// GET /admin/network/details (ActionType = 3)
export const getMemberReferralDetails = async (req, res) => {
    try {
        await pool.connect();
        const identifier = req.query.memberId || req.query.memberIdentifier || null;

        const request = pool.request();
        request.input('ActionType', sql.Int, 3);
        request.input('MemberIdentifier', sql.NVarChar(150), identifier ? String(identifier).trim() : null);

        const result = await request.execute('dbo.EV_AdminManageNetwork');
        const profileRow = result.recordsets?.[0]?.[0];

        if (!profileRow) {
            return res.status(404).json({ success: false, message: 'Member not found' });
        }

        const joinDt = splitDateTime(profileRow.JoinDate);
        const locationParts = [profileRow.CityName, profileRow.StateName, profileRow.CountryName].filter(Boolean);

        const directReferrals = (result.recordsets?.[1] || []).map((d) => {
            const dt = splitDateTime(d.JoinDate);
            return {
                id: d.UserID,
                uuid: d.UUID,
                userId: d.UserID,
                name: d.FullName || d.UserID,
                email: d.EmailAddress || '-',
                mobile: d.MobileNumber || '-',
                avatar: buildAvatarUrl(d.ProfilePicturePath, d.FullName),
                joinDate: dt.date,
                joinTime: dt.time,
                status: d.AccountStatus || 'Active',
                kycStatus: d.KycStatus || 'Not Submitted',
                packageName: d.PackageName || 'No Package',
                packageStatus: d.PackageStatus || 'No Package',
                level: Number(d.ReferralLevel || 1),
                referralCode: d.ReferralCode || '-',
                referralStatus: d.ReferralStatus || 'Registered',
                childDirectCount: Number(d.ChildDirectReferrals || 0),
                commissionGenerated: formatAmountPlain(d.CommissionGenerated),
                commissionNumeric: Number(d.CommissionGenerated || 0),
            };
        });

        const indirectReferrals = (result.recordsets?.[2] || []).map((g) => {
            const dt = splitDateTime(g.JoinDate);
            return {
                id: g.UserID,
                uuid: g.UUID,
                userId: g.UserID,
                name: g.FullName || g.UserID,
                email: g.EmailAddress || '-',
                mobile: g.MobileNumber || '-',
                avatar: buildAvatarUrl(g.ProfilePicturePath, g.FullName),
                parentSponsorId: g.ParentSponsorUserId || '-',
                parentSponsorName: g.ParentSponsorName || 'Sponsor',
                joinDate: dt.date,
                joinTime: dt.time,
                status: g.AccountStatus || 'Active',
                kycStatus: g.KycStatus || 'Not Submitted',
                packageName: g.PackageName || 'No Package',
                packageStatus: g.PackageStatus || 'No Package',
                level: 2,
                commissionGenerated: formatAmountPlain(g.CommissionGenerated),
                commissionNumeric: Number(g.CommissionGenerated || 0),
            };
        });

        const activities = (result.recordsets?.[3] || []).map((a) => {
            const dt = splitDateTime(a.EventDate);
            return {
                title: a.Title,
                description: a.DescriptionText,
                date: dt.date,
                time: dt.time,
                dotColor: a.DotColor || 'bg-indigo-500',
            };
        });

        const commissions = (result.recordsets?.[4] || []).map((c) => {
            const dt = splitDateTime(c.CreatedDate);
            return {
                id: `COM-${c.LedgerId}`,
                ledgerId: c.LedgerId,
                date: dt.date,
                time: dt.time,
                type: c.PackageName || `Level ${c.LevelNumber || 1} Commission`,
                fromUserId: c.FromUserId || '-',
                fromUserName: c.FromUserName || 'User',
                level: `Level ${c.LevelNumber || 1}`,
                amount: formatAmountPlain(c.CommissionAmount),
                amountNumeric: Number(c.CommissionAmount || 0),
                status: c.CommissionStatus || 'Pending',
                orderNumber: c.OrderNumber || '-',
            };
        });

        const auditLogs = (result.recordsets?.[5] || []).map((au) => {
            const dt = splitDateTime(au.EventDate);
            return {
                id: au.AuditId,
                date: dt.date,
                time: dt.time,
                changedBy: au.ChangedBy || 'System',
                actionType: au.ActionType || 'Referral Update',
                details: au.Details || '-',
                status: au.EventStatus || 'Active',
            };
        });

        const directory = (result.recordsets?.[6] || []).map((d) => ({
            userId: d.UserID,
            uuid: d.UUID,
            name: d.FullName || d.UserID,
            email: d.EmailAddress || '-',
        }));

        res.json({
            success: true,
            details: {
                member: {
                    uuid: profileRow.UUID,
                    id: profileRow.UserID,
                    userId: profileRow.UserID,
                    name: profileRow.FullName || profileRow.UserID,
                    email: profileRow.EmailAddress || '-',
                    mobile: profileRow.MobileNumber || '-',
                    avatar: buildAvatarUrl(profileRow.ProfilePicturePath, profileRow.FullName),
                    referralCode: profileRow.ReferralCode || profileRow.UserID,
                    joinDate: joinDt.date,
                    joinDateTime: joinDt.full,
                    status: profileRow.AccountStatus || 'Active',
                    kycStatus: profileRow.KycStatus || 'Not Submitted',
                    emailVerified: Boolean(profileRow.IsEmailVerified),
                    location: locationParts.join(', ') || 'India',
                    packageName: profileRow.PackageName || 'No Package',
                    packageStatus: profileRow.PackageStatus || 'No Package',
                    packagePrice: Number(profileRow.PackagePrice || 0),
                    sponsorId: profileRow.SponsorUserId || null,
                    sponsorName: profileRow.SponsorName || 'No Sponsor Linked',
                    sponsorEmail: profileRow.SponsorEmail || '-',
                    sponsorMobile: profileRow.SponsorMobile || '-',
                    sponsorJoinDate: profileRow.SponsorJoinDate ? splitDateTime(profileRow.SponsorJoinDate).full : '-',
                    sponsorPackageName: profileRow.SponsorPackageName || 'No Package',
                    sponsorAccountStatus: profileRow.SponsorAccountStatus || 'Unlinked',
                    sponsorAvatar: buildAvatarUrl(profileRow.SponsorAvatar, profileRow.SponsorName),
                    walletBalance: formatAmountPlain(profileRow.WalletBalance),
                    totalEarned: formatAmountPlain(profileRow.TotalCommissionEarned),
                    totalEarnedNumeric: Number(profileRow.TotalCommissionEarned || 0),
                    directCount: Number(profileRow.DirectCount || 0),
                    indirectCount: Number(profileRow.IndirectCount || 0),
                    completedOrdersCount: Number(profileRow.CompletedOrdersCount || 0),
                },
                directReferrals,
                indirectReferrals,
                activities,
                commissions,
                auditLogs,
                directory,
            },
        });
    } catch (err) {
        return handleSpError(res, err, 'Failed to fetch member referral details');
    }
};

// GET /admin/network/analytics (ActionType = 4)
export const getReferralAnalytics = async (req, res) => {
    try {
        await pool.connect();
        const { startDate, endDate, sponsor, level, status, search } = req.query;

        const request = pool.request();
        request.input('ActionType', sql.Int, 4);
        request.input('StartDate', sql.DateTime, toNullableDate(startDate));
        request.input('EndDate', sql.DateTime, toNullableDate(endDate));
        request.input('SponsorIdentifier', sql.NVarChar(150), sponsor || null);
        request.input('LevelFilter', sql.Int, toNullableInt(level));
        request.input('StatusFilter', sql.VarChar(50), status || null);
        request.input('SearchQuery', sql.NVarChar(150), search?.trim() || null);

        const result = await request.execute('dbo.EV_AdminManageNetwork');
        const kpi = result.recordsets?.[0]?.[0] || {};
        const trendRows = (result.recordsets?.[1] || []).map((t) => ({
            trendDate: t.TrendDate,
            label: t.DateLabel,
            level1Count: Number(t.Level1Count || 0),
            level2Count: Number(t.Level2Count || 0),
            usersCount: Number(t.UsersCount || 0),
        }));
        const topSponsors = (result.recordsets?.[2] || []).map((s) => ({
            id: s.UserID,
            userId: s.UserID,
            uuid: s.UUID,
            name: s.FullName || s.UserID,
            email: s.EmailAddress || '-',
            avatar: buildAvatarUrl(s.ProfilePicturePath, s.FullName),
            period: splitDateTime(s.PeriodDate).date,
            status: s.AccountStatus || 'Active',
            direct: Number(s.DirectCount || 0),
            level2: Number(s.IndirectCount || 0),
            activated: Number(s.ActivatedCount || 0),
            rate: `${Number(s.ActivationRatePct || 0)}%`,
            rateNumeric: Number(s.ActivationRatePct || 0),
        }));
        const exceptionSummary = (result.recordsets?.[3] || []).map((e) => ({
            issueType: e.IssueType,
            count: Number(e.IssueCount || 0),
            severity: e.Severity || 'Medium',
            description: e.DescriptionText || '',
        }));

        res.json({
            success: true,
            analytics: {
                kpis: {
                    totalUsers: Number(kpi.TotalUsers || 0),
                    totalReferrals: Number(kpi.TotalReferrals || 0),
                    directReferrals: Number(kpi.DirectReferrals || 0),
                    indirectReferrals: Number(kpi.IndirectReferrals || 0),
                    activeSponsors: Number(kpi.ActiveSponsors || 0),
                    activeUsers: Number(kpi.ActiveUsers || 0),
                    kycVerifiedUsers: Number(kpi.KycVerifiedUsers || 0),
                    packageHolders: Number(kpi.PackageHolders || 0),
                    totalCommissionAmount: formatAmountPlain(kpi.TotalCommissionAmount),
                    totalReferralRevenue: formatAmountPlain(kpi.TotalReferralRevenue),
                    avgReferralsPerSponsor: Number(kpi.AvgReferralsPerSponsor || 0),
                    activationRatePct: Number(kpi.ActivationRatePct || 0),
                    funnel: {
                        registered: Number(kpi.FunnelRegistered || 0),
                        ordered: Number(kpi.FunnelOrdered || 0),
                        activated: Number(kpi.FunnelActivated || 0),
                    },
                },
                trend: trendRows,
                topSponsors,
                exceptionSummary,
            },
        });
    } catch (err) {
        return handleSpError(res, err, 'Failed to fetch referral analytics');
    }
};

// GET /admin/network/exceptions (ActionType = 5, TabMode = 1)
export const getReferralExceptions = async (req, res) => {
    try {
        await pool.connect();
        const { startDate, endDate, issueType, severity, status, assignedAdmin, search } = req.query;

        const request = pool.request();
        request.input('ActionType', sql.Int, 5);
        request.input('TabMode', sql.Int, 1);
        request.input('StartDate', sql.DateTime, toNullableDate(startDate));
        request.input('EndDate', sql.DateTime, toNullableDate(endDate));
        request.input('IssueTypeFilter', sql.VarChar(100), issueType || null);
        request.input('SeverityFilter', sql.VarChar(30), severity || null);
        request.input('StatusFilter', sql.VarChar(50), status || null);
        request.input('SourceFilter', sql.VarChar(50), assignedAdmin || null);
        request.input('SearchQuery', sql.NVarChar(150), search?.trim() || null);

        const result = await request.execute('dbo.EV_AdminManageNetwork');
        const stats = result.recordsets?.[0]?.[0] || {};
        const rows = (result.recordsets?.[1] || []).map((r) => {
            const dt = splitDateTime(r.DetectedAt);
            return {
                id: r.ExceptionId,
                referralId: r.ReferralId || null,
                memberUuid: r.MemberUUID || null,
                userId: r.MemberUserId || '-',
                memberName: r.MemberName || r.MemberUserId || 'User',
                memberEmail: r.MemberEmail || '-',
                memberStatus: r.MemberAccountStatus || 'Active',
                avatar: buildAvatarUrl(r.MemberAvatar, r.MemberName),
                sponsorId: r.SponsorUserId || 'No Sponsor',
                sponsorName: r.SponsorName || 'No Sponsor Linked',
                sponsorStatus: r.SponsorAccountStatus || 'Unlinked',
                sponsorAvatar: buildAvatarUrl(r.SponsorAvatar, r.SponsorName),
                issueType: r.IssueType || 'Integrity Check',
                level: r.LevelTag || 'Level 1',
                severity: r.Severity || 'Medium',
                status: r.ExceptionStatus || 'Open',
                dbStatusId: r.DbStatusId || 2,
                detectedDate: dt.date,
                detectedTime: dt.time,
                detectedAtRaw: r.DetectedAt,
                assignedAdmin: r.AssignedAdmin || 'Unassigned',
                rootCause: r.RootCauseSummary || '',
                recommendedAction: r.RecommendedAction || '',
                memberOrderCount: Number(r.MemberOrderCount || 0),
                memberCompletedOrderValue: formatAmountPlain(r.MemberCompletedOrderValue),
                memberCommissionCount: Number(r.MemberCommissionCount || 0),
                memberCommissionTotal: formatAmountPlain(r.MemberCommissionTotal),
            };
        });

        res.json({
            success: true,
            exceptions: {
                stats: {
                    openCount: Number(stats.OpenCount || 0),
                    highPriorityCount: Number(stats.HighPriorityCount || 0),
                    underInvestigationCount: Number(stats.UnderInvestigationCount || 0),
                    resolvedCount: Number(stats.ResolvedCount || 0),
                    dismissedCount: Number(stats.DismissedCount || 0),
                    totalExceptions: Number(stats.TotalExceptions || 0),
                },
                rows,
            },
        });
    } catch (err) {
        return handleSpError(res, err, 'Failed to fetch referral exceptions');
    }
};

// GET /admin/network/audit-history (ActionType = 5, TabMode = 2)
export const getReferralAuditHistory = async (req, res) => {
    try {
        await pool.connect();
        const { startDate, endDate, eventType, source, status, memberQuery, sponsorQuery, search } = req.query;

        const request = pool.request();
        request.input('ActionType', sql.Int, 5);
        request.input('TabMode', sql.Int, 2);
        request.input('StartDate', sql.DateTime, toNullableDate(startDate));
        request.input('EndDate', sql.DateTime, toNullableDate(endDate));
        request.input('EventTypeFilter', sql.VarChar(100), eventType || null);
        request.input('SourceFilter', sql.VarChar(50), source || null);
        request.input('StatusFilter', sql.VarChar(50), status || null);
        request.input('MemberIdentifier', sql.NVarChar(150), memberQuery?.trim() || null);
        request.input('SponsorIdentifier', sql.NVarChar(150), sponsorQuery?.trim() || null);
        request.input('SearchQuery', sql.NVarChar(150), search?.trim() || null);

        const result = await request.execute('dbo.EV_AdminManageNetwork');
        const stats = result.recordsets?.[0]?.[0] || {};
        const events = (result.recordsets?.[1] || []).map((r) => {
            const dt = splitDateTime(r.EventDate);
            return {
                id: r.AuditId,
                eventType: r.EventType || 'Referral Event',
                actor: r.ActorName || 'System',
                actorRole: r.ActorRole || 'System',
                memberId: r.MemberUserId || '-',
                memberName: r.MemberName || r.MemberUserId || 'User',
                memberStatus: r.MemberAccountStatus || 'Active',
                memberAvatar: buildAvatarUrl(r.MemberAvatar, r.MemberName),
                sponsorId: r.SponsorUserId || '-',
                sponsorName: r.SponsorName || '-',
                level: r.AffectedLevel || 'Level 1',
                oldValue: r.OldValue || '-',
                newValue: r.NewValue || '-',
                reason: r.Reason || '',
                status: r.EventStatus || 'Completed',
                date: dt.date,
                time: dt.time,
                eventDateRaw: r.EventDate,
            };
        });

        res.json({
            success: true,
            auditHistory: {
                stats: {
                    totalEvents: Number(stats.TotalEvents || 0),
                    sponsorChangesCount: Number(stats.SponsorChangesCount || 0),
                    exceptionRelatedCount: Number(stats.ExceptionRelatedCount || 0),
                    adminActionsCount: Number(stats.AdminActionsCount || 0),
                },
                events,
            },
        });
    } catch (err) {
        return handleSpError(res, err, 'Failed to fetch referral audit history');
    }
};

// PATCH /admin/network/exceptions/resolve (ActionType = 6)
export const resolveReferralException = async (req, res) => {
    try {
        await pool.connect();
        const {
            referralId,
            memberIdentifier,
            sponsorIdentifier,
            targetStatusId,
            status,
            remarks,
        } = req.body || {};

        let resolvedStatusId = toNullableInt(targetStatusId);
        if (!resolvedStatusId && status) {
            resolvedStatusId = EXCEPTION_STATUS_TO_ID[String(status).trim().toLowerCase()] || null;
        }

        if (!sponsorIdentifier && (!referralId || !resolvedStatusId)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a sponsor to assign or a valid referral exception status.',
            });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 6);
        request.input('ReferralId', sql.Int, toNullableInt(referralId));
        request.input('MemberIdentifier', sql.NVarChar(150), memberIdentifier ? String(memberIdentifier).trim() : null);
        request.input('SponsorIdentifier', sql.NVarChar(150), sponsorIdentifier ? String(sponsorIdentifier).trim() : null);
        request.input('TargetStatusId', sql.Int, resolvedStatusId);
        request.input('Remarks', sql.NVarChar(255), remarks ? String(remarks).trim() : null);
        request.input('AdminUUID', sql.VarChar(36), req.user?.uuid || null);

        const result = await request.execute('dbo.EV_AdminManageNetwork');
        const outcome = result.recordsets?.[0]?.[0] || {};
        if (!outcome.Success) {
            return res.status(400).json({
                success: false,
                message: outcome.Message || 'Failed to update referral exception.',
            });
        }

        return res.json({
            success: true,
            message: outcome.Message || 'Referral exception updated successfully.',
            affectedCount: Number(outcome.AffectedCount || 0),
        });
    } catch (err) {
        return handleSpError(res, err, 'Failed to resolve referral exception');
    }
};
