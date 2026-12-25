import React, { useState, useMemo } from 'react';
import {
  Trophy,
  Users,
  Crown,
  Star,
  ArrowUpCircle,
  Flag,
  BarChart3,
  Clock,
  CheckCircle2,
  Search,
  RotateCcw,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  FileSpreadsheet,
  FileType2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LabelList,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import ExcelJS from 'exceljs';
import CustomSelect from '../common/CustomSelect';

const DATE_RANGE_OPTIONS = [
  { label: 'Last 30 Days (13 Nov – 12 Dec 2026)', value: 'last_30_days' },
  { label: 'Last 7 Days (06 Dec – 12 Dec 2026)', value: 'last_7_days' },
  { label: 'Last 90 Days (14 Sep – 12 Dec 2026)', value: 'last_90_days' },
];

const RANK_OPTIONS = [
  { label: 'All Ranks', value: 'all' },
  { label: 'Member', value: 'Member' },
  { label: 'Bronze', value: 'Bronze' },
  { label: 'Silver', value: 'Silver' },
  { label: 'Gold', value: 'Gold' },
  { label: 'Platinum', value: 'Platinum' },
];

const ACHIEVEMENT_OPTIONS = [
  { label: 'All Achievements', value: 'all' },
  { label: 'First Purchase', value: 'First Purchase' },
  { label: 'Referral Star', value: 'Referral Star' },
  { label: 'Team Builder', value: 'Team Builder' },
  { label: 'Platinum Milestone', value: 'Platinum Milestone' },
];

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: 'all' },
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10 / page', value: 10 },
  { label: '5 / page', value: 5 },
  { label: '25 / page', value: 25 },
];

const RANK_BADGE = {
  Gold: { Icon: Crown, cls: 'bg-amber-50 text-amber-700 border-amber-200/80' },
  Silver: { Icon: Crown, cls: 'bg-slate-100 text-slate-700 border-slate-200' },
  Bronze: { Icon: Crown, cls: 'bg-orange-50 text-orange-700 border-orange-200/80' },
  Member: { Icon: Star, cls: 'bg-violet-50 text-violet-700 border-violet-200/80' },
  Platinum: { Icon: Crown, cls: 'bg-rose-50 text-rose-700 border-rose-200/80' },
};

const RANGE_SCALE = {
  last_30_days: 1,
  last_7_days: 0.25,
  last_90_days: 2.5,
};

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');

const CustomUpgradesTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 space-y-0.5">
      <p className="text-[11px] font-semibold text-slate-300">{label}</p>
      <p className="text-[12.5px] font-black text-white tabular-nums">
        {formatInt(payload[0]?.value)} rank upgrades
      </p>
    </div>
  );
};

const CustomDonutTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 text-[11.5px]">
      <div className="flex items-center gap-1.5 font-semibold text-slate-200">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
        <span>{item.name}</span>
      </div>
      <p className="font-black mt-0.5 tabular-nums">
        {formatInt(item.count)} ({Number(item.pct || 0).toFixed(1)}%)
      </p>
    </div>
  );
};

const CustomAchBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 text-[11.5px]">
      <p className="font-semibold text-slate-300">{label}</p>
      <p className="font-black mt-0.5 tabular-nums">
        {formatInt(payload[0]?.value)} achievements earned
      </p>
    </div>
  );
};

export default function RankAchievementReportsView({ data = {}, onToast }) {
  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'last_30_days',
    rank: 'all',
    achievement: 'all',
    status: 'all',
    userQuery: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'last_30_days',
    rank: 'all',
    achievement: 'all',
    status: 'all',
    userQuery: '',
  });
  const [trendGranularity, setTrendGranularity] = useState('monthly');
  const [achGranularity, setAchGranularity] = useState('monthly');
  const [tableTab, setTableTab] = useState('ranked');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const base = data?.last_30_days || {};
  const baseKpis = base.kpis || {};
  const baseRankDist = base.rankDistribution || [];
  const baseRankedUsers = base.rankedUsers || [];
  const baseAchDetails = base.achievementDetails || [];
  const baseProgHistory = base.progressionHistory || [];
  const baseAchHistory = base.achievementHistory || [];

  const factor = RANGE_SCALE[appliedFilters.dateRange] ?? 1;

  const kpis = useMemo(() => {
    const scale = (v) => Math.round(Number(v || 0) * factor);
    return {
      totalUsers: scale(baseKpis.totalUsers ?? 6842),
      totalUsersGrowthPct: baseKpis.totalUsersGrowthPct ?? 12.9,
      rankedUsers: scale(baseKpis.rankedUsers ?? 4728),
      rankedUsersSharePct: baseKpis.rankedUsersSharePct ?? 69.1,
      achievementsEarned: scale(baseKpis.achievementsEarned ?? 18460),
      achievementsGrowthPct: baseKpis.achievementsGrowthPct ?? 15.6,
      rankUpgrades: scale(baseKpis.rankUpgrades ?? 892),
      rankUpgradesGrowthPct: baseKpis.rankUpgradesGrowthPct ?? 11.3,
      topRankUsers: Math.max(1, scale(baseKpis.topRankUsers ?? 126)),
      topRankSharePct: baseKpis.topRankSharePct ?? 1.8,
      avgAchievementPerUser: baseKpis.avgAchievementPerUser ?? 2.7,
      avgAchievementGrowthPct: baseKpis.avgAchievementGrowthPct ?? 9.8,
      totalRanks: baseKpis.totalRanks ?? 5,
      rankUpgradeRatePct: baseKpis.rankUpgradeRatePct ?? 18.9,
      rankUpgradeRateDeltaPct: baseKpis.rankUpgradeRateDeltaPct ?? 1.6,
      achievementCompletionRatePct: baseKpis.achievementCompletionRatePct ?? 76.4,
      achievementCompletionDeltaPct: baseKpis.achievementCompletionDeltaPct ?? 3.8,
      avgTimeToNextRankDays: baseKpis.avgTimeToNextRankDays ?? 14.2,
      avgTimeDeltaDays: baseKpis.avgTimeDeltaDays ?? -2.1,
    };
  }, [baseKpis, factor]);

  const rankDistData = useMemo(
    () =>
      baseRankDist.map((item) => ({
        ...item,
        count: Math.max(1, Math.round(item.count * factor)),
      })),
    [baseRankDist, factor]
  );

  const upgradeChartData = useMemo(() => {
    const raw = base.trends?.[trendGranularity] || [];
    return raw.map((pt) => ({ ...pt, upgrades: Math.round(pt.upgrades * factor) }));
  }, [base.trends, trendGranularity, factor]);

  const achBarData = useMemo(() => {
    const raw = base.achievementsTrends?.[achGranularity] || [];
    return raw.map((pt) => ({ ...pt, earned: Math.round(pt.earned * factor) }));
  }, [base.achievementsTrends, achGranularity, factor]);

  const activeRows = useMemo(() => {
    const uq = appliedFilters.userQuery.trim().toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    if (tableTab === 'ranked') {
      return baseRankedUsers.filter((r) => {
        if (appliedFilters.rank !== 'all' && r.currentRank !== appliedFilters.rank) return false;
        if (appliedFilters.status !== 'all' && r.status !== appliedFilters.status) return false;
        const term = uq || q;
        if (
          term &&
          !r.userId.toLowerCase().includes(term) &&
          !r.userName.toLowerCase().includes(term) &&
          !(r.email || '').toLowerCase().includes(term)
        ) {
          return false;
        }
        return true;
      });
    }
    if (tableTab === 'achievements') {
      return baseAchDetails.filter(
        (r) =>
          (appliedFilters.achievement === 'all' ||
            r.achievementName.toLowerCase().includes(appliedFilters.achievement.toLowerCase())) &&
          (!q || r.achievementName.toLowerCase().includes(q))
      );
    }
    if (tableTab === 'progression') {
      return baseProgHistory.filter(
        (r) =>
          !q ||
          r.userId.toLowerCase().includes(q) ||
          r.userName.toLowerCase().includes(q)
      );
    }
    return baseAchHistory.filter(
      (r) =>
        !q ||
        r.userId.toLowerCase().includes(q) ||
        r.userName.toLowerCase().includes(q)
    );
  }, [
    tableTab,
    baseRankedUsers,
    baseAchDetails,
    baseProgHistory,
    baseAchHistory,
    appliedFilters,
    searchQuery,
  ]);

  const totalPages = Math.max(1, Math.ceil(activeRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return activeRows.slice(start, start + pageSize);
  }, [activeRows, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied Ranks & Achievement report filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'last_30_days',
      rank: 'all',
      achievement: 'all',
      status: 'all',
      userQuery: '',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setSearchQuery('');
    setPage(1);
  };

  const handleExport = async (format) => {
    setExportMenuOpen(false);
    try {
      const rows = activeRows;
      if (format === 'Excel') {
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet('Ranks & Achievements');
        const keys = rows.length ? Object.keys(rows[0]) : ['id'];
        ws.columns = keys.map((k) => ({ header: k, key: k, width: 18 }));
        ws.getRow(1).font = { bold: true };
        rows.forEach((r) => ws.addRow(r));
        const buf = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Ranks_Achievement_Report.xlsx';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const keys = rows.length ? Object.keys(rows[0]) : ['id'];
        const csv = [
          keys.join(','),
          ...rows.map((r) =>
            keys.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(',')
          ),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Ranks_Achievement_Report.csv';
        a.click();
        URL.revokeObjectURL(url);
      }
      onToast?.('success', `Exported ${rows.length} record(s) as ${format}.`);
    } catch {
      onToast?.('info', 'Unable to export report right now.');
    }
  };

  const primaryCards = [
    {
      id: 'total-users',
      label: 'Total Users',
      value: formatInt(kpis.totalUsers),
      sub: `▲ +${kpis.totalUsersGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'ranked-users',
      label: 'Ranked Users',
      value: formatInt(kpis.rankedUsers),
      sub: `(${kpis.rankedUsersSharePct}%)`,
      subCls: 'text-slate-600',
      Icon: Crown,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'achievements-earned',
      label: 'Achievements Earned',
      value: formatInt(kpis.achievementsEarned),
      sub: `▲ +${kpis.achievementsGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: Star,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'rank-upgrades',
      label: 'Rank Upgrades',
      value: formatInt(kpis.rankUpgrades),
      sub: `▲ +${kpis.rankUpgradesGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: ArrowUpCircle,
      iconCls: 'bg-rose-50 text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
    {
      id: 'top-rank-users',
      label: 'Top Rank Users',
      value: formatInt(kpis.topRankUsers),
      sub: `(${kpis.topRankSharePct}%)`,
      subCls: 'text-slate-600',
      Icon: Flag,
      iconCls: 'bg-purple-50 text-purple-600',
      flareColor: 'bg-purple-400/12',
    },
    {
      id: 'avg-ach-per-user',
      label: 'Avg. Achievement per User',
      value: Number(kpis.avgAchievementPerUser).toFixed(2),
      sub: `▲ +${kpis.avgAchievementGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: BarChart3,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
  ];

  const secondaryCards = [
    {
      id: 'total-ranks',
      label: 'Total Ranks',
      value: formatInt(kpis.totalRanks),
      sub: null,
      Icon: Trophy,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'users-top-rank',
      label: 'Users in Top Rank',
      value: formatInt(kpis.topRankUsers),
      sub: `(${kpis.topRankSharePct}%)`,
      subCls: 'text-slate-500',
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'rank-upgrade-rate',
      label: 'Rank Upgrade Rate',
      value: `${kpis.rankUpgradeRatePct}%`,
      sub: `▲ +${kpis.rankUpgradeRateDeltaPct}%`,
      subCls: 'text-emerald-600',
      Icon: BarChart3,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'ach-completion-rate',
      label: 'Achievements Completion Rate',
      value: `${kpis.achievementCompletionRatePct}%`,
      sub: `▲ +${kpis.achievementCompletionDeltaPct}%`,
      subCls: 'text-emerald-600',
      Icon: Star,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'avg-time-next-rank',
      label: 'Avg. Time to Next Rank',
      value: `${kpis.avgTimeToNextRankDays} Days`,
      sub: `▼ ${kpis.avgTimeDeltaDays} Days`,
      subCls: 'text-emerald-600',
      Icon: Clock,
      iconCls: 'bg-purple-50 text-purple-600',
      flareColor: 'bg-purple-400/12',
    },
  ];

  const startRow = activeRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, activeRows.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const donutTotal = rankDistData.reduce((s, i) => s + i.count, 0);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
              Ranks &amp; Achievement Reports
            </h1>
            <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
              Track rank distribution, progression, achievement completion and user performance.
            </p>
          </div>
        </div>

        {/* Export Dropdown */}
        <div className="relative self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setExportMenuOpen((p) => !p)}
            className="h-[38px] inline-flex items-center gap-2 px-3.5 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-800 text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 text-indigo-600" />
            <span>Export</span>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {exportMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-[10045]"
                onClick={() => setExportMenuOpen(false)}
              />
              <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-44 rounded-xl bg-white border border-slate-200 shadow-xl py-1 z-[10050]">
                <button
                  type="button"
                  onClick={() => handleExport('Excel')}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-[12px] font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer text-left"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Export Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('CSV')}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-[12px] font-bold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer text-left"
                >
                  <FileType2 className="w-3.5 h-3.5 text-violet-600" />
                  <span>Export CSV</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Filter Bar Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.1)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 xl:flex xl:items-end gap-2.5">
          <div className="sm:col-span-2 lg:col-span-2 xl:w-[255px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Date Range</label>
            <CustomSelect
              options={DATE_RANGE_OPTIONS}
              value={draftFilters.dateRange}
              onChange={(val) => setDraftFilters((p) => ({ ...p, dateRange: val }))}
              leftIcon={<Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[130px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Rank</label>
            <CustomSelect
              options={RANK_OPTIONS}
              value={draftFilters.rank}
              onChange={(val) => setDraftFilters((p) => ({ ...p, rank: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[150px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Achievement</label>
            <CustomSelect
              options={ACHIEVEMENT_OPTIONS}
              value={draftFilters.achievement}
              onChange={(val) => setDraftFilters((p) => ({ ...p, achievement: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[125px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Status</label>
            <CustomSelect
              options={STATUS_OPTIONS}
              value={draftFilters.status}
              onChange={(val) => setDraftFilters((p) => ({ ...p, status: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4 xl:flex-1 xl:min-w-[165px]">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Search User</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.userQuery}
                onChange={(e) => setDraftFilters((p) => ({ ...p, userQuery: e.target.value }))}
                placeholder="Search by User ID, Name or Email"
                className="w-full h-[36px] pl-8.5 pr-3 rounded-xl border border-slate-200/90 bg-white text-[11.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-2 xl:shrink-0 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2">
            <button
              type="button"
              onClick={handleApply}
              className="h-[36px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs cursor-pointer transition-colors whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Apply</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="h-[36px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold cursor-pointer transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 1: 6 Primary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 items-stretch">
        {primaryCards.map((card) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-2.5 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-36 h-36 ${card.flareColor} rounded-full blur-[50px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />

              <div
                className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 ${card.iconCls}`}
              >
                <Icon className="w-4.5 h-4.5 transition-transform duration-300 group-hover:rotate-3" />
              </div>

              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[10.5px] font-semibold text-slate-500 leading-tight group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[17px] sm:text-[18.5px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums truncate">
                  {card.value}
                </h3>
                <p className={`text-[10px] font-bold mt-0.5 tabular-nums ${card.subCls}`}>
                  {card.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: 3 Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Rank Distribution */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-40 h-40 bg-violet-400/8 rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Rank Distribution
            </h3>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 my-auto">
            <div className="relative w-[138px] h-[138px] shrink-0 flex items-center justify-center">
              <PieChart width={138} height={138}>
                <Pie
                  data={rankDistData}
                  cx={69}
                  cy={69}
                  innerRadius={43}
                  outerRadius={63}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="count"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {rankDistData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomDonutTooltip />} />
              </PieChart>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span className="text-[16.5px] font-black text-slate-900 leading-tight tabular-nums">
                  {formatInt(donutTotal)}
                </span>
                <span className="text-[9.5px] font-bold text-slate-500 leading-tight">
                  Ranked Users
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full space-y-1">
              {rankDistData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 text-[11.5px] px-1.5 py-0.5 rounded-md hover:bg-slate-50 transition-colors"
                >
                  <span className="flex items-center gap-1.5 font-bold text-slate-700">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <span className="font-black text-slate-900">{formatInt(item.count)}</span>
                    <span className="text-slate-500 font-semibold text-[10.5px]">
                      ({Number(item.pct).toFixed(1)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle: Rank Progression Trend */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-400/8 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] font-black text-indigo-950 tracking-tight">
                Rank Progression Trend
              </h3>
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-200/90 bg-slate-50/70 p-0.5">
              {['daily', 'weekly', 'monthly'].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTrendGranularity(id)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold capitalize transition-all cursor-pointer ${
                    trendGranularity === id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-indigo-700'
                  }`}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>

          <div className="relative z-10 h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={upgradeChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="rankProgGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatInt(v)}
                  tick={{ fill: '#64748B', fontSize: 9.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomUpgradesTooltip />} />
                <Area
                  type="monotone"
                  dataKey="upgrades"
                  stroke="#7C3AED"
                  strokeWidth={2}
                  fill="url(#rankProgGrad)"
                  dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 1.8 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="relative z-10 flex items-center justify-center pt-2 border-t border-slate-100 mt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED]" />
              <span>Rank Upgrades</span>
            </span>
          </div>
        </div>

        {/* Right: Achievements Completion */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-44 h-44 bg-purple-400/8 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] font-black text-indigo-950 tracking-tight">
                Achievements Completion
              </h3>
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-200/90 bg-slate-50/70 p-0.5">
              {['daily', 'weekly', 'monthly'].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAchGranularity(id)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold capitalize transition-all cursor-pointer ${
                    achGranularity === id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-indigo-700'
                  }`}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>

          <div className="relative z-10 h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={achBarData} margin={{ top: 18, right: 6, left: -14, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatInt(v)}
                  tick={{ fill: '#64748B', fontSize: 9.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomAchBarTooltip />} />
                <Bar dataKey="earned" fill="#9B72F8" radius={[6, 6, 0, 0]} maxBarSize={36}>
                  <LabelList
                    dataKey="earned"
                    position="top"
                    formatter={(v) => formatInt(v)}
                    style={{ fill: '#1E1B4B', fontSize: '9.5px', fontWeight: 800 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="relative z-10 flex items-center justify-center pt-2 border-t border-slate-100 mt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#9B72F8]" />
              <span>Achievements Earned</span>
            </span>
          </div>
        </div>
      </div>

      {/* Row 3: 5 Secondary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-3.5 items-stretch">
        {secondaryCards.map((card) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-40 h-40 ${card.flareColor} rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />

              <div
                className={`relative z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 ${card.iconCls}`}
              >
                <Icon className="w-5 h-5 transition-transform duration-300 group-hover:rotate-3" />
              </div>

              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-slate-500 leading-tight group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[18px] sm:text-[20px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums truncate">
                  {card.value}
                </h3>
                {card.sub && (
                  <p className={`text-[10.5px] font-bold mt-0.5 ${card.subCls}`}>{card.sub}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 4: Sub-Tabs + Table Card */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'ranked', label: 'Ranked Users' },
            { id: 'achievements', label: 'Achievement Details' },
            { id: 'progression', label: 'Rank Progression History' },
            { id: 'ach_history', label: 'Achievement History' },
          ].map((tab) => {
            const active = tableTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setTableTab(tab.id);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-xl text-[12px] font-bold border transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
          <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          {/* Header Bar */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                <Crown className="w-4 h-4" />
              </div>
              <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
                {tableTab === 'ranked'
                  ? 'Ranked Users'
                  : tableTab === 'achievements'
                  ? 'Achievement Details'
                  : tableTab === 'progression'
                  ? 'Rank Progression History'
                  : 'Achievement History'}
              </h3>
            </div>

            <div className="relative w-full sm:w-[270px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by User ID, Name or Email"
                className="w-full h-[34px] pl-8.5 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="relative z-10 hidden md:block overflow-x-auto">
            {tableTab === 'ranked' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                    <th className="py-3 pl-4 pr-1.5 whitespace-nowrap">#</th>
                    <th className="py-3 px-2 whitespace-nowrap">User ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User Name</th>
                    <th className="py-3 px-2 whitespace-nowrap">Current Rank</th>
                    <th className="py-3 px-2 whitespace-nowrap">Rank Achieved On</th>
                    <th className="py-3 px-2 whitespace-nowrap">Next Rank</th>
                    <th className="py-3 px-2 whitespace-nowrap">Progress to Next Rank</th>
                    <th className="py-3 px-2 text-center whitespace-nowrap">Achievements Earned</th>
                    <th className="py-3 pl-2 pr-4 text-center whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
                  {paginatedRows.length > 0 ? (
                    paginatedRows.map((row, idx) => {
                      const rankCfg = RANK_BADGE[row.currentRank] || RANK_BADGE.Member;
                      const RankIcon = rankCfg.Icon;
                      return (
                        <tr
                          key={row.userId}
                          className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                        >
                          <td className="py-2.5 pl-4 pr-1.5 font-bold text-slate-500 tabular-nums">
                            {(safePage - 1) * pageSize + idx + 1}
                          </td>
                          <td className="py-2.5 px-2 font-extrabold text-indigo-700 whitespace-nowrap tabular-nums">
                            {row.userId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                            {row.userName}
                          </td>
                          <td className="py-2.5 px-2 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${rankCfg.cls}`}
                            >
                              <RankIcon className="w-3 h-3 shrink-0" />
                              <span>{row.currentRank}</span>
                            </span>
                          </td>
                          <td className="py-2.5 px-2 font-medium text-slate-700 whitespace-nowrap">
                            {row.achievedOn}
                          </td>
                          <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                            {row.nextRank}
                          </td>
                          <td className="py-2.5 px-2 whitespace-nowrap">
                            <div className="flex items-center gap-2 min-w-[130px]">
                              <div className="flex-1 h-2 rounded-full bg-indigo-100/80 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-linear-to-r from-indigo-500 to-violet-500"
                                  style={{ width: `${row.progressPct}%` }}
                                />
                              </div>
                              <span className="text-[11px] font-bold text-slate-700 tabular-nums w-8 text-right">
                                {row.progressPct}%
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-center font-extrabold text-slate-900 tabular-nums">
                            {row.achievementsEarned}
                          </td>
                          <td className="py-2.5 pl-2 pr-4 text-center whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{row.status}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={9} className="py-10 text-center text-slate-400 font-semibold">
                        No ranked users match your selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : tableTab === 'achievements' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase">
                    <th className="py-3 pl-5 pr-2">#</th>
                    <th className="py-3 px-3">Achievement</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3 text-center">Users Earned</th>
                    <th className="py-3 px-3 text-center">Reward</th>
                    <th className="py-3 pl-3 pr-5 text-center">Completion %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[12px]">
                  {paginatedRows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-3 pl-5 pr-2 font-bold text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-3 font-extrabold text-slate-900 group-hover/row:text-indigo-700">
                        {row.achievementName}
                      </td>
                      <td className="py-3 px-3 font-semibold text-indigo-700">{row.category}</td>
                      <td className="py-3 px-3 text-center font-bold">
                        {formatInt(row.earnedUsers)}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-emerald-700">
                        {row.reward}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-center font-bold">
                        {row.completionPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : tableTab === 'progression' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase">
                    <th className="py-3 pl-5 pr-2">#</th>
                    <th className="py-3 px-3">User ID</th>
                    <th className="py-3 px-3">User Name</th>
                    <th className="py-3 px-3">From Rank</th>
                    <th className="py-3 px-3">To Rank</th>
                    <th className="py-3 pl-3 pr-5">Upgraded On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[12px]">
                  {paginatedRows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-3 pl-5 pr-2 font-bold text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-3 font-extrabold text-indigo-700">{row.userId}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 group-hover/row:text-indigo-700">
                        {row.userName}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-600">{row.fromRank}</td>
                      <td className="py-3 px-3 font-extrabold text-emerald-700">{row.toRank}</td>
                      <td className="py-3 pl-3 pr-5 text-slate-600">{row.upgradedOn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase">
                    <th className="py-3 pl-5 pr-2">#</th>
                    <th className="py-3 px-3">User ID</th>
                    <th className="py-3 px-3">User Name</th>
                    <th className="py-3 px-3">Achievement</th>
                    <th className="py-3 px-3">Reward</th>
                    <th className="py-3 pl-3 pr-5">Earned On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[12px]">
                  {paginatedRows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-3 pl-5 pr-2 font-bold text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-3 font-extrabold text-indigo-700">{row.userId}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 group-hover/row:text-indigo-700">
                        {row.userName}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-800">{row.achievement}</td>
                      <td className="py-3 px-3 font-bold text-emerald-700">{row.reward}</td>
                      <td className="py-3 pl-3 pr-5 text-slate-600">{row.earnedOn}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Mobile Stacked Cards */}
          <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row, idx) => {
                if (tableTab === 'ranked') {
                  const rankCfg = RANK_BADGE[row.currentRank] || RANK_BADGE.Member;
                  const RankIcon = rankCfg.Icon;
                  return (
                    <div
                      key={row.userId}
                      className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[13px] font-black text-slate-900 truncate">
                            {row.userName}
                          </p>
                          <p className="text-[11px] font-bold text-indigo-600">{row.userId}</p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${rankCfg.cls}`}
                        >
                          <RankIcon className="w-3 h-3" />
                          <span>{row.currentRank}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <div className="flex-1 h-2 rounded-full bg-indigo-100/80 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-linear-to-r from-indigo-500 to-violet-500"
                            style={{ width: `${row.progressPct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                          {row.progressPct}% → {row.nextRank}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10.5px] text-slate-500 pt-1 border-t border-slate-100">
                        <span>Achieved: {row.achievedOn}</span>
                        <span>
                          Achievements: <strong className="text-slate-800">{row.achievementsEarned}</strong>
                        </span>
                      </div>
                    </div>
                  );
                }

                if (tableTab === 'achievements') {
                  return (
                    <div
                      key={row.id}
                      className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-black text-slate-900">{row.achievementName}</p>
                        <span className="text-[11px] font-bold text-indigo-700">{row.category}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-100 tabular-nums">
                        <span>Earned: <strong>{formatInt(row.earnedUsers)}</strong></span>
                        <span className="font-bold text-emerald-700">{row.reward} ({row.completionPct}%)</span>
                      </div>
                    </div>
                  );
                }

                if (tableTab === 'progression') {
                  return (
                    <div
                      key={row.id || idx}
                      className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-black text-slate-900">{row.userName}</p>
                        <span className="text-[11px] font-bold text-indigo-600">{row.userId}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-100">
                        <span>{row.fromRank} → <strong className="text-emerald-700">{row.toRank}</strong></span>
                        <span className="text-slate-400">{row.upgradedOn}</span>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={row.id || idx}
                    className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-black text-slate-900">{row.userName}</p>
                      <span className="text-[11px] font-bold text-emerald-700">{row.reward}</span>
                    </div>
                    <p className="text-[11px] text-slate-700 font-semibold">{row.achievement}</p>
                    <p className="text-[10.5px] text-slate-400 pt-1 border-t border-slate-100">
                      {row.userId} • {row.earnedOn}
                    </p>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
                No records match your selected filters.
              </div>
            )}
          </div>

          {/* Pagination Footer */}
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40">
            <p className="text-[11.5px] font-semibold text-slate-500">
              Showing {startRow} – {endRow} of {activeRows.length} records
            </p>

            <div className="flex items-center gap-2 flex-wrap justify-center">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:border-indigo-300 text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  aria-label="Previous Page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                {pageNumbers.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    className={`w-7 h-7 rounded-lg text-[11.5px] font-bold inline-flex items-center justify-center border cursor-pointer ${
                      num === safePage
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                    }`}
                  >
                    {num}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:border-indigo-300 text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                  aria-label="Next Page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <CustomSelect
                options={PAGE_SIZE_OPTIONS}
                value={pageSize}
                onChange={(val) => {
                  setPageSize(Number(val));
                  setPage(1);
                }}
                placement="up"
                buttonClassName="h-[30px] flex items-center justify-between gap-1.5 px-2.5 rounded-lg border border-slate-200 bg-white text-[11px] font-bold text-slate-700 cursor-pointer min-w-[88px]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
