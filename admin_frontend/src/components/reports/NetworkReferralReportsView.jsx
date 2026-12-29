import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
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
  AlertCircle,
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
import { fetchNetworkReferralReport } from '../../redux/slices/reportSlice';
import CustomSelect from '../common/CustomSelect';

const DATE_RANGE_OPTIONS = [
  { label: 'All Time', value: 'all_time' },
  { label: 'Last 7 Days', value: 'last_7_days' },
  { label: 'Last 30 Days', value: 'last_30_days' },
  { label: 'Last 90 Days', value: 'last_90_days' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10 / page', value: 10 },
  { label: '5 / page', value: 5 },
  { label: '25 / page', value: 25 },
];

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');

const splitDateTime = (value = '') => {
  const parts = String(value).split(',');
  if (parts.length >= 2) {
    return { date: parts[0].trim(), time: parts.slice(1).join(',').trim() };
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

export default function NetworkReferralReportsView({ onToast }) {
  const dispatch = useDispatch();
  const {
    networkReferralReport: data,
    networkReferralLoading: isLoading,
    networkReferralError: error,
  } = useSelector((state) => state.report);

  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'all_time',
    packageId: 'all',
    level: 'all',
    statusId: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'all_time',
    packageId: 'all',
    level: 'all',
    statusId: 'all',
  });
  const [granularity, setGranularity] = useState('monthly');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [visibleSeries, setVisibleSeries] = useState({ level1: true, level2: true });

  useEffect(() => {
    dispatch(
      fetchNetworkReferralReport({
        dateRange: appliedFilters.dateRange,
        packageId: appliedFilters.packageId,
        level: appliedFilters.level,
        statusId: appliedFilters.statusId,
        search: searchQuery,
        granularity,
      })
    );
  }, [appliedFilters, searchQuery, granularity, dispatch]);

  const kpis = data?.kpis || {};
  const levelDistItems = data?.levelDistribution || [];
  const packageBarItems = data?.packageReferrals || [];
  const chartData = data?.trendSeries || [];
  const referrals = data?.referrals || [];
  const filterOpts = data?.filterOptions || { packages: [], statuses: [], levels: [] };

  const packageOptions = [{ label: 'All Packages', value: 'all' }, ...(filterOpts.packages || [])];
  const levelOptions = [{ label: 'All Levels', value: 'all' }, ...(filterOpts.levels || [])];
  const statusOptions = [{ label: 'All Status', value: 'all' }, ...(filterOpts.statuses || [])];

  const totalPages = Math.max(1, Math.ceil(referrals.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return referrals.slice(start, start + pageSize);
  }, [referrals, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied Network & Referral filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'all_time',
      packageId: 'all',
      level: 'all',
      statusId: 'all',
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
          { header: 'User ID', key: 'userId', width: 16 },
          { header: 'User Name', key: 'userName', width: 20 },
          { header: 'Sponsor ID', key: 'sponsorId', width: 16 },
          { header: 'Sponsor Name', key: 'sponsorName', width: 20 },
          { header: 'Level', key: 'referralLevel', width: 12 },
          { header: 'Status', key: 'status', width: 12 },
          { header: 'Package', key: 'packageName', width: 18 },
          { header: 'Registration Date', key: 'registrationDate', width: 22 },
        ];
        ws.getRow(1).font = { bold: true };
        referrals.forEach((r, idx) => ws.addRow({ ...r, id: idx + 1 }));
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
          'Level',
          'Status',
          'Package',
          'Registration Date',
        ];
        const csv = [
          headers.join(','),
          ...referrals.map((r, idx) =>
            [
              idx + 1,
              r.userId,
              r.userName,
              r.sponsorId,
              r.sponsorName,
              r.referralLevel,
              r.status,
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
      onToast?.('success', `Exported ${referrals.length} referral record(s) as ${format}.`);
    } catch {
      onToast?.('error', 'Unable to export report right now.');
    }
  };

  const totalGrowth = Number(kpis.totalGrowthPct ?? 0);
  const primaryCards = [
    {
      id: 'total-referrals',
      label: 'Total Referrals',
      value: formatInt(kpis.totalReferrals ?? 0),
      sub: `${totalGrowth >= 0 ? '▲ +' : '▼ '}${totalGrowth.toFixed(1)}% ${data?.compareLabel || 'all time total'}`,
      subCls: totalGrowth >= 0 ? 'text-emerald-600' : 'text-rose-600',
      Icon: Share2,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'l1-referrals',
      label: 'Level 1 Referrals',
      value: formatInt(kpis.level1Referrals ?? 0),
      sub: 'Direct sponsors',
      subCls: 'text-slate-500',
      Icon: Users,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'l2-referrals',
      label: 'Level 2 Referrals',
      value: formatInt(kpis.level2Referrals ?? 0),
      sub: 'Indirect network',
      subCls: 'text-slate-500',
      Icon: UserPlus,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'active-referrals',
      label: 'Active Referrals',
      value: formatInt(kpis.activeReferrals ?? 0),
      sub: `(${Number(kpis.activeSharePct ?? 0).toFixed(1)}%)`,
      subCls: 'text-slate-500',
      Icon: CheckCircle2,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'pending-referrals',
      label: 'Pending Referrals',
      value: formatInt(kpis.pendingReferrals ?? 0),
      sub: '',
      subCls: 'text-slate-500',
      Icon: Clock,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
  ];

  const secondaryCards = [
    {
      id: 'net-growth',
      label: 'Network Growth',
      value: `${totalGrowth >= 0 ? '+' : ''}${totalGrowth.toFixed(1)}%`,
      valueCls: totalGrowth >= 0 ? 'text-emerald-600' : 'text-rose-600',
      sub: data?.compareLabel || 'all time total',
      subCls: 'text-slate-500',
      Icon: TrendingUp,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'top-sponsor',
      label: 'Top Sponsor',
      value: kpis.topSponsorId || '-',
      valueCls: 'text-slate-900',
      sub: `${formatInt(kpis.topSponsorCount ?? 0)} Referrals`,
      subCls: 'text-indigo-600',
      Icon: Trophy,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'avg-refs',
      label: 'Avg. Referrals / Sponsor',
      value: Number(kpis.avgReferralsPerUser ?? 0).toFixed(2),
      valueCls: 'text-slate-900',
      sub: 'members',
      subCls: 'text-slate-500',
      Icon: Users,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'act-rate',
      label: 'Activation Rate',
      value: `${Number(kpis.activationRatePct ?? 0).toFixed(1)}%`,
      valueCls: 'text-emerald-600',
      sub: 'Active share',
      subCls: 'text-slate-500',
      Icon: CheckCircle2,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
  ];

  const startRow = referrals.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, referrals.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const donutTotal = levelDistItems.reduce((s, i) => s + Number(i.count || 0), 0);
  const pieData =
    levelDistItems.length > 0
      ? levelDistItems
      : [{ name: 'No Referrals', count: 1, pct: 100, color: '#E2E8F0' }];

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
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
              Analyze referral performance, network tree growth, and level-wise referral trends.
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
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Level</label>
            <CustomSelect
              options={levelOptions}
              value={draftFilters.level}
              onChange={(val) => setDraftFilters((p) => ({ ...p, level: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:w-[145px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Status</label>
            <CustomSelect
              options={statusOptions}
              value={draftFilters.statusId}
              onChange={(val) => setDraftFilters((p) => ({ ...p, statusId: val }))}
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-stretch">
        {primaryCards.map((c) => {
          const Icon = c.Icon;
          return (
            <div
              key={c.id}
              className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-36 h-36 ${c.flareColor} rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none`}
              />
              <div
                className={`relative z-10 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${c.iconCls}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-slate-500 truncate">{c.label}</p>
                <h3 className="text-[18px] font-black text-slate-900 tabular-nums mt-0.5">
                  {c.value}
                </h3>
                {c.sub && <p className={`text-[10.5px] font-bold mt-0.5 truncate ${c.subCls}`}>{c.sub}</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Trend + Level Distribution + Package Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
                Referral Growth Trend
              </h3>
            </div>
            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100/90 border border-slate-200/70 self-start">
              {[
                { id: 'daily', label: 'Daily' },
                { id: 'weekly', label: 'Weekly' },
                { id: 'monthly', label: 'Monthly' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGranularity(g.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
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

          <div className="h-[195px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 2 }}>
                <defs>
                  <linearGradient id="netL1Grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6D28D9" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#6D28D9" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="netL2Grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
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
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTrendTooltip />} />
                {visibleSeries.level1 && (
                  <Area
                    type="monotone"
                    dataKey="level1"
                    name="Level 1"
                    stroke="#6D28D9"
                    strokeWidth={2}
                    fill="url(#netL1Grad)"
                  />
                )}
                {visibleSeries.level2 && (
                  <Area
                    type="monotone"
                    dataKey="level2"
                    name="Level 2"
                    stroke="#0EA5E9"
                    strokeWidth={2}
                    fill="url(#netL2Grad)"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-4 pt-2 border-t border-slate-100">
            {[
              { key: 'level1', label: 'Level 1', color: '#6D28D9' },
              { key: 'level2', label: 'Level 2', color: '#0EA5E9' },
            ].map((s) => (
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
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold cursor-pointer ${
                  visibleSeries[s.key] ? 'text-slate-700' : 'text-slate-400 opacity-50'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <PieChartIcon className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Level Distribution
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 my-auto">
            <div className="relative w-[136px] h-[136px] shrink-0 flex items-center justify-center">
              <PieChart width={136} height={136}>
                <Pie
                  data={pieData}
                  cx={68}
                  cy={68}
                  innerRadius={42}
                  outerRadius={60}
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
                <span className="text-[17px] font-black text-slate-900 tabular-nums">
                  {formatInt(donutTotal)}
                </span>
                <span className="text-[9.5px] font-bold text-slate-500">Total</span>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full space-y-1.5">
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

        <div className="lg:col-span-3 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Referrals by Package
            </h3>
          </div>

          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={packageBarItems} margin={{ top: 20, right: 6, left: -18, bottom: 0 }}>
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
                  allowDecimals={false}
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

      {/* Row 3: Secondary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 items-stretch">
        {secondaryCards.map((card) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3 h-full"
            >
              <div
                className={`relative z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${card.iconCls}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-slate-500 leading-tight">{card.label}</p>
                <h3
                  className={`text-[18px] sm:text-[20px] font-black tracking-tight leading-tight mt-0.5 tabular-nums truncate ${card.valueCls}`}
                >
                  {card.value}
                </h3>
                {card.sub && <p className={`text-[10.5px] font-bold mt-0.5 ${card.subCls}`}>{card.sub}</p>}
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
                placeholder="Search by User ID, Name or Sponsor"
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
              <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                <th className="py-3 pl-4 pr-1.5 whitespace-nowrap">#</th>
                <th className="py-3 px-2 whitespace-nowrap">User ID</th>
                <th className="py-3 px-2 whitespace-nowrap">User Name</th>
                <th className="py-3 px-2 whitespace-nowrap">Sponsor ID</th>
                <th className="py-3 px-2 whitespace-nowrap">Sponsor Name</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Level</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Status</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Downline Total</th>
                <th className="py-3 px-2 whitespace-nowrap">Package</th>
                <th className="py-3 pl-2 pr-4 whitespace-nowrap">Registration Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold">
                    Loading referral report...
                  </td>
                </tr>
              ) : paginatedRows.length > 0 ? (
                paginatedRows.map((row, idx) => {
                  const dt = splitDateTime(row.registrationDate);
                  return (
                    <tr
                      key={row.id || `${row.userId}-${idx}`}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-2.5 pl-4 pr-1.5 font-bold text-slate-500 tabular-nums">
                        {(safePage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="py-2.5 px-2 font-extrabold text-indigo-700 whitespace-nowrap tabular-nums">
                        {row.userId}
                      </td>
                      <td className="py-2.5 px-2 font-bold text-slate-900 whitespace-nowrap">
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
                      <td className="py-2.5 px-2 text-center font-semibold text-slate-700 whitespace-nowrap">
                        {row.status}
                      </td>
                      <td className="py-2.5 px-2 text-center font-extrabold text-slate-900 tabular-nums">
                        {formatInt(row.totalReferrals)}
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
                  <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold">
                    No referrals found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
          {paginatedRows.length > 0 ? (
            paginatedRows.map((row, idx) => (
              <div
                key={row.id || `${row.userId}-${idx}`}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[13px] font-black text-slate-900">{row.userName}</p>
                    <p className="text-[11px] font-bold text-indigo-600">
                      {row.userId} • {row.referralLevel} • {row.status}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                    {row.packageName}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Sponsor: {row.sponsorName} ({row.sponsorId})
                </p>
                <p className="text-[10.5px] text-slate-400">{row.registrationDate}</p>
              </div>
            ))
          ) : (
            <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
              No referrals found.
            </div>
          )}
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40">
          <p className="text-[11.5px] font-semibold text-slate-500">
            Showing {startRow} – {endRow} of {referrals.length} referrals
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
