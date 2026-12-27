import pool, { sql } from '../../config/db.js';
import logger from '../../utils/logger.js';

const BADGE_THEME_COLORS = {
  Bronze: '#CD7F32',
  Silver: '#C0C0C0',
  Gold: '#FFD700',
  Platinum: '#8B5CF6',
  Diamond: '#B9F2FF',
};

const DIST_COLORS = ['#7C3AED', '#2563EB', '#84CC16', '#FACC15', '#F97316', '#EC4899'];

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

const formatRelativeTime = (val) => {
  if (!val) return 'Recently';
  const d = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(d.getTime())) return 'Recently';
  const diffMs = Math.max(0, Date.now() - d.getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return mins <= 1 ? 'Just now' : `${mins} mins ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

const parseNumericId = (raw, prefixRegex) => {
  if (raw === undefined || raw === null || raw === '') return null;
  const cleaned = String(raw).replace(prefixRegex, '').trim();
  const parsed = parseInt(cleaned, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

const toNullableInt = (val) => {
  if (val === undefined || val === null || val === '' || val === 'all') return null;
  const parsed = parseInt(val, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

const inferBadgeTheme = (rankName = '', color = '') => {
  const n = String(rankName).toLowerCase();
  if (n.includes('bronze')) return 'Bronze';
  if (n.includes('silver')) return 'Silver';
  if (n.includes('gold')) return 'Gold';
  if (n.includes('platinum')) return 'Platinum';
  if (n.includes('diamond')) return 'Diamond';
  const c = String(color).toUpperCase();
  const matched = Object.entries(BADGE_THEME_COLORS).find(([, hex]) => hex.toUpperCase() === c);
  return matched ? matched[0] : 'Gold';
};

const isCustomImageUrl = (iconPath = '') => {
  const s = String(iconPath || '').trim();
  return s.startsWith('data:image') || s.startsWith('http://') || s.startsWith('https://');
};

const mapIconNameToUiType = (iconName = '', title = '') => {
  const raw = String(iconName || '').toLowerCase();
  const t = String(title || '').toLowerCase();
  if (t.includes('diamond')) return 'diamond';
  if (t.includes('platinum')) return 'platinum';
  if (t.includes('gold')) return 'gold';
  if (t.includes('silver')) return 'silver';
  if (raw.includes('user')) return 'users';
  if (raw.includes('target')) return 'chart';
  if (raw.includes('dollar')) return 'layers';
  if (raw.includes('arrow')) return 'medal';
  if (raw.includes('trophy')) return 'trophy';
  return 'star';
};

const mapUiIconTypeToDb = (iconType = '') => {
  const s = String(iconType || '').toLowerCase();
  if (s === 'users') return { iconName: 'Users', iconBg: 'bg-blue-50' };
  if (s === 'chart') return { iconName: 'Target', iconBg: 'bg-emerald-50' };
  if (s === 'layers') return { iconName: 'DollarSign', iconBg: 'bg-purple-50' };
  if (s === 'medal' || s === 'silver' || s === 'gold' || s === 'platinum') {
    return { iconName: 'ArrowUpCircle', iconBg: 'bg-indigo-50' };
  }
  if (s === 'diamond' || s === 'trophy') return { iconName: 'Trophy', iconBg: 'bg-yellow-50' };
  if (s === 'streak') return { iconName: 'Target', iconBg: 'bg-orange-50' };
  return { iconName: 'Star', iconBg: 'bg-yellow-50' };
};

const mapUiCriteriaToMetricType = (criteriaType = '', criteriaText = '') => {
  const raw = String(criteriaType || criteriaText || '').trim();
  const upper = raw.toUpperCase();
  if (
    [
      'PACKAGE_PURCHASE',
      'DIRECT_REFERRALS',
      'TEAM_MEMBERS',
      'LEVEL2_MEMBERS',
      'TOTAL_COMMISSION',
      'RANK_REACHED',
    ].includes(upper)
  ) {
    return upper;
  }
  const lower = raw.toLowerCase();
  if (lower.includes('package') || lower.includes('purchase') || lower.includes('sale')) {
    return 'PACKAGE_PURCHASE';
  }
  if (lower.includes('level 2') || lower.includes('level2') || lower.includes('l2')) {
    return 'LEVEL2_MEMBERS';
  }
  if (lower.includes('direct')) return 'DIRECT_REFERRALS';
  if (lower.includes('team') || lower.includes('member')) return 'TEAM_MEMBERS';
  if (lower.includes('commission') || lower.includes('earning') || lower.includes('business')) {
    return 'TOTAL_COMMISSION';
  }
  if (lower.includes('rank')) return 'RANK_REACHED';
  return 'DIRECT_REFERRALS';
};

const mapMetricToUiType = (metricType = '') => {
  switch (String(metricType || '').toUpperCase()) {
    case 'PACKAGE_PURCHASE':
      return { type: 'Purchase', criteriaIcon: 'cart', metricLabel: 'Direct Package Sales' };
    case 'DIRECT_REFERRALS':
      return { type: 'Referral', criteriaIcon: 'users', metricLabel: 'Direct Referrals' };
    case 'TEAM_MEMBERS':
      return { type: 'Network', criteriaIcon: 'tree', metricLabel: 'Total Team' };
    case 'LEVEL2_MEMBERS':
      return { type: 'Network', criteriaIcon: 'tree', metricLabel: 'Level 2 Members' };
    case 'TOTAL_COMMISSION':
      return { type: 'Business', criteriaIcon: 'layers', metricLabel: 'Total Commission' };
    case 'RANK_REACHED':
      return { type: 'Rank', criteriaIcon: 'crown', metricLabel: 'Rank Level' };
    default:
      return { type: 'Milestone', criteriaIcon: 'trophy', metricLabel: metricType || 'Milestone' };
  }
};

const mapRankRuleRow = (r) => {
  const rewards = String(r.RankBenefits || '')
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  let rewardType = 'Bonus (Fixed Amount)';
  let rewardValue = 0;

  const pctLine = rewards.find((item) => /\d+(\.\d+)?\s*%/.test(item));
  const moneyLine = rewards.find((item) => /₹\s*[\d,]+/.test(item));
  const tripLine = rewards.find((item) => /trip/i.test(item));

  if (moneyLine) {
    rewardType = tripLine ? 'Trip Voucher' : 'Bonus (Fixed Amount)';
    const numMatch = moneyLine.replace(/,/g, '').match(/\d+(\.\d+)?/);
    rewardValue = numMatch ? Number(numMatch[0]) : 0;
  } else if (pctLine) {
    rewardType = 'Commission Boost (%)';
    const numMatch = pctLine.match(/\d+(\.\d+)?/);
    rewardValue = numMatch ? Number(numMatch[0]) : 0;
  }

  return {
    id: `RR-${String(r.RankId).padStart(3, '0')}`,
    rankId: r.RankId,
    rankName: r.RankName,
    rankOrder: r.RankId,
    badgeTheme: inferBadgeTheme(r.RankName, r.Color),
    iconImageUrl: isCustomImageUrl(r.IconPath) ? r.IconPath : '',
    directReferralsOp: '>=',
    directReferrals: Number(r.RequiredLevel1Members || 0),
    qualifiedMembers: Number(r.RequiredQualifiedMembers || 0),
    teamBusinessOp: '>=',
    teamBusiness: Number(r.MinimumBusiness || 0),
    rewardType,
    rewardValue,
    rewards,
    autoAssignment: true,
    status: r.IsActive ? 'Active' : 'Inactive',
    lastUpdated: formatSqlDateTime(r.CreatedDate),
  };
};

// GET /admin/ranks/overview (ActionType 1)
export const getRanksOverview = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const request = pool.request();
    request.input('ActionType', sql.Int, 1);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const kpiRow = result.recordsets[0]?.[0] || {};
    const distRows = result.recordsets[1] || [];
    const transRows = result.recordsets[2] || [];
    const recentAchRows = result.recordsets[3] || [];
    const progressionRows = result.recordsets[4] || [];

    const totalDistMembers = distRows.reduce((sum, r) => sum + Number(r.MemberCount || 0), 0);

    res.status(200).json({
      success: true,
      kpis: {
        totalMembers: Number(kpiRow.TotalMembers || 0),
        rankedMembers: Number(kpiRow.RankedMembers || 0),
        totalAchievements: Number(kpiRow.TotalAchievements || 0),
        thisMonthProgression: Number(kpiRow.ThisMonthProgression || 0),
      },
      rankDistribution: {
        totalMembers: totalDistMembers,
        items: distRows.map((r, idx) => {
          const count = Number(r.MemberCount || 0);
          return {
            rankId: r.RankId,
            name: r.RankName,
            count,
            pct: totalDistMembers > 0 ? Number(((count / totalDistMembers) * 100).toFixed(1)) : 0,
            color: r.Color || DIST_COLORS[idx % DIST_COLORS.length],
          };
        }),
      },
      rankProgressOverview: {
        membersNearNextRank: transRows.reduce((sum, r) => sum + Number(r.NearMembers || 0), 0),
        transitions: transRows.map((t) => ({
          id: `${t.FromRankName.toLowerCase()}-${t.ToRankName.toLowerCase()}`,
          fromRank: t.FromRankName,
          toRank: t.ToRankName,
          label: `${t.FromRankName} → ${t.ToRankName}`,
          progress: Math.round(Number(t.AvgProgress || 0)),
          nearMembers: Number(t.NearMembers || 0),
          requirement: `${Number(t.RequiredLevel1Members || 0)} Direct Referrals & ₹${Number(
            t.MinimumBusiness || 0
          ).toLocaleString('en-IN')} Business`,
        })),
      },
      recentAchievements: recentAchRows.map((a, idx) => ({
        id: `ACH-${String(a.AchievementId).padStart(3, '0')}-${idx}`,
        achievementId: a.AchievementId,
        title: a.Title,
        memberName: a.FullName || 'Member',
        memberId: a.UserID || '-',
        timeAgo: formatRelativeTime(a.UnlockedAt),
        iconType: mapIconNameToUiType(a.IconName, a.Title),
        category: a.CategoryName || 'General',
        points: Number(a.Points || 0),
      })),
      recentProgression: progressionRows.map((p, idx) => ({
        id: idx + 1,
        uuid: p.UUID,
        memberId: p.UserID || '-',
        memberName: p.FullName || 'Member',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(
          p.FullName || 'Member'
        )}&background=eef2ff&color=4f46e5`,
        currentRank: p.CurrentRankName || 'Unranked',
        nextRank: p.NextRankName || 'Bronze',
        progress: Number(p.ProgressPct || 0),
        directReferrals: `${Number(p.CurrentLevel1Members || 0)} / ${Number(
          p.RequiredLevel1Members || 0
        )}`,
        teamVolume: `₹${Number(p.CurrentBusiness || 0).toLocaleString('en-IN')} / ₹${Number(
          p.RequiredBusiness || 0
        ).toLocaleString('en-IN')}`,
        activeCourses: Number(p.ActiveCourses || 0),
        lastUpdated: formatRelativeTime(p.LastUpdated),
      })),
    });
  } catch (error) {
    logger.error(`Error fetching admin ranks overview: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to fetch ranks overview' });
  }
};

// GET /admin/ranks (ActionType 2)
export const getRanksList = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const statusRaw = String(req.query.status || 'all').trim().toLowerCase();
    const statusCode = statusRaw === 'active' ? 1 : statusRaw === 'inactive' ? 0 : null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 2);
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('StatusCode', sql.Int, statusCode);
    request.input(
      'CategoryFilter',
      sql.VarChar(50),
      req.query.category && req.query.category !== 'all' ? req.query.category : null
    );
    request.input('PageNumber', sql.Int, page);
    request.input('PageSize', sql.Int, limit);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const statsRow = result.recordsets[0]?.[0] || {};
    const rows = result.recordsets[1] || [];
    const total = Number(rows[0]?.FilteredCount || 0);

    res.status(200).json({
      success: true,
      stats: {
        totalRanks: Number(statsRow.TotalRanks || 0),
        membersWithRank: Number(statsRow.MembersWithRank || 0),
        thisMonthUpgrades: Number(statsRow.ThisMonthUpgrades || 0),
        thisMonthDowngrades: Number(statsRow.InactiveRanks || 0),
      },
      ranks: rows.map((r) => {
        const rewards = String(r.RankBenefits || '')
          .split('|')
          .map((s) => s.trim())
          .filter(Boolean);
        return {
          id: `RNK-${String(r.RankId).padStart(3, '0')}`,
          rankId: r.RankId,
          name: r.RankName,
          badgeTheme: inferBadgeTheme(r.RankName, r.Color),
          badgeImageUrl: isCustomImageUrl(r.IconPath) ? r.IconPath : '',
          color: r.Color || '#6366F1',
          category: r.DerivedCategory || 'Growth',
          directReferrals: Number(r.RequiredLevel1Members || 0),
          totalTeam: Number(r.RequiredQualifiedMembers || 0),
          packagePurchase: Number(r.RequiredQualifiedMembers || 0),
          personalSalesVolume: Number(r.MinimumBusiness || 0),
          minimumBusiness: Number(r.MinimumBusiness || 0),
          rewards,
          members: Number(r.MemberCount || 0),
          priorityOrder: r.RankId,
          status: r.IsActive ? 'Active' : 'Inactive',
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
    logger.error(`Error fetching ranks list: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to fetch ranks list' });
  }
};

// POST /admin/ranks (ActionType 3)
export const createRank = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const {
      name,
      badgeTheme = 'Gold',
      badgeImageUrl = '',
      directReferrals = 0,
      packagePurchase = 0,
      totalTeam = 0,
      personalSalesVolume = 0,
      minimumBusiness,
      rewards = [],
      status = 'Active',
    } = req.body;

    if (!String(name || '').trim()) {
      return res.status(400).json({ success: false, message: 'Rank Name is required.' });
    }

    const bizVal = Number(minimumBusiness ?? personalSalesVolume ?? 0);
    const qualVal = Number(packagePurchase || totalTeam || 0);
    const benefitsStr = Array.isArray(rewards) ? rewards.filter(Boolean).join('|') : String(rewards || '');
    const color = BADGE_THEME_COLORS[badgeTheme] || '#6366F1';
    const iconPath =
      badgeImageUrl && String(badgeImageUrl).trim()
        ? String(badgeImageUrl).trim()
        : `/assets/icons/ranks/${String(badgeTheme || 'bronze').toLowerCase()}.png`;

    const request = pool.request();
    request.input('ActionType', sql.Int, 3);
    request.input('RankName', sql.VarChar(100), String(name).trim());
    request.input('MinimumBusiness', sql.Decimal(18, 2), Number.isFinite(bizVal) ? bizVal : 0);
    request.input('RequiredLevel1Members', sql.Int, Math.max(0, parseInt(directReferrals, 10) || 0));
    request.input('RequiredQualifiedMembers', sql.Int, Math.max(0, parseInt(qualVal, 10) || 0));
    request.input('RankBenefits', sql.NVarChar(sql.MAX), benefitsStr);
    request.input('Color', sql.VarChar(20), color);
    request.input('IconPath', sql.NVarChar(sql.MAX), iconPath);
    request.input('IsActive', sql.Bit, status === 'Inactive' ? 0 : 1);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const dbRes = result.recordset?.[0] || {};
    if (dbRes.Success !== 1) {
      return res.status(400).json({ success: false, message: dbRes.Message || 'Failed to create rank.' });
    }

    res.status(201).json({
      success: true,
      message: dbRes.Message || 'Rank created successfully.',
      rankId: dbRes.RankId,
    });
  } catch (error) {
    logger.error(`Error creating rank: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to create rank' });
  }
};

// PUT /admin/ranks/:rankId (ActionType 4)
export const updateRank = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const rankId = parseNumericId(req.params.rankId || req.body?.rankId, /^RNK-/i);
    if (!rankId) {
      return res.status(400).json({ success: false, message: 'Valid Rank ID is required.' });
    }

    const {
      name,
      badgeTheme,
      badgeImageUrl,
      directReferrals,
      packagePurchase,
      totalTeam,
      personalSalesVolume,
      minimumBusiness,
      rewards,
      status,
    } = req.body;

    const bizVal =
      minimumBusiness !== undefined || personalSalesVolume !== undefined
        ? Number(minimumBusiness ?? personalSalesVolume ?? 0)
        : null;
    const qualVal =
      packagePurchase !== undefined || totalTeam !== undefined
        ? Number(packagePurchase ?? totalTeam ?? 0)
        : null;
    const benefitsStr = Array.isArray(rewards)
      ? rewards.filter(Boolean).join('|')
      : rewards !== undefined
      ? String(rewards || '')
      : null;

    const color = badgeTheme ? BADGE_THEME_COLORS[badgeTheme] || null : null;
    const iconPath =
      badgeImageUrl !== undefined
        ? String(badgeImageUrl || '').trim() ||
          `/assets/icons/ranks/${String(badgeTheme || 'bronze').toLowerCase()}.png`
        : null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 4);
    request.input('RankId', sql.Int, rankId);
    request.input('RankName', sql.VarChar(100), name ? String(name).trim() : null);
    request.input('MinimumBusiness', sql.Decimal(18, 2), bizVal);
    request.input(
      'RequiredLevel1Members',
      sql.Int,
      directReferrals !== undefined ? Math.max(0, parseInt(directReferrals, 10) || 0) : null
    );
    request.input(
      'RequiredQualifiedMembers',
      sql.Int,
      qualVal !== null ? Math.max(0, parseInt(qualVal, 10) || 0) : null
    );
    request.input('RankBenefits', sql.NVarChar(sql.MAX), benefitsStr);
    request.input('Color', sql.VarChar(20), color);
    request.input('IconPath', sql.NVarChar(sql.MAX), iconPath);
    request.input(
      'IsActive',
      sql.Bit,
      status !== undefined ? (status === 'Inactive' || status === false ? 0 : 1) : null
    );

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const dbRes = result.recordset?.[0] || {};
    if (dbRes.Success !== 1) {
      return res.status(400).json({ success: false, message: dbRes.Message || 'Failed to update rank.' });
    }

    res.status(200).json({
      success: true,
      message: dbRes.Message || 'Rank updated successfully.',
    });
  } catch (error) {
    logger.error(`Error updating rank: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to update rank' });
  }
};

// DELETE /admin/ranks/:rankId (ActionType 5)
export const deleteRank = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const rankId = parseNumericId(req.params.rankId, /^RNK-|^RR-/i);
    if (!rankId) {
      return res.status(400).json({ success: false, message: 'Valid Rank ID is required.' });
    }

    const request = pool.request();
    request.input('ActionType', sql.Int, 5);
    request.input('RankId', sql.Int, rankId);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const dbRes = result.recordset?.[0] || {};
    if (dbRes.Success !== 1) {
      return res.status(400).json({ success: false, message: dbRes.Message || 'Failed to delete rank.' });
    }

    res.status(200).json({
      success: true,
      message: dbRes.Message || 'Rank deleted.',
      softDeleted: Boolean(dbRes.SoftDeleted),
    });
  } catch (error) {
    logger.error(`Error deleting rank: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to delete rank' });
  }
};

// GET /admin/ranks/achievements (ActionType 6)
export const getAchievementsList = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 6;
    const statusRaw = String(req.query.status || 'all').trim().toLowerCase();
    const statusCode = statusRaw === 'active' ? 1 : statusRaw === 'inactive' ? 0 : null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 6);
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('StatusCode', sql.Int, statusCode);
    request.input('CategoryId', sql.Int, toNullableInt(req.query.categoryId));
    request.input('PageNumber', sql.Int, page);
    request.input('PageSize', sql.Int, limit);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const statsRow = result.recordsets[0]?.[0] || {};
    const rows = result.recordsets[1] || [];
    const categoryRows = result.recordsets[2] || [];
    const analyticsRows = result.recordsets[3] || [];
    const total = Number(rows[0]?.FilteredCount || 0);

    res.status(200).json({
      success: true,
      stats: {
        totalAchievements: Number(statsRow.TotalAchievements || 0),
        activeAchievements: Number(statsRow.ActiveAchievements || 0),
        membersEarned: Number(statsRow.MembersEarned || 0),
        thisMonthEarned: Number(statsRow.ThisMonthEarned || 0),
      },
      achievements: rows.map((a) => ({
        id: `ACH-${String(a.AchievementId).padStart(3, '0')}`,
        achievementId: a.AchievementId,
        name: a.Title,
        description: a.Description || '',
        criteriaSummary: a.Criteria || a.Description || '',
        iconType: mapIconNameToUiType(a.IconName, a.Title),
        iconName: a.IconName || 'Trophy',
        iconBg: a.IconBg || 'bg-yellow-50',
        categoryId: a.CategoryId,
        category: a.CategoryName || 'Sales',
        metricType: a.MetricType || 'DIRECT_REFERRALS',
        criteriaType: mapMetricToUiType(a.MetricType).metricLabel,
        criteriaValue: String(Number(a.TargetValue || 0)),
        targetValue: Number(a.TargetValue || 0),
        reward: a.Reward || '',
        points: Number(a.Points || 0),
        displayOrder: Number(a.DisplayOrder || 1),
        earnedCount: Number(a.EarnedCount || 0),
        status: a.IsActive ? 'Active' : 'Inactive',
      })),
      categories: categoryRows.map((c) => ({
        categoryId: c.CategoryId,
        categoryName: c.CategoryName,
      })),
      analytics: analyticsRows.map((an) => ({
        category: an.CategoryName || 'General',
        earned: Number(an.TotalEarned || 0),
        count: Number(an.AchievementCount || 0),
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    logger.error(`Error fetching achievements list: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to fetch achievements' });
  }
};

// POST /admin/ranks/achievements (ActionType 7)
export const createAchievement = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const {
      name,
      criteriaSummary,
      description,
      criteria,
      categoryId = 1,
      criteriaType,
      metricType,
      criteriaValue = 1,
      targetValue,
      reward = '',
      points = 50,
      iconType = 'star',
      status = 'Active',
    } = req.body;

    if (!String(name || '').trim()) {
      return res.status(400).json({ success: false, message: 'Achievement Name is required.' });
    }

    const { iconName, iconBg } = mapUiIconTypeToDb(iconType);
    const resolvedMetric = mapUiCriteriaToMetricType(metricType || criteriaType);
    const numericTarget = Number(String(targetValue ?? criteriaValue ?? 1).replace(/[^0-9.]/g, '')) || 1;

    const request = pool.request();
    request.input('ActionType', sql.Int, 7);
    request.input('Title', sql.VarChar(150), String(name).trim());
    request.input('Description', sql.VarChar(255), String(description || criteriaSummary || name).trim());
    request.input('Criteria', sql.VarChar(500), String(criteria || criteriaSummary || description || name).trim());
    request.input('CategoryId', sql.Int, parseInt(categoryId, 10) || 1);
    request.input('Reward', sql.VarChar(100), String(reward || `${name} Badge`).trim());
    request.input('Points', sql.Int, Math.max(0, parseInt(points, 10) || 50));
    request.input('MetricType', sql.VarChar(50), resolvedMetric);
    request.input('TargetValue', sql.Decimal(18, 2), numericTarget);
    request.input('IconName', sql.VarChar(50), iconName);
    request.input('IconBg', sql.VarChar(50), iconBg);
    request.input('IsActive', sql.Bit, status === 'Inactive' ? 0 : 1);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const dbRes = result.recordset?.[0] || {};
    if (dbRes.Success !== 1) {
      return res.status(400).json({ success: false, message: dbRes.Message || 'Failed to create achievement.' });
    }

    res.status(201).json({
      success: true,
      message: dbRes.Message || 'Achievement created successfully.',
      achievementId: dbRes.AchievementId,
    });
  } catch (error) {
    logger.error(`Error creating achievement: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to create achievement' });
  }
};

// POST /admin/ranks/achievements/:achievementId/duplicate (ActionType 7 with SourceId)
export const duplicateAchievement = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const sourceId = parseNumericId(req.params.achievementId, /^ACH-|^AR-/i);
    if (!sourceId) {
      return res.status(400).json({ success: false, message: 'Valid Achievement ID is required.' });
    }

    const request = pool.request();
    request.input('ActionType', sql.Int, 7);
    request.input('SourceId', sql.Int, sourceId);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const dbRes = result.recordset?.[0] || {};
    if (dbRes.Success !== 1) {
      return res.status(400).json({ success: false, message: dbRes.Message || 'Failed to duplicate achievement.' });
    }

    res.status(201).json({
      success: true,
      message: dbRes.Message || 'Achievement duplicated successfully.',
      achievementId: dbRes.AchievementId,
    });
  } catch (error) {
    logger.error(`Error duplicating achievement: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to duplicate achievement' });
  }
};

// PUT /admin/ranks/achievements/:achievementId (ActionType 8)
export const updateAchievement = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const achievementId = parseNumericId(req.params.achievementId, /^ACH-|^AR-/i);
    if (!achievementId) {
      return res.status(400).json({ success: false, message: 'Valid Achievement ID is required.' });
    }

    const {
      name,
      criteriaSummary,
      description,
      criteria,
      categoryId,
      criteriaType,
      metricType,
      criteriaValue,
      targetValue,
      reward,
      points,
      iconType,
      status,
    } = req.body;

    const iconCfg = iconType ? mapUiIconTypeToDb(iconType) : { iconName: null, iconBg: null };
    const resolvedMetric =
      metricType || criteriaType ? mapUiCriteriaToMetricType(metricType || criteriaType) : null;
    const rawTarget = targetValue ?? criteriaValue;
    const numericTarget =
      rawTarget !== undefined && rawTarget !== null && rawTarget !== ''
        ? Number(String(rawTarget).replace(/[^0-9.]/g, '')) || 1
        : null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 8);
    request.input('AchievementId', sql.Int, achievementId);
    request.input('Title', sql.VarChar(150), name ? String(name).trim() : null);
    request.input(
      'Description',
      sql.VarChar(255),
      description || criteriaSummary ? String(description || criteriaSummary).trim() : null
    );
    request.input(
      'Criteria',
      sql.VarChar(500),
      criteria || criteriaSummary ? String(criteria || criteriaSummary).trim() : null
    );
    request.input('CategoryId', sql.Int, toNullableInt(categoryId));
    request.input('Reward', sql.VarChar(100), reward !== undefined ? String(reward).trim() : null);
    request.input('Points', sql.Int, points !== undefined ? parseInt(points, 10) : null);
    request.input('MetricType', sql.VarChar(50), resolvedMetric);
    request.input('TargetValue', sql.Decimal(18, 2), numericTarget);
    request.input('IconName', sql.VarChar(50), iconCfg.iconName);
    request.input('IconBg', sql.VarChar(50), iconCfg.iconBg);
    request.input(
      'IsActive',
      sql.Bit,
      status !== undefined ? (status === 'Inactive' || status === false ? 0 : 1) : null
    );

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const dbRes = result.recordset?.[0] || {};
    if (dbRes.Success !== 1) {
      return res.status(400).json({ success: false, message: dbRes.Message || 'Failed to update achievement.' });
    }

    res.status(200).json({
      success: true,
      message: dbRes.Message || 'Achievement updated successfully.',
    });
  } catch (error) {
    logger.error(`Error updating achievement: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to update achievement' });
  }
};

// DELETE /admin/ranks/achievements/:achievementId (ActionType 9)
export const deleteAchievement = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const achievementId = parseNumericId(req.params.achievementId, /^ACH-|^AR-/i);
    if (!achievementId) {
      return res.status(400).json({ success: false, message: 'Valid Achievement ID is required.' });
    }

    const request = pool.request();
    request.input('ActionType', sql.Int, 9);
    request.input('AchievementId', sql.Int, achievementId);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const dbRes = result.recordset?.[0] || {};
    if (dbRes.Success !== 1) {
      return res.status(400).json({ success: false, message: dbRes.Message || 'Failed to delete achievement.' });
    }

    res.status(200).json({
      success: true,
      message: dbRes.Message || 'Achievement deleted.',
      softDeleted: Boolean(dbRes.SoftDeleted),
    });
  } catch (error) {
    logger.error(`Error deleting achievement: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to delete achievement' });
  }
};

// GET /admin/ranks/rank-rules (ActionType 10)
export const getRankRules = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const statusRaw = String(req.query.status || 'all').trim().toLowerCase();
    const statusCode = statusRaw === 'active' ? 1 : statusRaw === 'inactive' ? 0 : null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 10);
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('StatusCode', sql.Int, statusCode);
    request.input('PageNumber', sql.Int, page);
    request.input('PageSize', sql.Int, limit);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const statsRow = result.recordsets[0]?.[0] || {};
    const rows = result.recordsets[1] || [];
    const total = Number(rows[0]?.FilteredCount || 0);

    res.status(200).json({
      success: true,
      stats: {
        totalRanks: Number(statsRow.TotalRanks || 0),
        activeRules: Number(statsRow.ActiveRules || 0),
        autoAssignmentEnabled: Boolean(statsRow.AutoAssignmentEnabled),
        totalRewards: Number(statsRow.TotalRewards || 0),
      },
      rules: rows.map(mapRankRuleRow),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    logger.error(`Error fetching rank rules: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to fetch rank rules' });
  }
};

// POST /admin/ranks/rank-rules (ActionType 11)
export const saveRankRule = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const {
      id,
      rankId: bodyRankId,
      rankName,
      directReferrals = 0,
      qualifiedMembers,
      teamBusiness = 0,
      rewardType = 'Bonus (Fixed Amount)',
      rewardValue = 0,
      badgeTheme = 'Gold',
      iconImageUrl = '',
      status = 'Active',
      rewards: existingRewards,
    } = req.body;

    const rankId = parseNumericId(bodyRankId ?? id, /^RR-|^RNK-/i);
    if (!String(rankName || '').trim()) {
      return res.status(400).json({ success: false, message: 'Rank Name is required.' });
    }

    let builtBenefits = Array.isArray(existingRewards) ? [...existingRewards] : [];
    const rewardLabel =
      rewardType === 'Commission Boost (%)'
        ? `${Number(rewardValue || 0)}% Higher Commission Rate`
        : rewardType === 'Trip Voucher'
        ? `Trip Voucher: ₹${Number(rewardValue || 0).toLocaleString('en-IN')}`
        : `Wallet Reward: ₹${Number(rewardValue || 0).toLocaleString('en-IN')}`;

    if (Number(rewardValue || 0) > 0) {
      builtBenefits = [
        rewardLabel,
        ...builtBenefits.filter(
          (b) => !/wallet reward|higher commission|trip voucher/i.test(b)
        ),
      ];
    }
    if (builtBenefits.length === 0) {
      builtBenefits = [`${String(rankName).trim()} Recognition Badge`];
    }

    const request = pool.request();
    request.input('ActionType', sql.Int, 11);
    request.input('RankId', sql.Int, rankId);
    request.input('RankName', sql.VarChar(100), String(rankName).trim());
    request.input('MinimumBusiness', sql.Decimal(18, 2), Number(teamBusiness || 0));
    request.input('RequiredLevel1Members', sql.Int, Math.max(0, parseInt(directReferrals, 10) || 0));
    request.input(
      'RequiredQualifiedMembers',
      sql.Int,
      qualifiedMembers !== undefined ? Math.max(0, parseInt(qualifiedMembers, 10) || 0) : null
    );
    request.input('RankBenefits', sql.NVarChar(sql.MAX), builtBenefits.join('|'));
    request.input('Color', sql.VarChar(20), BADGE_THEME_COLORS[badgeTheme] || null);
    request.input(
      'IconPath',
      sql.NVarChar(sql.MAX),
      iconImageUrl ? String(iconImageUrl).trim() : null
    );
    request.input('IsActive', sql.Bit, status === 'Inactive' ? 0 : 1);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const dbRes = result.recordset?.[0] || {};
    if (dbRes.Success !== 1) {
      return res.status(400).json({ success: false, message: dbRes.Message || 'Failed to save rank rule.' });
    }

    res.status(200).json({
      success: true,
      message: dbRes.Message || 'Rank rule saved successfully.',
      rankId: dbRes.RankId,
    });
  } catch (error) {
    logger.error(`Error saving rank rule: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to save rank rule' });
  }
};

// POST /admin/ranks/rank-rules/:rankId/duplicate (ActionType 11 with SourceId)
export const duplicateRankRule = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const sourceId = parseNumericId(req.params.rankId, /^RR-|^RNK-/i);
    if (!sourceId) {
      return res.status(400).json({ success: false, message: 'Valid Rank Rule ID is required.' });
    }

    const request = pool.request();
    request.input('ActionType', sql.Int, 11);
    request.input('SourceId', sql.Int, sourceId);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const dbRes = result.recordset?.[0] || {};
    if (dbRes.Success !== 1) {
      return res.status(400).json({ success: false, message: dbRes.Message || 'Failed to duplicate rank rule.' });
    }

    res.status(201).json({
      success: true,
      message: dbRes.Message || 'Rank rule duplicated successfully.',
      rankId: dbRes.RankId,
    });
  } catch (error) {
    logger.error(`Error duplicating rank rule: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to duplicate rank rule' });
  }
};

// GET /admin/ranks/achievement-rules (ActionType 12)
export const getAchievementRules = async (req, res) => {
  // #swagger.tags = ['Admin Ranks']
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 8;
    const statusRaw = String(req.query.status || 'all').trim().toLowerCase();
    const statusCode = statusRaw === 'active' ? 1 : statusRaw === 'inactive' ? 0 : null;
    const metricTypeFilter =
      req.query.type && req.query.type !== 'all'
        ? String(req.query.type).trim().toLowerCase() === 'network'
          ? 'NETWORK'
          : mapUiCriteriaToMetricType(req.query.type)
        : null;

    const request = pool.request();
    request.input('ActionType', sql.Int, 12);
    request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
    request.input('StatusCode', sql.Int, statusCode);
    request.input('CategoryId', sql.Int, toNullableInt(req.query.categoryId));
    request.input('MetricTypeFilter', sql.VarChar(50), metricTypeFilter);
    request.input('PageNumber', sql.Int, page);
    request.input('PageSize', sql.Int, limit);

    const result = await request.execute('dbo.EV_AdminManageRanks');
    const statsRow = result.recordsets[0]?.[0] || {};
    const rows = result.recordsets[1] || [];
    const categoryRows = result.recordsets[2] || [];
    const total = Number(rows[0]?.FilteredCount || 0);

    res.status(200).json({
      success: true,
      stats: {
        totalRules: Number(statsRow.TotalRules || 0),
        activeRules: Number(statsRow.ActiveRules || 0),
        inactiveRules: Number(statsRow.InactiveRules || 0),
        totalAchievements: Number(statsRow.TotalAchievements || 0),
      },
      rules: rows.map((r) => {
        const mapped = mapMetricToUiType(r.MetricType);
        const targetNum = Number(r.TargetValue || 0);
        const isMoney = String(r.MetricType).toUpperCase() === 'TOTAL_COMMISSION';
        return {
          id: `AR-${String(r.AchievementId).padStart(3, '0')}`,
          achievementId: r.AchievementId,
          name: r.Title,
          description: r.Description || r.Criteria || '',
          criteria: r.Criteria || r.Description || '',
          iconType: mapIconNameToUiType(r.IconName, r.Title),
          type: mapped.type,
          categoryId: r.CategoryId,
          categoryName: r.CategoryName || mapped.type,
          metricType: r.MetricType,
          targetValue: targetNum,
          criteriaIcon: mapped.criteriaIcon,
          criteriaText: `${mapped.metricLabel} ≥ ${
            isMoney ? `₹ ${targetNum.toLocaleString('en-IN')}` : targetNum.toLocaleString('en-IN')
          }`,
          reward: r.Reward || '',
          points: Number(r.Points || 0),
          status: r.IsActive ? 'Active' : 'Inactive',
          createdOn: formatSqlDateTime(r.CreatedDate),
          lastUpdatedOn: formatSqlDateTime(r.CreatedDate),
        };
      }),
      categories: categoryRows.map((c) => ({
        categoryId: c.CategoryId,
        categoryName: c.CategoryName,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    logger.error(`Error fetching achievement rules: ${error.message}`, { error });
    res.status(500).json({ success: false, message: 'Failed to fetch achievement rules' });
  }
};
