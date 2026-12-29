import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Users,
  UserPlus,
  CheckCircle2,
  UserMinus,
  Hourglass,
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
  AlertCircle,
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
import { fetchUserGrowthReport } from '../../redux/slices/reportSlice';
import CustomSelect from '../common/CustomSelect';

const DATE_RANGE_OPTIONS = [
  { label: 'All Time', value: 'all_time' },
  { label: 'Last 7 Days', value: 'last_7_days' },
  { label: 'Last 30 Days', value: 'last_30_days' },
  { label: 'Last 90 Days', value: 'last_90_days' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '5 / page', value: 5 },
  { label: '10 / page', value: 10 },
  { label: '15 / page', value: 15 },
  { label: '30 / page', value: 30 },
];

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

export default function UserGrowthReportsView({ onToast }) {
  const dispatch = useDispatch();
  const { userGrowthReport: data, userGrowthLoading: isLoading, userGrowthError: error } =
    useSelector((state) => state.report);

  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'all_time',
    packageId: 'all',
    rankId: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'all_time',
    packageId: 'all',
    rankId: 'all',
    status: 'all',
  });
  const [granularity, setGranularity] = useState('monthly');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [visibleSeries, setVisibleSeries] = useState({
    registrations: true,
    activations: true,
  });

  useEffect(() => {
    dispatch(
      fetchUserGrowthReport({
        dateRange: appliedFilters.dateRange,
        packageId: appliedFilters.packageId,
        rankId: appliedFilters.rankId,
        statusName: appliedFilters.status,
        granularity,
      })
    );
  }, [appliedFilters, granularity, dispatch]);

  const kpis = data?.kpis || {};
  const distributionItems = data?.distribution || [];
  const chartData = data?.trendSeries || [];
  const baseRecords = data?.records || [];
  const filterOpts = data?.filterOptions || { packages: [], ranks: [], statuses: [] };

  const packageOptions = [{ label: 'All Packages', value: 'all' }, ...(filterOpts.packages || [])];
  const rankOptions = [{ label: 'All Ranks', value: 'all' }, ...(filterOpts.ranks || [])];
  const statusOptions = [{ label: 'All Status', value: 'all' }, ...(filterOpts.statuses || [])];

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return baseRecords;
    return baseRecords.filter(
      (r) =>
        String(r.date || '').toLowerCase().includes(q) ||
        String(r.newRegistrations).includes(q) ||
        String(r.activeUsers).includes(q)
    );
  }, [baseRecords, searchQuery]);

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
      dateRange: 'all_time',
      packageId: 'all',
      rankId: 'all',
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
          { header: 'Active Users', key: 'activeUsers', width: 16 },
          { header: 'Inactive Users', key: 'inactiveUsers', width: 16 },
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
          'Active Users',
          'Inactive Users',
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
              r.activeUsers,
              r.inactiveUsers,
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
      onToast?.('error', 'Unable to export report right now.');
    }
  };

  const regGrowth = Number(kpis.newRegistrationsGrowthPct ?? 0);
  const actGrowth = Number(kpis.activeUsersGrowthPct ?? 0);

  const primaryCards = [
    {
      id: 'total-users',
      label: 'Total Users',
      value: formatInt(kpis.totalUsers ?? 0),
      growth: `${regGrowth >= 0 ? '+' : ''}${regGrowth.toFixed(1)}%`,
      sub: data?.compareLabel || 'all time total',
      positive: regGrowth >= 0,
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'new-registrations',
      label: 'Registrations (Period)',
      value: formatInt(kpis.newRegistrations ?? 0),
      growth: `${regGrowth >= 0 ? '+' : ''}${regGrowth.toFixed(1)}%`,
      positive: regGrowth >= 0,
      Icon: UserPlus,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'active-users',
      label: 'Active Users',
      value: formatInt(kpis.activeUsers ?? 0),
      growth: `${actGrowth >= 0 ? '+' : ''}${actGrowth.toFixed(1)}%`,
      positive: actGrowth >= 0,
      Icon: CheckCircle2,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'inactive-users',
      label: 'Inactive Users',
      value: formatInt(kpis.inactiveUsers ?? 0),
      growth: '',
      positive: true,
      Icon: UserMinus,
      iconCls: 'bg-slate-100 text-slate-600',
      flareColor: 'bg-slate-400/14',
    },
    {
      id: 'pending-kyc',
      label: 'Pending KYC',
      value: formatInt(kpis.pendingKycUsers ?? 0),
      growth: '',
      positive: true,
      Icon: Hourglass,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
  ];

  const secondaryCards = [
    {
      id: 'reg-growth',
      label: 'Registration Growth',
      value: `${regGrowth >= 0 ? '+' : ''}${regGrowth.toFixed(1)}%`,
      valueCls: regGrowth >= 0 ? 'text-emerald-600' : 'text-rose-600',
      sub: data?.compareLabel || 'all time total',
      subCls: 'text-slate-500',
      Icon: TrendingUp,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'activation-rate',
      label: 'Activation Rate',
      value: `${Number(kpis.activationRatePct ?? 0).toFixed(1)}%`,
      valueCls: 'text-slate-900',
      sub: `(${kpis.activationRateRatio || '0 of 0'})`,
      subCls: 'text-slate-500',
      Icon: CheckCircle2,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'avg-reg',
      label: 'Avg. Daily Registrations',
      value: Number(kpis.avgDailyRegistrations ?? 0).toFixed(1),
      valueCls: 'text-slate-900',
      sub: 'users/day',
      subCls: 'text-slate-500',
      Icon: Calendar,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'avg-act',
      label: 'Avg. Daily Activations',
      value: Number(kpis.avgDailyActivations ?? 0).toFixed(1),
      valueCls: 'text-slate-900',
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
  const totalDistUsers = distributionItems.reduce((s, i) => s + Number(i.count || 0), 0);
  const pieData =
    distributionItems.length > 0
      ? distributionItems
      : [{ name: 'No Data', count: 1, pct: 100, color: '#E2E8F0' }];

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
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
              <div className="fixed inset-0 z-[10045]" onClick={() => setExportMenuOpen(false)} />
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

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-[12.5px] font-semibold text-rose-700 flex items-center gap-2.5 shadow-2xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="relative z-20 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-end gap-2.5">
          <div className="sm:col-span-2 lg:flex-1 lg:min-w-[180px]">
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
              options={packageOptions}
              value={draftFilters.packageId}
              onChange={(val) => setDraftFilters((p) => ({ ...p, packageId: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:w-[140px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Rank</label>
            <CustomSelect
              options={rankOptions}
              value={draftFilters.rankId}
              onChange={(val) => setDraftFilters((p) => ({ ...p, rankId: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:w-[145px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">User Status</label>
            <CustomSelect
              options={statusOptions}
              value={draftFilters.status}
              onChange={(val) => setDraftFilters((p) => ({ ...p, status: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="sm:col-span-2 lg:shrink-0 grid grid-cols-2 sm:flex sm:items-center gap-2">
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

      {/* Row 1: Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-3.5 items-stretch">
        {primaryCards.map((c) => {
          const Icon = c.Icon;
          return (
            <div
              key={c.id}
              className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-36 h-36 ${c.flareColor} rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />
              <div
                className={`relative z-10 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 transition-all ${c.iconCls}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-slate-500 truncate">{c.label}</p>
                <div className="flex items-baseline gap-1.5 flex-wrap mt-0.5">
                  <span className="text-[18px] font-black text-slate-900 tabular-nums">
                    {c.value}
                  </span>
                  {c.growth && (
                    <span
                      className={`text-[11px] font-extrabold tabular-nums ${
                        c.positive ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {c.growth}
                    </span>
                  )}
                </div>
                {c.sub && <p className="text-[10px] font-medium text-slate-400">{c.sub}</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Trend + Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <div className="lg:col-span-8 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[15px] sm:text-[16.5px] font-black text-indigo-950 tracking-tight">
                User Growth Trend
              </h3>
            </div>

            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100/90 border border-slate-200/70 self-start sm:self-auto">
              {[
                { id: 'daily', label: 'Daily' },
                { id: 'weekly', label: 'Weekly' },
                { id: 'monthly', label: 'Monthly' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGranularity(g.id)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    granularity === g.id
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-indigo-700'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative z-10 h-[220px] sm:h-[245px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -14, bottom: 2 }}>
                <defs>
                  <linearGradient id="growthRegGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="growthActGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.2} />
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
                  allowDecimals={false}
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

        {/* User Distribution Donut */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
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
                  data={pieData}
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
                  {pieData.map((entry, idx) => (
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

      {/* Row 3: Secondary Metric Cards */}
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
                className={`relative z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 transition-all ${card.iconCls}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[11.5px] font-semibold text-slate-500 truncate">{card.label}</p>
                <h3
                  className={`text-[19px] sm:text-[21px] font-black tracking-tight leading-tight mt-0.5 tabular-nums ${card.valueCls}`}
                >
                  {card.value}
                </h3>
                <p className={`text-[11px] font-bold mt-0.5 ${card.subCls}`}>{card.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 4: Table */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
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
                placeholder="Search by Date or Count..."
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

        <div className="relative z-10 hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-100 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 pl-5 pr-2 whitespace-nowrap">#</th>
                <th className="py-3 px-3 whitespace-nowrap">Date</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">New Registrations</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Activations</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Active Users</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Inactive Users</th>
                <th className="py-3 pl-3 pr-5 text-center whitespace-nowrap">Pending KYC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35 text-[12px]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400 font-semibold">
                    Loading growth report...
                  </td>
                </tr>
              ) : paginatedRecords.length > 0 ? (
                paginatedRecords.map((row, idx) => (
                  <tr
                    key={row.id}
                    className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                  >
                    <td className="py-3 pl-5 pr-2 font-bold text-slate-500 tabular-nums">
                      {(safePage - 1) * pageSize + idx + 1}
                    </td>
                    <td className="py-3 px-3 font-extrabold text-indigo-950 whitespace-nowrap">
                      {row.date}
                    </td>
                    <td className="py-3 px-3 text-center font-extrabold text-slate-800 tabular-nums">
                      {formatInt(row.newRegistrations)}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-800 tabular-nums">
                      {formatInt(row.activations)}
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-800 tabular-nums">
                      {formatInt(row.activeUsers)}
                    </td>
                    <td className="py-3 px-3 text-center font-semibold text-slate-700 tabular-nums">
                      {formatInt(row.inactiveUsers)}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-center font-semibold text-slate-700 tabular-nums">
                      {formatInt(row.pendingKyc)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400 font-semibold">
                    No growth records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
          {paginatedRecords.length > 0 ? (
            paginatedRecords.map((row) => (
              <div
                key={row.id}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-black text-indigo-950">{row.date}</span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 tabular-nums">
                    Reg: {formatInt(row.newRegistrations)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] pt-1 border-t border-slate-200/60 tabular-nums">
                  <div>
                    <p className="text-slate-400 font-semibold">Activations</p>
                    <p className="font-black text-emerald-700">{formatInt(row.activations)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold">Active</p>
                    <p className="font-black text-slate-800">{formatInt(row.activeUsers)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold">Pending KYC</p>
                    <p className="font-black text-slate-800">{formatInt(row.pendingKyc)}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
              No growth records found.
            </div>
          )}
        </div>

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
