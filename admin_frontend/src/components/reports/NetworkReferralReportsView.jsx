import React, { useState, useMemo } from 'react';
import {
  Network,
  Share2,
  Users,
  UserPlus,
  Clock,
  TrendingUp,
  Trophy,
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
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  Layers,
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

const PACKAGE_OPTIONS = [
  { label: 'All Packages', value: 'all' },
  { label: 'Starter', value: 'Starter' },
  { label: 'Growth', value: 'Growth' },
  { label: 'Professional', value: 'Professional' },
  { label: 'Premium', value: 'Premium' },
];

const LEVEL_OPTIONS = [
  { label: 'All Levels', value: 'all' },
  { label: 'Level 1', value: 'Level 1' },
  { label: 'Level 2', value: 'Level 2' },
];

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Active', value: 'Active' },
  { label: 'Pending', value: 'Pending' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10 / page', value: 10 },
  { label: '5 / page', value: 5 },
  { label: '25 / page', value: 25 },
];

const RANGE_SCALE = {
  last_30_days: 1,
  last_7_days: 0.25,
  last_90_days: 2.75,
};

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');

const splitDateTime = (value = '') => {
  const parts = String(value).split(',');
  if (parts.length >= 2) {
    return {
      date: parts[0].trim(),
      time: parts.slice(1).join(',').trim(),
    };
  }
  return { date: String(value), time: '' };
};

const CustomTrendTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 space-y-1">
      <p className="text-[11px] font-semibold text-slate-300">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-3.5 text-[11.5px]">
          <span className="flex items-center gap-1.5 text-slate-200">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}
          </span>
          <span className="font-black text-white tabular-nums">{formatInt(entry.value)}</span>
        </div>
      ))}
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

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 text-[11.5px]">
      <p className="font-semibold text-slate-300">{label}</p>
      <p className="font-black mt-0.5 tabular-nums">{formatInt(payload[0]?.value)} referrals</p>
    </div>
  );
};

export default function NetworkReferralReportsView({ data = {}, onToast }) {
  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'last_30_days',
    packageName: 'all',
    level: 'all',
    status: 'all',
    sponsor: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'last_30_days',
    packageName: 'all',
    level: 'all',
    status: 'all',
    sponsor: '',
  });
  const [granularity, setGranularity] = useState('daily');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [visibleSeries, setVisibleSeries] = useState({
    level1: true,
    level2: true,
  });

  const base = data?.last_30_days || {};
  const baseKpis = base.kpis || {};
  const baseLevelDist = base.levelDistribution || [];
  const basePkgReferrals = base.packageReferrals || [];
  const baseReferrals = base.referrals || [];

  const rangeFactor = RANGE_SCALE[appliedFilters.dateRange] ?? 1;
  const pkgMatch =
    appliedFilters.packageName !== 'all'
      ? basePkgReferrals.find((p) => p.name === appliedFilters.packageName)
      : null;
  const pkgFactor = pkgMatch ? pkgMatch.count / 4326 : 1;
  const totalFactor = rangeFactor * pkgFactor;

  const kpis = useMemo(() => {
    const level1Referrals =
      appliedFilters.level === 'Level 2'
        ? 0
        : Math.round(Number(baseKpis.level1Referrals ?? 2874) * totalFactor);
    const level2Referrals =
      appliedFilters.level === 'Level 1'
        ? 0
        : Math.round(Number(baseKpis.level2Referrals ?? 1452) * totalFactor);
    const totalReferrals =
      appliedFilters.level === 'all' && pkgFactor === 1 && rangeFactor === 1
        ? Number(baseKpis.totalReferrals ?? 4326)
        : level1Referrals + level2Referrals;
    const activeReferrals = Math.round(totalReferrals * 0.9205);
    const pendingReferrals = Math.max(0, totalReferrals - activeReferrals);
    const compareLabel =
      appliedFilters.dateRange === 'last_7_days'
        ? 'vs prev. 7 days'
        : appliedFilters.dateRange === 'last_90_days'
        ? 'vs prev. 90 days'
        : 'vs prev. 30 days';

    return {
      totalReferrals,
      totalGrowthPct: baseKpis.totalGrowthPct ?? 18.4,
      level1Referrals,
      level1GrowthPct: baseKpis.level1GrowthPct ?? 17.9,
      level2Referrals,
      level2GrowthPct: baseKpis.level2GrowthPct ?? 19.7,
      activeReferrals,
      activeSharePct: totalReferrals ? ((activeReferrals / totalReferrals) * 100).toFixed(1) : '0.0',
      pendingReferrals,
      pendingSharePct: totalReferrals
        ? ((pendingReferrals / totalReferrals) * 100).toFixed(1)
        : '0.0',
      networkSize: totalReferrals,
      networkGrowthPct: baseKpis.networkGrowthPct ?? 18.4,
      topSponsorId: baseKpis.topSponsorId || 'EV100458',
      topSponsorCount: Math.max(1, Math.round(Number(baseKpis.topSponsorCount ?? 142) * rangeFactor)),
      avgReferralsPerUser: baseKpis.avgReferralsPerUser ?? 3.36,
      activationRatePct: baseKpis.activationRatePct ?? 92.1,
      compareLabel,
    };
  }, [baseKpis, totalFactor, pkgFactor, rangeFactor, appliedFilters.level, appliedFilters.dateRange]);

  const levelDistItems = useMemo(() => {
    const items = baseLevelDist.map((item) => ({
      ...item,
      count: item.name === 'Level 1' ? kpis.level1Referrals : kpis.level2Referrals,
    }));
    const sum = items.reduce((s, i) => s + i.count, 0) || 1;
    return items.map((item) => ({
      ...item,
      pct:
        appliedFilters.level === 'all' && pkgFactor === 1 && rangeFactor === 1
          ? item.pct
          : Number(((item.count / sum) * 100).toFixed(1)),
    }));
  }, [baseLevelDist, kpis.level1Referrals, kpis.level2Referrals, appliedFilters.level, pkgFactor, rangeFactor]);

  const packageBarItems = useMemo(() => {
    const list =
      appliedFilters.packageName === 'all'
        ? basePkgReferrals
        : basePkgReferrals.filter((p) => p.name === appliedFilters.packageName);
    return list.map((p) => ({
      ...p,
      count: Math.max(1, Math.round(p.count * rangeFactor)),
    }));
  }, [basePkgReferrals, appliedFilters.packageName, rangeFactor]);

  const chartData = useMemo(() => {
    const raw = base.trends?.[granularity] || [];
    const sliced =
      granularity === 'daily' && appliedFilters.dateRange === 'last_7_days' ? raw.slice(-7) : raw;
    return sliced.map((pt) => ({
      ...pt,
      level1: Math.round(pt.level1 * pkgFactor * (granularity === 'daily' ? 1 : rangeFactor)),
      level2: Math.round(pt.level2 * pkgFactor * (granularity === 'daily' ? 1 : rangeFactor)),
    }));
  }, [base.trends, granularity, appliedFilters.dateRange, pkgFactor, rangeFactor]);

  const filteredReferrals = useMemo(() => {
    const sponsorQ = appliedFilters.sponsor.trim().toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    return baseReferrals.filter((r) => {
      if (appliedFilters.packageName !== 'all' && r.packageName !== appliedFilters.packageName) {
        return false;
      }
      if (appliedFilters.level !== 'all' && r.referralLevel !== appliedFilters.level) {
        return false;
      }
      if (appliedFilters.status !== 'all' && r.status !== appliedFilters.status) {
        return false;
      }
      if (sponsorQ) {
        const hitSponsor =
          r.sponsorId.toLowerCase().includes(sponsorQ) ||
          r.sponsorName.toLowerCase().includes(sponsorQ);
        if (!hitSponsor) return false;
      }
      if (q) {
        const hitSearch =
          r.userId.toLowerCase().includes(q) ||
          r.userName.toLowerCase().includes(q) ||
          (r.email || '').toLowerCase().includes(q) ||
          r.sponsorId.toLowerCase().includes(q) ||
          r.sponsorName.toLowerCase().includes(q);
        if (!hitSearch) return false;
      }
      return true;
    });
  }, [baseReferrals, appliedFilters, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredReferrals.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredReferrals.slice(start, start + pageSize);
  }, [filteredReferrals, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied Network & Referral report filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'last_30_days',
      packageName: 'all',
      level: 'all',
      status: 'all',
      sponsor: '',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setSearchQuery('');
    setPage(1);
  };

  const handleExport = async (format) => {
    setExportMenuOpen(false);
    try {
      if (format === 'Excel') {
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet('Referral Details');
        ws.columns = [
          { header: '#', key: 'id', width: 8 },
          { header: 'User ID', key: 'userId', width: 12 },
          { header: 'User Name', key: 'userName', width: 18 },
          { header: 'Sponsor ID', key: 'sponsorId', width: 12 },
          { header: 'Sponsor Name', key: 'sponsorName', width: 18 },
          { header: 'Referral Level', key: 'referralLevel', width: 14 },
          { header: 'Total Referrals', key: 'totalReferrals', width: 15 },
          { header: 'Active Referrals', key: 'activeReferrals', width: 15 },
          { header: 'Pending Referrals', key: 'pendingReferrals', width: 16 },
          { header: 'Package', key: 'packageName', width: 14 },
          { header: 'Registration Date', key: 'registrationDate', width: 22 },
        ];
        ws.getRow(1).font = { bold: true };
        filteredReferrals.forEach((r, idx) => ws.addRow({ ...r, id: idx + 1 }));
        const buf = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Network_Referral_Report.xlsx';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const headers = [
          '#',
          'User ID',
          'User Name',
          'Sponsor ID',
          'Sponsor Name',
          'Referral Level',
          'Total Referrals',
          'Active Referrals',
          'Pending Referrals',
          'Package',
          'Registration Date',
        ];
        const csv = [
          headers.join(','),
          ...filteredReferrals.map((r, idx) =>
            [
              idx + 1,
              r.userId,
              r.userName,
              r.sponsorId,
              r.sponsorName,
              r.referralLevel,
              r.totalReferrals,
              r.activeReferrals,
              r.pendingReferrals,
              r.packageName,
              r.registrationDate,
            ]
              .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
              .join(',')
          ),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Network_Referral_Report.csv';
        a.click();
        URL.revokeObjectURL(url);
      }
      onToast?.(
        'success',
        `Exported ${filteredReferrals.length} referral record(s) as ${format}.`
      );
    } catch {
      onToast?.('info', 'Unable to export report right now.');
    }
  };

  const primaryCards = [
    {
      id: 'total-referrals',
      label: 'Total Referrals',
      value: formatInt(kpis.totalReferrals),
      sub: `▲ +${Number(kpis.totalGrowthPct).toFixed(1)}% ${kpis.compareLabel}`,
      subCls: 'text-emerald-600',
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'level1-referrals',
      label: 'Direct Referrals (Level 1)',
      value: formatInt(kpis.level1Referrals),
      sub: `▲ +${Number(kpis.level1GrowthPct).toFixed(1)}%`,
      subCls: 'text-emerald-600',
      Icon: UserPlus,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'level2-referrals',
      label: 'Level 2 Referrals',
      value: formatInt(kpis.level2Referrals),
      sub: `▲ +${Number(kpis.level2GrowthPct).toFixed(1)}%`,
      subCls: 'text-emerald-600',
      Icon: Share2,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'active-referrals',
      label: 'Active Referrals',
      value: formatInt(kpis.activeReferrals),
      sub: `(${kpis.activeSharePct}%)`,
      subCls: 'text-slate-500',
      Icon: Users,
      iconCls: 'bg-slate-100 text-slate-600',
      flareColor: 'bg-slate-400/14',
    },
    {
      id: 'pending-referrals',
      label: 'Pending Referrals',
      value: formatInt(kpis.pendingReferrals),
      sub: `(${kpis.pendingSharePct}%)`,
      subCls: 'text-slate-500',
      Icon: Clock,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
  ];

  const secondaryCards = [
    {
      id: 'network-size',
      label: 'Network Size (Up to Level 2)',
      value: formatInt(kpis.networkSize),
      valueCls: 'text-slate-900 group-hover:text-indigo-950',
      sub: null,
      Icon: Share2,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'network-growth',
      label: 'Network Growth',
      value: `+${Number(kpis.networkGrowthPct).toFixed(1)}%`,
      valueCls: 'text-emerald-600 group-hover:text-emerald-700',
      sub: 'vs previous 30 days',
      subCls: 'text-emerald-600',
      Icon: TrendingUp,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'top-sponsor',
      label: 'Top Sponsor',
      value: kpis.topSponsorId,
      valueCls: 'text-slate-900 group-hover:text-indigo-950',
      sub: `(${kpis.topSponsorCount} Referrals)`,
      subCls: 'text-slate-500',
      Icon: Trophy,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'avg-referrals',
      label: 'Avg. Referrals per User',
      value: String(kpis.avgReferralsPerUser),
      valueCls: 'text-slate-900 group-hover:text-indigo-950',
      sub: null,
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'activation-rate',
      label: 'Activation Rate',
      value: `${kpis.activationRatePct}%`,
      valueCls: 'text-slate-900 group-hover:text-indigo-950',
      sub: null,
      Icon: CheckCircle2,
      iconCls: 'bg-purple-50 text-purple-600',
      flareColor: 'bg-purple-400/12',
    },
  ];

  const startRow = filteredReferrals.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, filteredReferrals.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const donutTotal = levelDistItems.reduce((s, i) => s + i.count, 0);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
              Network &amp; Referral Reports
            </h1>
            <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
              Analyze referral performance, network growth, level distribution and sponsor activity.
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
          <div className="sm:col-span-2 lg:col-span-2 xl:w-[265px] xl:shrink-0">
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

          <div className="lg:col-span-1 xl:w-[138px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Package</label>
            <CustomSelect
              options={PACKAGE_OPTIONS}
              value={draftFilters.packageName}
              onChange={(val) => setDraftFilters((p) => ({ ...p, packageName: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:col-span-1 xl:w-[128px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Referral Level
            </label>
            <CustomSelect
              options={LEVEL_OPTIONS}
              value={draftFilters.level}
              onChange={(val) => setDraftFilters((p) => ({ ...p, level: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:col-span-1 xl:w-[120px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">User Status</label>
            <CustomSelect
              options={STATUS_OPTIONS}
              value={draftFilters.status}
              onChange={(val) => setDraftFilters((p) => ({ ...p, status: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4 xl:flex-1 xl:min-w-[175px]">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Sponsor</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.sponsor}
                onChange={(e) => setDraftFilters((p) => ({ ...p, sponsor: e.target.value }))}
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

      {/* Row 1: 5 Primary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-3.5 items-stretch">
        {primaryCards.map((card) => {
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
                <h3 className="text-[19px] sm:text-[21px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums">
                  {card.value}
                </h3>
                <p className={`text-[10.5px] font-bold mt-0.5 truncate tabular-nums ${card.subCls}`}>
                  {card.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Referral Trend + Referral Level Distribution + Referrals by Package */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Referral Trend */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
                Referral Trend
              </h3>
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-200/90 bg-slate-50/70 p-0.5">
              {[
                { id: 'daily', label: 'Daily' },
                { id: 'weekly', label: 'Weekly' },
                { id: 'monthly', label: 'Monthly' },
              ].map((opt) => {
                const active = granularity === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGranularity(opt.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-indigo-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative z-10 h-[195px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="netLvl1Grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="netLvl2Grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={16}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTrendTooltip />} />
                {visibleSeries.level1 && (
                  <Area
                    type="monotone"
                    dataKey="level1"
                    name="Level 1 Referrals"
                    stroke="#7C3AED"
                    strokeWidth={2}
                    fill="url(#netLvl1Grad)"
                    dot={{ r: 2, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 1.5 }}
                  />
                )}
                {visibleSeries.level2 && (
                  <Area
                    type="monotone"
                    dataKey="level2"
                    name="Level 2 Referrals"
                    stroke="#22C55E"
                    strokeWidth={2}
                    fill="url(#netLvl2Grad)"
                    dot={{ r: 2, fill: '#FFFFFF', stroke: '#22C55E', strokeWidth: 1.5 }}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="relative z-10 flex items-center justify-center gap-4 pt-2 border-t border-slate-100 mt-1">
            {[
              { key: 'level1', label: 'Level 1 Referrals', color: '#7C3AED' },
              { key: 'level2', label: 'Level 2 Referrals', color: '#22C55E' },
            ].map((s) => {
              const active = visibleSeries[s.key];
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() =>
                    setVisibleSeries((p) => {
                      const next = { ...p, [s.key]: !p[s.key] };
                      if (!next.level1 && !next.level2) return p;
                      return next;
                    })
                  }
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold cursor-pointer transition-opacity ${
                    active ? 'text-slate-700' : 'text-slate-400 opacity-50'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Middle: Referral Level Distribution */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-40 h-40 bg-violet-400/8 rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <PieChartIcon className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Referral Level Distribution
            </h3>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 my-auto">
            <div className="relative w-[144px] h-[144px] shrink-0 flex items-center justify-center">
              <PieChart width={144} height={144}>
                <Pie
                  data={
                    donutTotal > 0
                      ? levelDistItems.filter((i) => i.count > 0)
                      : [{ name: 'Empty', count: 1, pct: 100, color: '#E2E8F0' }]
                  }
                  cx={72}
                  cy={72}
                  innerRadius={45}
                  outerRadius={65}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="count"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {(donutTotal > 0
                    ? levelDistItems.filter((i) => i.count > 0)
                    : [{ color: '#E2E8F0' }]
                  ).map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomDonutTooltip />} />
              </PieChart>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-[17px] font-black text-slate-900 leading-tight tabular-nums">
                  {formatInt(donutTotal)}
                </span>
                <span className="text-[10px] font-bold text-slate-500">Total Referrals</span>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full space-y-2">
              {levelDistItems.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 text-[12px] px-1.5 py-1 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <span className="flex items-center gap-2 font-bold text-slate-700">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <div className="flex items-center gap-2 tabular-nums">
                    <span className="font-black text-slate-900">{formatInt(item.count)}</span>
                    <span className="text-slate-500 font-semibold text-[11px]">
                      {Number(item.pct).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Referrals by Package */}
        <div className="lg:col-span-3 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-400/8 rounded-full blur-[50px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Referrals by Package
            </h3>
          </div>

          <div className="relative z-10 h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={packageBarItems}
                margin={{ top: 20, right: 6, left: -18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 10, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatInt(v)}
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomBarTooltip />} />
                <Bar dataKey="count" fill="#9B72F8" radius={[6, 6, 0, 0]} maxBarSize={38}>
                  <LabelList
                    dataKey="count"
                    position="top"
                    formatter={(v) => formatInt(v)}
                    style={{ fill: '#1E1B4B', fontSize: '10px', fontWeight: 800 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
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
                <h3
                  className={`text-[18px] sm:text-[20px] font-black tracking-tight leading-tight mt-0.5 transition-colors tabular-nums truncate ${card.valueCls}`}
                >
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

      {/* Row 4: Referral Details Table & Mobile Cards */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Header Bar */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
              Referral Details
            </h3>
          </div>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial sm:justify-end">
            <div className="relative flex-1 sm:w-[270px]">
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

            <button
              type="button"
              onClick={handleReset}
              className="w-[34px] h-[34px] rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              title="Reset Filters"
            >
              <Filter className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="relative z-10 hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                <th className="py-3 pl-4 pr-1.5 whitespace-nowrap">#</th>
                <th className="py-3 px-2 whitespace-nowrap">User ID</th>
                <th className="py-3 px-2 whitespace-nowrap">User Name</th>
                <th className="py-3 px-2 whitespace-nowrap">Sponsor ID</th>
                <th className="py-3 px-2 whitespace-nowrap">Sponsor Name</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Referral Level</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Total Referrals</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Active Referrals</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Pending Referrals</th>
                <th className="py-3 px-2 whitespace-nowrap">Package</th>
                <th className="py-3 pl-2 pr-4 whitespace-nowrap">Registration Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
              {paginatedRows.length > 0 ? (
                paginatedRows.map((row, idx) => {
                  const dt = splitDateTime(row.registrationDate);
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
                      <td className="py-2.5 px-2 font-bold text-slate-700 whitespace-nowrap tabular-nums">
                        {row.sponsorId}
                      </td>
                      <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                        {row.sponsorName}
                      </td>
                      <td className="py-2.5 px-2 text-center font-bold text-indigo-700 whitespace-nowrap">
                        {row.referralLevel}
                      </td>
                      <td className="py-2.5 px-2 text-center font-extrabold text-slate-900 tabular-nums">
                        {row.totalReferrals}
                      </td>
                      <td className="py-2.5 px-2 text-center font-bold text-emerald-700 tabular-nums">
                        {row.activeReferrals}
                      </td>
                      <td className="py-2.5 px-2 text-center font-semibold text-slate-700 tabular-nums">
                        {row.pendingReferrals}
                      </td>
                      <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                        {row.packageName}
                      </td>
                      <td className="py-2.5 pl-2 pr-4 font-medium text-slate-600 whitespace-nowrap leading-tight">
                        <div className="text-[11px] font-semibold text-slate-700">{dt.date}</div>
                        {dt.time && (
                          <div className="text-[10px] text-slate-400 mt-0.5">{dt.time}</div>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-slate-400 font-semibold">
                    No referral records match your selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
          {paginatedRows.length > 0 ? (
            paginatedRows.map((row) => (
              <div
                key={row.userId}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-black text-slate-900 truncate">
                      {row.userName}
                    </p>
                    <p className="text-[11px] font-bold text-indigo-600">
                      {row.userId} • {row.packageName}
                    </p>
                  </div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shrink-0">
                    {row.referralLevel}
                  </span>
                </div>

                <p className="text-[11px] text-slate-600">
                  Sponsor: <strong className="text-slate-800">{row.sponsorName}</strong> (
                  {row.sponsorId})
                </p>

                <div className="grid grid-cols-3 gap-2 text-[11px] pt-1.5 border-t border-slate-100 tabular-nums">
                  <div>
                    <p className="text-slate-400 font-semibold">Total</p>
                    <p className="font-black text-slate-900">{row.totalReferrals}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold">Active</p>
                    <p className="font-black text-emerald-700">{row.activeReferrals}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold">Pending</p>
                    <p className="font-black text-amber-600">{row.pendingReferrals}</p>
                  </div>
                </div>

                <div className="text-[10.5px] text-slate-400 font-medium pt-1 border-t border-slate-100">
                  Registered: {row.registrationDate}
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
              No referral records match your selected filters.
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40">
          <p className="text-[11.5px] font-semibold text-slate-500">
            Showing {startRow} – {endRow} of {filteredReferrals.length} referrals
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
  );
}
