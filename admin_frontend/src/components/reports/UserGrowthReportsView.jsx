import React, { useState, useMemo } from 'react';
import {
  Users,
  UserPlus,
  CheckCircle2,
  UserMinus,
  UserX,
  TrendingUp,
  Calendar,
  Zap,
  Search,
  RotateCcw,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileType2,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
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
  { label: 'Basic', value: 'Basic' },
  { label: 'Pro', value: 'Pro' },
  { label: 'Premium', value: 'Premium' },
  { label: 'Diamond', value: 'Diamond' },
];

const RANK_OPTIONS = [
  { label: 'All Ranks', value: 'all' },
  { label: 'Member', value: 'Member' },
  { label: 'Bronze', value: 'Bronze' },
  { label: 'Silver', value: 'Silver' },
  { label: 'Gold', value: 'Gold' },
  { label: 'Platinum', value: 'Platinum' },
];

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Active', value: 'Active' },
  { label: 'Inactive', value: 'Inactive' },
  { label: 'Pending KYC', value: 'Pending' },
  { label: 'Blocked', value: 'Blocked' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '5 / page', value: 5 },
  { label: '10 / page', value: 10 },
  { label: '15 / page', value: 15 },
  { label: '30 / page', value: 30 },
];

const SCALE_MAP = {
  last_30_days: 1,
  last_7_days: 0.25,
  last_90_days: 2.75,
};

const PKG_SCALE = {
  all: 1,
  Basic: 0.34,
  Pro: 0.32,
  Premium: 0.22,
  Diamond: 0.12,
};

const RANK_SCALE = {
  all: 1,
  Member: 0.38,
  Bronze: 0.24,
  Silver: 0.18,
  Gold: 0.12,
  Platinum: 0.08,
};

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');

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

export default function UserGrowthReportsView({ data = {}, onToast }) {
  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'last_30_days',
    packageName: 'all',
    rank: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'last_30_days',
    packageName: 'all',
    rank: 'all',
    status: 'all',
  });
  const [granularity, setGranularity] = useState('daily');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [visibleSeries, setVisibleSeries] = useState({
    registrations: true,
    activations: true,
  });

  const base = data?.last_30_days || {};
  const baseKpis = base.kpis || {};
  const baseDist = base.distribution || [];
  const baseRecords = base.records || [];
  const factor =
    (PKG_SCALE[appliedFilters.packageName] ?? 1) * (RANK_SCALE[appliedFilters.rank] ?? 1);
  const rangeFactor = SCALE_MAP[appliedFilters.dateRange] ?? 1;

  const kpis = useMemo(() => {
    const scaleCount = (val) => Math.max(0, Math.round(Number(val || 0) * factor));
    const totalUsers = scaleCount(baseKpis.totalUsers ?? 12846);
    const newReg = Math.max(
      1,
      Math.round(Number(baseKpis.newRegistrations ?? 1438) * factor * rangeFactor)
    );
    const activeUsers = scaleCount(baseKpis.activeUsers ?? 11926);
    const inactiveUsers = scaleCount(baseKpis.inactiveUsers ?? 580);
    const blockedUsers = scaleCount(baseKpis.blockedUsers ?? 72);
    const daysDivisor =
      appliedFilters.dateRange === 'last_7_days'
        ? 7
        : appliedFilters.dateRange === 'last_90_days'
        ? 90
        : 30;
    const avgReg = Math.max(1, Math.round(newReg / daysDivisor));
    const avgAct = Math.max(
      1,
      Math.round(((avgReg * Number(baseKpis.activationRatePct ?? 90.6)) / 100) * 0.94)
    );

    return {
      totalUsers,
      totalUsersGrowthPct: baseKpis.totalUsersGrowthPct ?? 12.8,
      newRegistrations: newReg,
      newRegistrationsGrowthPct: baseKpis.newRegistrationsGrowthPct ?? 18.4,
      activeUsers,
      activeUsersGrowthPct: baseKpis.activeUsersGrowthPct ?? 11.9,
      inactiveUsers,
      inactiveUsersGrowthPct: baseKpis.inactiveUsersGrowthPct ?? -4.7,
      blockedUsers,
      blockedUsersGrowthPct: baseKpis.blockedUsersGrowthPct ?? -1.4,
      registrationGrowthPct: baseKpis.registrationGrowthPct ?? 12.8,
      activationRatePct: baseKpis.activationRatePct ?? 90.6,
      activationRateRatio:
        factor === 1
          ? baseKpis.activationRateRatio || '11,926 of 13,164'
          : `${formatInt(activeUsers)} of ${formatInt(totalUsers)}`,
      avgDailyRegistrations: factor === 1 && rangeFactor === 1 ? 47 : avgReg,
      avgDailyActivations: factor === 1 && rangeFactor === 1 ? 40 : avgAct,
      compareLabel:
        appliedFilters.dateRange === 'last_7_days'
          ? 'vs prev. 7 days'
          : appliedFilters.dateRange === 'last_90_days'
          ? 'vs prev. 90 days'
          : 'vs prev. 30 days',
    };
  }, [baseKpis, factor, rangeFactor, appliedFilters.dateRange]);

  const distributionItems = useMemo(() => {
    const raw = baseDist.map((item) => {
      const count = Math.max(0, Math.round(Number(item.count || 0) * factor));
      return { ...item, count };
    });
    const sum = raw.reduce((s, i) => s + i.count, 0) || 1;
    return raw.map((item) => ({
      ...item,
      pct: factor === 1 ? item.pct : Number(((item.count / sum) * 100).toFixed(1)),
    }));
  }, [baseDist, factor]);

  const chartData = useMemo(() => {
    const series = base.trends?.[granularity] || [];
    const sliced =
      granularity === 'daily' && appliedFilters.dateRange === 'last_7_days'
        ? series.slice(-7)
        : series;
    return sliced.map((pt) => ({
      ...pt,
      registrations: Math.max(1, Math.round(pt.registrations * factor)),
      activations: Math.max(1, Math.round(pt.activations * factor)),
    }));
  }, [base.trends, granularity, appliedFilters.dateRange, factor]);

  const filteredRecords = useMemo(() => {
    const sliceLimit = appliedFilters.dateRange === 'last_7_days' ? 7 : baseRecords.length;
    const baseSlice = baseRecords.slice(0, sliceLimit).map((row) => ({
      ...row,
      newRegistrations: Math.max(1, Math.round(row.newRegistrations * factor)),
      activations: Math.max(1, Math.round(row.activations * factor)),
      totalUsers: Math.max(1, Math.round(row.totalUsers * factor)),
      activeUsers: Math.max(1, Math.round(row.activeUsers * factor)),
      inactiveUsers: Math.max(0, Math.round(row.inactiveUsers * factor)),
      blockedUsers: Math.max(0, Math.round(row.blockedUsers * factor)),
      pendingKyc: Math.max(0, Math.round(row.pendingKyc * factor)),
    }));
    const q = searchQuery.trim().toLowerCase();
    if (!q) return baseSlice;
    return baseSlice.filter(
      (r) =>
        r.date.toLowerCase().includes(q) ||
        String(r.totalUsers).includes(q) ||
        String(r.newRegistrations).includes(q)
    );
  }, [baseRecords, appliedFilters.dateRange, factor, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRecords = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied User & Growth report filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'last_30_days',
      packageName: 'all',
      rank: 'all',
      status: 'all',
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
        const ws = wb.addWorksheet('User Growth Details');
        ws.columns = [
          { header: '#', key: 'id', width: 8 },
          { header: 'Date', key: 'date', width: 16 },
          { header: 'New Registrations', key: 'newRegistrations', width: 18 },
          { header: 'Activations', key: 'activations', width: 15 },
          { header: 'Total Users (Cumulative)', key: 'totalUsers', width: 22 },
          { header: 'Active Users', key: 'activeUsers', width: 16 },
          { header: 'Inactive Users', key: 'inactiveUsers', width: 16 },
          { header: 'Blocked Users', key: 'blockedUsers', width: 16 },
          { header: 'Pending KYC', key: 'pendingKyc', width: 14 },
        ];
        ws.getRow(1).font = { bold: true };
        filteredRecords.forEach((r, idx) => ws.addRow({ ...r, id: idx + 1 }));
        const buf = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'User_Growth_Report.xlsx';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const headers = [
          '#',
          'Date',
          'New Registrations',
          'Activations',
          'Total Users (Cumulative)',
          'Active Users',
          'Inactive Users',
          'Blocked Users',
          'Pending KYC',
        ];
        const csv = [
          headers.join(','),
          ...filteredRecords.map((r, idx) =>
            [
              idx + 1,
              r.date,
              r.newRegistrations,
              r.activations,
              r.totalUsers,
              r.activeUsers,
              r.inactiveUsers,
              r.blockedUsers,
              r.pendingKyc,
            ].join(',')
          ),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'User_Growth_Report.csv';
        a.click();
        URL.revokeObjectURL(url);
      }
      onToast?.('success', `Exported ${filteredRecords.length} growth record(s) as ${format}.`);
    } catch {
      onToast?.('info', 'Unable to export report right now.');
    }
  };

  const primaryCards = [
    {
      id: 'total-users',
      label: 'Total Users',
      value: formatInt(kpis.totalUsers),
      growth: `+${Number(kpis.totalUsersGrowthPct).toFixed(1)}%`,
      sub: kpis.compareLabel,
      positive: true,
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'new-registrations',
      label: 'New Registrations',
      value: formatInt(kpis.newRegistrations),
      growth: `+${Number(kpis.newRegistrationsGrowthPct).toFixed(1)}%`,
      positive: true,
      Icon: UserPlus,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'active-users',
      label: 'Active Users',
      value: formatInt(kpis.activeUsers),
      growth: `+${Number(kpis.activeUsersGrowthPct).toFixed(1)}%`,
      positive: true,
      Icon: CheckCircle2,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'inactive-users',
      label: 'Inactive Users',
      value: formatInt(kpis.inactiveUsers),
      growth: `${Number(kpis.inactiveUsersGrowthPct).toFixed(1)}%`,
      positive: false,
      Icon: UserMinus,
      iconCls: 'bg-slate-100 text-slate-600',
      flareColor: 'bg-slate-400/14',
    },
    {
      id: 'blocked-users',
      label: 'Blocked Users',
      value: formatInt(kpis.blockedUsers),
      growth: `${Number(kpis.blockedUsersGrowthPct).toFixed(1)}%`,
      positive: false,
      Icon: UserX,
      iconCls: 'bg-rose-50 text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
  ];

  const secondaryCards = [
    {
      id: 'reg-growth',
      label: 'Registration Growth',
      value: `+${Number(kpis.registrationGrowthPct).toFixed(1)}%`,
      valueCls: 'text-emerald-600 group-hover:text-emerald-700',
      sub: 'vs previous 30 days',
      subCls: 'text-emerald-600',
      Icon: TrendingUp,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'activation-rate',
      label: 'Activation Rate',
      value: `${Number(kpis.activationRatePct).toFixed(1)}%`,
      valueCls: 'text-slate-900 group-hover:text-indigo-950',
      sub: `(${kpis.activationRateRatio})`,
      subCls: 'text-slate-500',
      Icon: CheckCircle2,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'avg-reg',
      label: 'Avg. Daily Registrations',
      value: formatInt(kpis.avgDailyRegistrations),
      valueCls: 'text-slate-900 group-hover:text-indigo-950',
      sub: 'users/day',
      subCls: 'text-slate-500',
      Icon: Calendar,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'avg-act',
      label: 'Avg. Daily Activations',
      value: formatInt(kpis.avgDailyActivations),
      valueCls: 'text-slate-900 group-hover:text-indigo-950',
      sub: 'users/day',
      subCls: 'text-slate-500',
      Icon: Zap,
      iconCls: 'bg-purple-50 text-purple-600',
      flareColor: 'bg-purple-400/12',
    },
  ];

  const startRow = filteredRecords.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, filteredRecords.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const totalDistUsers = distributionItems.reduce((s, i) => s + i.count, 0);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
              User &amp; Growth Reports
            </h1>
            <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
              Analyze user registrations, activation, growth trends and user distribution over time.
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
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-end gap-2.5">
          <div className="sm:col-span-2 lg:flex-1 lg:min-w-[240px]">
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

          <div className="lg:w-[165px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Package</label>
            <CustomSelect
              options={PACKAGE_OPTIONS}
              value={draftFilters.packageName}
              onChange={(val) => setDraftFilters((p) => ({ ...p, packageName: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:w-[155px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Rank</label>
            <CustomSelect
              options={RANK_OPTIONS}
              value={draftFilters.rank}
              onChange={(val) => setDraftFilters((p) => ({ ...p, rank: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:w-[160px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">User Status</label>
            <CustomSelect
              options={STATUS_OPTIONS}
              value={draftFilters.status}
              onChange={(val) => setDraftFilters((p) => ({ ...p, status: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="sm:col-span-2 lg:shrink-0 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2">
            <button
              type="button"
              onClick={handleApply}
              className="h-[36px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Apply</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="h-[36px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 1: 5 KPI Cards */}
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
                <p className="text-[11.5px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[19px] sm:text-[21px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums">
                  {card.value}
                </h3>
                <p className="text-[10.5px] font-bold mt-0.5 flex items-center gap-1 flex-wrap tabular-nums">
                  <span className={card.positive ? 'text-emerald-600' : 'text-rose-500'}>
                    {card.positive ? '▲' : '▼'} {card.growth}
                  </span>
                  {card.sub && <span className="text-slate-400 font-medium">{card.sub}</span>}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Registration & Activation Trend + User Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left Line Chart */}
        <div className="lg:col-span-8 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[15px] sm:text-[16.5px] font-black text-indigo-950 tracking-tight">
                Registration &amp; Activation Trend
              </h3>
            </div>

            {/* Daily / Weekly / Monthly Switch */}
            <div className="inline-flex items-center rounded-xl border border-slate-200/90 bg-slate-50/70 p-0.5 self-start sm:self-auto">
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
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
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

          <div className="relative z-10 h-[215px] sm:h-[235px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="growthRegGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="growthActGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748B', fontSize: 10.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={16}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 10.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTrendTooltip />} />
                {visibleSeries.registrations && (
                  <Area
                    type="monotone"
                    dataKey="registrations"
                    name="Registrations"
                    stroke="#7C3AED"
                    strokeWidth={2.2}
                    fill="url(#growthRegGrad)"
                    dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 1.8 }}
                  />
                )}
                {visibleSeries.activations && (
                  <Area
                    type="monotone"
                    dataKey="activations"
                    name="Activations"
                    stroke="#22C55E"
                    strokeWidth={2.2}
                    fill="url(#growthActGrad)"
                    dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#22C55E', strokeWidth: 1.8 }}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="relative z-10 flex items-center justify-center gap-4 pt-2 border-t border-slate-100 mt-1">
            {[
              { key: 'registrations', label: 'Registrations', color: '#7C3AED' },
              { key: 'activations', label: 'Activations', color: '#22C55E' },
            ].map((s) => {
              const active = visibleSeries[s.key];
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() =>
                    setVisibleSeries((p) => {
                      const next = { ...p, [s.key]: !p[s.key] };
                      if (!next.registrations && !next.activations) return p;
                      return next;
                    })
                  }
                  className={`inline-flex items-center gap-1.5 text-[11.5px] font-bold cursor-pointer transition-opacity ${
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

        {/* Right User Distribution Donut */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-44 h-44 bg-violet-400/8 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <PieChartIcon className="w-4 h-4" />
            </div>
            <h3 className="text-[15px] sm:text-[16.5px] font-black text-indigo-950 tracking-tight">
              User Distribution
            </h3>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 my-auto">
            <div className="relative w-[156px] h-[156px] shrink-0 flex items-center justify-center">
              <PieChart width={156} height={156}>
                <Pie
                  data={distributionItems}
                  cx={78}
                  cy={78}
                  innerRadius={50}
                  outerRadius={70}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="count"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {distributionItems.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomDonutTooltip />} />
              </PieChart>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-[18px] font-black text-slate-900 leading-tight tabular-nums">
                  {formatInt(totalDistUsers)}
                </span>
                <span className="text-[10.5px] font-bold text-slate-500">Total Users</span>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full space-y-1.5">
              {distributionItems.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 text-[12px] px-1.5 py-1 rounded-lg hover:bg-slate-50/90 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-semibold text-slate-700 truncate">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="font-black text-slate-900">{formatInt(item.count)}</span>
                    <span className="text-slate-500 font-semibold text-[11px] w-10 text-right">
                      {Number(item.pct).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: 4 Secondary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-stretch">
        {secondaryCards.map((card) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3.5 h-full"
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
                <p className="text-[11.5px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3
                  className={`text-[19px] sm:text-[21px] font-black tracking-tight leading-tight mt-0.5 transition-colors tabular-nums ${card.valueCls}`}
                >
                  {card.value}
                </h3>
                <p className={`text-[11px] font-bold mt-0.5 ${card.subCls}`}>{card.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 4: User Growth Details Table & Mobile Cards */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Table Header Bar */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
              User Growth Details
            </h3>
          </div>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial sm:justify-end">
            <div className="relative flex-1 sm:w-[255px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by Date, Total or Count..."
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
              <tr className="bg-slate-50/90 border-b border-slate-100 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 pl-5 pr-2 whitespace-nowrap">#</th>
                <th className="py-3 px-3 whitespace-nowrap">Date</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">New Registrations</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Activations</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Total Users (Cumulative)</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Active Users</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Inactive Users</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Blocked Users</th>
                <th className="py-3 pl-3 pr-5 text-center whitespace-nowrap">Pending KYC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35 text-[12px]">
              {paginatedRecords.length > 0 ? (
                paginatedRecords.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                  >
                    <td className="py-3 pl-5 pr-2 font-bold text-slate-500 tabular-nums">
                      {(safePage - 1) * pageSize + idx + 1}
                    </td>
                    <td className="py-3 px-3 font-extrabold text-indigo-950 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                      {row.date}
                    </td>
                    <td className="py-3 px-3 text-center font-extrabold text-slate-800 tabular-nums">
                      {formatInt(row.newRegistrations)}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-800 tabular-nums">
                      {formatInt(row.activations)}
                    </td>
                    <td className="py-3 px-3 text-center font-extrabold text-indigo-950 group-hover/row:text-indigo-700 tabular-nums transition-colors">
                      {formatInt(row.totalUsers)}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-800 tabular-nums">
                      {formatInt(row.activeUsers)}
                    </td>
                    <td className="py-3 px-3 text-center font-semibold text-slate-700 tabular-nums">
                      {formatInt(row.inactiveUsers)}
                    </td>
                    <td className="py-3 px-3 text-center font-semibold text-slate-700 tabular-nums">
                      {formatInt(row.blockedUsers)}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-center font-semibold text-slate-700 tabular-nums">
                      {formatInt(row.pendingKyc)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400 font-semibold">
                    No growth records match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
          {paginatedRecords.length > 0 ? (
            paginatedRecords.map((row) => (
              <div
                key={row.id}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-black text-indigo-950">{row.date}</span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 tabular-nums">
                    Total: {formatInt(row.totalUsers)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[11px] pt-1 border-t border-slate-200/60 tabular-nums">
                  <div>
                    <p className="text-slate-400 font-semibold">Registrations</p>
                    <p className="font-black text-slate-900">{formatInt(row.newRegistrations)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold">Activations</p>
                    <p className="font-black text-emerald-700">{formatInt(row.activations)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold">Active</p>
                    <p className="font-black text-slate-800">{formatInt(row.activeUsers)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10.5px] text-slate-500 font-semibold pt-1 border-t border-slate-200/60 tabular-nums">
                  <span>Inactive: {formatInt(row.inactiveUsers)}</span>
                  <span>Blocked: {formatInt(row.blockedUsers)}</span>
                  <span>Pending KYC: {formatInt(row.pendingKyc)}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
              No growth records match your search.
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40">
          <p className="text-[11.5px] font-semibold text-slate-500">
            Showing {startRow} – {endRow} of {filteredRecords.length} records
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
