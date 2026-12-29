import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ExcelJS from 'exceljs';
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
import {
  Layers,
  Download,
  ChevronDown,
  FileSpreadsheet,
  FileType2,
  Calendar,
  Search,
  RotateCcw,
  Package,
  ShoppingCart,
  Users,
  BookOpen,
  Headphones,
  CheckCircle2,
  Clock,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { fetchProductEngagementReport } from '../../redux/slices/reportSlice';

const DATE_RANGE_OPTIONS = [
  { value: 'all_time', label: 'All Time' },
  { value: 'last_7_days', label: 'Last 7 Days' },
  { value: 'last_30_days', label: 'Last 30 Days' },
  { value: 'last_90_days', label: 'Last 90 Days' },
];

const PAGE_SIZE_OPTIONS = [
  { value: 10, label: '10 / page' },
  { value: 25, label: '25 / page' },
  { value: 50, label: '50 / page' },
];

const formatInt = (n) => Number(n || 0).toLocaleString('en-IN');
const formatINR = (n) => `₹${Math.round(Number(n || 0)).toLocaleString('en-IN')}`;

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 backdrop-blur-md border border-indigo-100 rounded-xl shadow-lg px-3 py-2 text-[11px]">
      <p className="font-extrabold text-slate-900">{label}</p>
      <p className="font-bold text-indigo-700 tabular-nums">Purchases: {formatInt(payload[0]?.value)}</p>
    </div>
  );
};

const CustomDonutTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  return (
    <div className="bg-white/95 backdrop-blur-md border border-indigo-100 rounded-xl shadow-lg px-3 py-2 text-[11px]">
      <p className="font-extrabold text-slate-900">{item?.name}</p>
      <p className="font-semibold text-indigo-700 tabular-nums">
        {formatInt(item?.count)} ({Number(item?.pct || 0).toFixed(1)}%)
      </p>
    </div>
  );
};

const CustomTrendTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 backdrop-blur-md border border-indigo-100 rounded-xl shadow-lg px-3 py-2 text-[11px]">
      <p className="font-extrabold text-indigo-950 mb-0.5">{label}</p>
      <p className="font-bold text-indigo-700 tabular-nums">
        Engagements: {formatInt(payload[0]?.value)}
      </p>
    </div>
  );
};

export default function ProductEngagementReportsView({ onToast }) {
  const dispatch = useDispatch();
  const { productEngagementReport, productEngagementLoading, productEngagementError } = useSelector(
    (state) => state.report
  );

  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'all_time',
    packageId: 'all',
    search: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'all_time',
    packageId: 'all',
    search: '',
  });

  const [tableTab, setTableTab] = useState('performance');
  const [tableSearch, setTableSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchProductEngagementReport(appliedFilters));
  }, [dispatch, appliedFilters]);

  const kpis = productEngagementReport?.kpis || {};
  const packagePurchases = productEngagementReport?.packagePurchases || [];
  const engagementByType = productEngagementReport?.engagementByType || [];
  const trendSeries = productEngagementReport?.trendSeries || [];
  const rawPerformance = productEngagementReport?.productPerformance || [];
  const rawUserEngagement = productEngagementReport?.userEngagementRows || [];
  const rawContentConsumption = productEngagementReport?.contentConsumptionRows || [];
  const filterOptions = productEngagementReport?.filterOptions || {};

  const packageOptions = useMemo(
    () => [{ value: 'all', label: 'All Packages' }, ...(filterOptions.packages || [])],
    [filterOptions.packages]
  );

  const filteredPerformance = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return rawPerformance;
    return rawPerformance.filter((r) => String(r.packageName || '').toLowerCase().includes(q));
  }, [rawPerformance, tableSearch]);

  const filteredUserEngagement = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return rawUserEngagement;
    return rawUserEngagement.filter((r) =>
      [r.userId, r.userName, r.packageName].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [rawUserEngagement, tableSearch]);

  const filteredContentConsumption = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return rawContentConsumption;
    return rawContentConsumption.filter((r) =>
      [r.title, r.packageName].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [rawContentConsumption, tableSearch]);

  const activeRows =
    tableTab === 'performance'
      ? filteredPerformance
      : tableTab === 'users'
      ? filteredUserEngagement
      : filteredContentConsumption;

  const totalPages = Math.max(1, Math.ceil(activeRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return activeRows.slice(start, start + pageSize);
  }, [activeRows, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied Product & Engagement report filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'all_time',
      packageId: 'all',
      search: '',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setTableSearch('');
    setPage(1);
  };

  const handleExport = async (format) => {
    setExportMenuOpen(false);
    try {
      const rows = activeRows;
      const tabLabel =
        tableTab === 'performance'
          ? 'Package_Performance'
          : tableTab === 'users'
          ? 'User_Engagement'
          : 'Content_Consumption';

      if (format === 'Excel') {
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet(tabLabel.replace(/_/g, ' '));
        ws.columns =
          tableTab === 'performance'
            ? [
                { header: '#', key: 'rowNo', width: 8 },
                { header: 'Package Name', key: 'packageName', width: 20 },
                { header: 'Content Items', key: 'contentCount', width: 14 },
                { header: 'Purchases', key: 'purchases', width: 12 },
                { header: 'Unique Buyers', key: 'uniqueBuyers', width: 14 },
                { header: 'E-Book Views', key: 'ebookViews', width: 14 },
                { header: 'Audio Plays', key: 'audioPlays', width: 14 },
                { header: 'Total Engagements', key: 'totalEngagements', width: 18 },
                { header: 'Completion Rate (%)', key: 'completionRatePct', width: 18 },
                { header: 'Revenue (INR)', key: 'revenue', width: 16 },
              ]
            : tableTab === 'users'
            ? [
                { header: '#', key: 'rowNo', width: 8 },
                { header: 'User ID', key: 'userId', width: 14 },
                { header: 'User Name', key: 'userName', width: 20 },
                { header: 'Package', key: 'packageName', width: 18 },
                { header: 'Sessions', key: 'sessions', width: 12 },
                { header: 'E-Book Views', key: 'ebookViews', width: 14 },
                { header: 'Audio Plays', key: 'audioPlays', width: 14 },
                { header: 'Completed Items', key: 'completedCount', width: 16 },
              ]
            : [
                { header: '#', key: 'rowNo', width: 8 },
                { header: 'E-Book Title', key: 'title', width: 28 },
                { header: 'Package', key: 'packageName', width: 18 },
                { header: 'Views & Downloads', key: 'viewsOrPlays', width: 18 },
                { header: 'Audio Plays', key: 'audioPlays', width: 14 },
                { header: 'Completions', key: 'completions', width: 14 },
                { header: 'Completion Rate (%)', key: 'completionRatePct', width: 18 },
              ];
        ws.getRow(1).font = { bold: true };
        rows.forEach((r, idx) => ws.addRow({ ...r, rowNo: idx + 1 }));
        const buf = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${tabLabel}_Report.xlsx`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const headers =
          tableTab === 'performance'
            ? ['#', 'Package Name', 'Content Items', 'Purchases', 'Unique Buyers', 'E-Book Views', 'Audio Plays', 'Total Engagements', 'Completion Rate %', 'Revenue']
            : tableTab === 'users'
            ? ['#', 'User ID', 'User Name', 'Package', 'Sessions', 'E-Book Views', 'Audio Plays', 'Completed Items']
            : ['#', 'E-Book Title', 'Package', 'Views & Downloads', 'Audio Plays', 'Completions', 'Completion Rate %'];
        const csv = [
          headers.join(','),
          ...rows.map((r, idx) => {
            const vals =
              tableTab === 'performance'
                ? [idx + 1, r.packageName, r.contentCount, r.purchases, r.uniqueBuyers, r.ebookViews, r.audioPlays, r.totalEngagements, r.completionRatePct, r.revenue]
                : tableTab === 'users'
                ? [idx + 1, r.userId, r.userName, r.packageName, r.sessions, r.ebookViews, r.audioPlays, r.completedCount]
                : [idx + 1, r.title, r.packageName, r.viewsOrPlays, r.audioPlays, r.completions, r.completionRatePct];
            return vals.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',');
          }),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${tabLabel}_Report.csv`;
        a.click();
        URL.revokeObjectURL(url);
      }
      onToast?.('success', `Exported ${rows.length} record(s) as ${format}.`);
    } catch {
      onToast?.('error', 'Unable to export report right now.');
    }
  };

  const primaryCards = useMemo(
    () => [
      {
        id: 'total-packages',
        label: 'Active Packages',
        value: formatInt(kpis.totalPackages),
        sub: 'Catalog Packages',
        subCls: 'text-slate-500',
        Icon: Package,
        iconCls: 'bg-indigo-50 text-indigo-600',
        flareColor: 'bg-indigo-400/12',
      },
      {
        id: 'total-products',
        label: 'Total Content Items',
        value: formatInt(kpis.totalProducts),
        sub: 'Courses, E-Books & Audio',
        subCls: 'text-slate-500',
        Icon: Layers,
        iconCls: 'bg-violet-50 text-violet-600',
        flareColor: 'bg-violet-400/12',
      },
      {
        id: 'total-purchases',
        label: 'Total Purchases',
        value: formatInt(kpis.totalPurchases),
        sub: 'Completed Orders',
        subCls: 'text-emerald-600',
        Icon: ShoppingCart,
        iconCls: 'bg-emerald-50 text-emerald-600',
        flareColor: 'bg-emerald-400/12',
      },
      {
        id: 'unique-buyers',
        label: 'Unique Buyers',
        value: formatInt(kpis.uniqueBuyers),
        sub: `${Number(kpis.uniqueBuyersSharePct || 0).toFixed(1)}% buyer ratio`,
        subCls: 'text-indigo-600',
        Icon: Users,
        iconCls: 'bg-purple-50 text-purple-600',
        flareColor: 'bg-purple-400/12',
      },
      {
        id: 'content-views',
        label: 'E-Book Views & Downloads',
        value: formatInt(kpis.contentViews),
        sub: 'Reader Activity',
        subCls: 'text-indigo-600',
        Icon: BookOpen,
        iconCls: 'bg-indigo-50 text-indigo-600',
        flareColor: 'bg-indigo-400/12',
      },
      {
        id: 'audio-plays',
        label: 'Audio Plays',
        value: formatInt(kpis.audioPlays),
        sub: 'Audiobook Activity',
        subCls: 'text-amber-600',
        Icon: Headphones,
        iconCls: 'bg-amber-50 text-amber-600',
        flareColor: 'bg-amber-400/12',
      },
      {
        id: 'completed-count',
        label: 'Completed Items',
        value: formatInt(kpis.completedCount),
        sub: 'Finished Reading',
        subCls: 'text-emerald-600',
        Icon: CheckCircle2,
        iconCls: 'bg-emerald-50 text-emerald-600',
        flareColor: 'bg-emerald-400/12',
      },
    ],
    [kpis]
  );

  const startRow = activeRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, activeRows.length);
  const pageNumbers = useMemo(() => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  const totalEngagements = engagementByType.reduce((s, i) => s + Number(i.count || 0), 0);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
              Product &amp; Engagement Reports
            </h1>
            <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
              Analyze product performance, user engagement and content consumption.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          {productEngagementLoading && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-[11px] font-bold border border-indigo-100">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Refreshing</span>
            </span>
          )}
          <div className="relative">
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
      </div>

      {productEngagementError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] font-bold text-rose-700">
          {productEngagementError}
        </div>
      )}

      {/* Filter Bar Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.1)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:flex xl:items-end gap-2.5">
          <div className="xl:w-[235px] xl:shrink-0">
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

          <div className="xl:w-[175px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Package</label>
            <CustomSelect
              options={packageOptions}
              value={draftFilters.packageId}
              onChange={(val) => setDraftFilters((p) => ({ ...p, packageId: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:flex-1 xl:min-w-[200px]">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Search User / E-Book</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.search}
                onChange={(e) => setDraftFilters((p) => ({ ...p, search: e.target.value }))}
                placeholder="Search User ID, Name or E-Book Title"
                className="w-full h-[36px] pl-8.5 pr-3 rounded-xl border border-slate-200/90 bg-white text-[11.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-1 xl:shrink-0 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2">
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

      {/* Row 1: 7 Primary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-2.5 sm:gap-3 items-stretch">
        {primaryCards.map((card) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-2.5 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-32 h-32 ${card.flareColor} rounded-full blur-[45px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />
              <div
                className={`relative z-10 w-8.5 h-8.5 rounded-xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 ${card.iconCls}`}
              >
                <Icon className="w-4 h-4 transition-transform duration-300 group-hover:rotate-3" />
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-slate-500 leading-tight group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[16px] sm:text-[17px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums">
                  {card.value}
                </h3>
                <p className={`text-[10px] font-bold mt-0.5 tabular-nums ${card.subCls}`}>{card.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: 3 Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Product Performance (Purchases) */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-400/8 rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Package Purchases
            </h3>
          </div>

          <div className="relative z-10 h-[205px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={packagePurchases} margin={{ top: 20, right: 8, left: -16, bottom: 0 }}>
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
                <Bar dataKey="count" fill="#9B72F8" radius={[6, 6, 0, 0]} maxBarSize={42}>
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

        {/* Middle: Engagement by Content Type */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-40 h-40 bg-violet-400/8 rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Engagement by Content Type
            </h3>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 my-auto">
            <div className="relative w-[142px] h-[142px] shrink-0 flex items-center justify-center">
              <PieChart width={142} height={142}>
                <Pie
                  data={
                    totalEngagements > 0
                      ? engagementByType
                      : [{ name: 'Empty', count: 1, pct: 100, color: '#E2E8F0' }]
                  }
                  cx={71}
                  cy={71}
                  innerRadius={45}
                  outerRadius={65}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="count"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {(totalEngagements > 0 ? engagementByType : [{ color: '#E2E8F0' }]).map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomDonutTooltip />} />
              </PieChart>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span className="text-[16.5px] font-black text-slate-900 leading-tight tabular-nums">
                  {formatInt(totalEngagements)}
                </span>
                <span className="text-[9.5px] font-bold text-slate-500 leading-tight">
                  Total Engagements
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full space-y-2.5">
              {engagementByType.length > 0 ? (
                engagementByType.map((item) => (
                  <div key={item.name} className="p-1.5 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-2 text-[11.5px] font-bold text-slate-700">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.name}</span>
                    </div>
                    <div className="pl-4.5 text-[12px] font-black text-slate-900 tabular-nums">
                      {formatInt(item.count)}{' '}
                      <span className="text-slate-500 font-semibold text-[11px]">
                        ({Number(item.pct || 0).toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-[11.5px] text-slate-400 font-semibold">No engagement data recorded.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Engagement Trend */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-400/8 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] font-black text-indigo-950 tracking-tight">
                Engagement Trend
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-bold">
              Monthly
            </span>
          </div>

          <div className="relative z-10 h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendSeries} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="prodEngGrad" x1="0" y1="0" x2="0" y2="1">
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
                <Tooltip content={<CustomTrendTooltip />} />
                <Area
                  type="monotone"
                  dataKey="engagements"
                  stroke="#7C3AED"
                  strokeWidth={2}
                  fill="url(#prodEngGrad)"
                  dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 1.8 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="relative z-10 flex items-center justify-center pt-2 border-t border-slate-100 mt-1">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED]" />
              <span>Total Engagements (Views + Audio Plays)</span>
            </span>
          </div>
        </div>
      </div>

      {/* Row 3: Sub-Tabs + Table Card */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'performance', label: 'Package Performance' },
            { id: 'users', label: 'User Engagement Summary' },
            { id: 'content', label: 'Content Consumption' },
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
                    : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.1)] hover:border-indigo-300 transition-all duration-300 group">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Layers className="w-4.5 h-4.5 text-indigo-600" />
              <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
                {tableTab === 'performance'
                  ? 'Product & Package Performance'
                  : tableTab === 'users'
                  ? 'User Engagement Summary'
                  : 'Content Consumption Details'}
              </h3>
            </div>

            <div className="relative w-full sm:w-[275px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={tableSearch}
                onChange={(e) => {
                  setTableSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search package, user or e-book..."
                className="w-full h-[34px] pl-8.5 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="relative z-10 hidden md:block overflow-x-auto">
            {tableTab === 'performance' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase">
                    <th className="py-3 pl-5 pr-2">#</th>
                    <th className="py-3 px-3">Package Name</th>
                    <th className="py-3 px-3 text-center">Content Items</th>
                    <th className="py-3 px-3 text-center">Purchases</th>
                    <th className="py-3 px-3 text-center">Unique Buyers</th>
                    <th className="py-3 px-3 text-center">E-Book Views</th>
                    <th className="py-3 px-3 text-center">Audio Plays</th>
                    <th className="py-3 px-3 text-center">Total Engagements</th>
                    <th className="py-3 px-3 text-center">Completion Rate</th>
                    <th className="py-3 pl-3 pr-5 text-right">Revenue (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[12px]">
                  {paginatedRows.length > 0 ? (
                    paginatedRows.map((row, idx) => (
                      <tr
                        key={row.id || idx}
                        className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                      >
                        <td className="py-3 pl-5 pr-2 font-bold text-slate-500 tabular-nums">
                          {(safePage - 1) * pageSize + idx + 1}
                        </td>
                        <td className="py-3 px-3 font-extrabold text-indigo-950 group-hover/row:text-indigo-700">
                          {row.packageName}
                        </td>
                        <td className="py-3 px-3 text-center font-semibold tabular-nums">
                          {formatInt(row.contentCount)}
                        </td>
                        <td className="py-3 px-3 text-center font-bold tabular-nums">
                          {formatInt(row.purchases)}
                        </td>
                        <td className="py-3 px-3 text-center font-semibold tabular-nums">
                          {formatInt(row.uniqueBuyers)}
                        </td>
                        <td className="py-3 px-3 text-center tabular-nums">{formatInt(row.ebookViews)}</td>
                        <td className="py-3 px-3 text-center tabular-nums">{formatInt(row.audioPlays)}</td>
                        <td className="py-3 px-3 text-center font-extrabold text-indigo-700 tabular-nums">
                          {formatInt(row.totalEngagements)}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-emerald-700 tabular-nums">
                          {Number(row.completionRatePct || 0).toFixed(1)}%
                        </td>
                        <td className="py-3 pl-3 pr-5 text-right font-extrabold text-slate-900 tabular-nums">
                          {formatINR(row.revenue)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold">
                        No package performance data found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : tableTab === 'users' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase">
                    <th className="py-3 pl-5 pr-2">#</th>
                    <th className="py-3 px-3">User ID</th>
                    <th className="py-3 px-3">User Name</th>
                    <th className="py-3 px-3">Package</th>
                    <th className="py-3 px-3 text-center">Sessions</th>
                    <th className="py-3 px-3 text-center">E-Book Views</th>
                    <th className="py-3 px-3 text-center">Audio Plays</th>
                    <th className="py-3 pl-3 pr-5 text-center">Completed Items</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[12px]">
                  {paginatedRows.length > 0 ? (
                    paginatedRows.map((row, idx) => (
                      <tr
                        key={`${row.userId}-${row.packageName}-${idx}`}
                        className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                      >
                        <td className="py-3 pl-5 pr-2 font-bold text-slate-500 tabular-nums">
                          {(safePage - 1) * pageSize + idx + 1}
                        </td>
                        <td className="py-3 px-3 font-extrabold text-indigo-700 tabular-nums">
                          {row.userId}
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-900 group-hover/row:text-indigo-700">
                          {row.userName}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-700">{row.packageName}</td>
                        <td className="py-3 px-3 text-center font-bold tabular-nums">{formatInt(row.sessions)}</td>
                        <td className="py-3 px-3 text-center tabular-nums">{formatInt(row.ebookViews)}</td>
                        <td className="py-3 px-3 text-center tabular-nums">{formatInt(row.audioPlays)}</td>
                        <td className="py-3 pl-3 pr-5 text-center font-bold text-emerald-700 tabular-nums">
                          {formatInt(row.completedCount)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400 font-semibold">
                        No user engagement data found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase">
                    <th className="py-3 pl-5 pr-2">#</th>
                    <th className="py-3 px-3">Content Title</th>
                    <th className="py-3 px-3">Package</th>
                    <th className="py-3 px-3 text-center">Views &amp; Downloads</th>
                    <th className="py-3 px-3 text-center">Audio Plays</th>
                    <th className="py-3 px-3 text-center">Completions</th>
                    <th className="py-3 pl-3 pr-5 text-center">Completion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[12px]">
                  {paginatedRows.length > 0 ? (
                    paginatedRows.map((row, idx) => (
                      <tr
                        key={row.id || idx}
                        className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                      >
                        <td className="py-3 pl-5 pr-2 font-bold text-slate-500 tabular-nums">
                          {(safePage - 1) * pageSize + idx + 1}
                        </td>
                        <td className="py-3 px-3 font-extrabold text-slate-900 group-hover/row:text-indigo-700">
                          {row.title}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-700">{row.packageName}</td>
                        <td className="py-3 px-3 text-center font-bold tabular-nums">
                          {formatInt(row.viewsOrPlays)}
                        </td>
                        <td className="py-3 px-3 text-center font-semibold tabular-nums">
                          {formatInt(row.audioPlays)}
                        </td>
                        <td className="py-3 px-3 text-center font-semibold tabular-nums">
                          {formatInt(row.completions)}
                        </td>
                        <td className="py-3 pl-3 pr-5 text-center font-bold text-emerald-700 tabular-nums">
                          {Number(row.completionRatePct || 0).toFixed(1)}%
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 font-semibold">
                        No content consumption data found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Mobile Stacked Cards */}
          <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row, idx) => (
                <div
                  key={row.id || idx}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
                >
                  {tableTab === 'performance' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-black text-indigo-950">{row.packageName}</p>
                        <span className="text-[12px] font-black text-slate-900 tabular-nums">
                          {formatINR(row.revenue)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-100 tabular-nums">
                        <span>Purchases: <strong>{formatInt(row.purchases)}</strong></span>
                        <span>Engagements: <strong className="text-indigo-700">{formatInt(row.totalEngagements)}</strong></span>
                      </div>
                    </>
                  )}

                  {tableTab === 'users' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-black text-slate-900 truncate">{row.userName}</p>
                        <span className="text-[11px] font-bold text-indigo-600 shrink-0">{row.userId}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-100 tabular-nums">
                        <span>{row.packageName} • Sessions: <strong>{formatInt(row.sessions)}</strong></span>
                        <span className="font-bold text-emerald-700">Done: {formatInt(row.completedCount)}</span>
                      </div>
                    </>
                  )}

                  {tableTab === 'content' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-black text-slate-900 truncate">{row.title}</p>
                        <span className="text-[10.5px] font-bold text-emerald-700 shrink-0 tabular-nums">
                          {Number(row.completionRatePct || 0).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-100 tabular-nums">
                        <span>{row.packageName} • Views: <strong>{formatInt(row.viewsOrPlays)}</strong></span>
                        <span>Audio: <strong>{formatInt(row.audioPlays)}</strong></span>
                      </div>
                    </>
                  )}
                </div>
              ))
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
