import React, { useState, useMemo } from 'react';
import {
  Layers,
  Box,
  ShoppingCart,
  Users,
  BookOpen,
  Headphones,
  BarChart3,
  Target,
  Clock,
  Calendar,
  Search,
  RotateCcw,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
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

const PRODUCT_TYPE_OPTIONS = [
  { label: 'All Products', value: 'all' },
  { label: 'Packages', value: 'Packages' },
  { label: 'E-Book', value: 'E-Book' },
  { label: 'Audio Book', value: 'Audio Book' },
];

const PACKAGE_OPTIONS = [
  { label: 'All Packages', value: 'all' },
  { label: 'Starter', value: 'Starter' },
  { label: 'Growth', value: 'Growth' },
  { label: 'Premium', value: 'Premium' },
  { label: 'Professional', value: 'Professional' },
];

const CONTENT_TYPE_OPTIONS = [
  { label: 'All (E-Book & Audio)', value: 'all' },
  { label: 'E-Book Views', value: 'E-Book' },
  { label: 'Audio Plays', value: 'Audio Book' },
];

const ENGAGEMENT_TYPE_OPTIONS = [
  { label: 'All Engagements', value: 'all' },
  { label: 'Views', value: 'Views' },
  { label: 'Audio Plays', value: 'Audio Plays' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10 / page', value: 10 },
  { label: '5 / page', value: 5 },
  { label: '25 / page', value: 25 },
];

const RANGE_SCALE = {
  last_30_days: 1,
  last_7_days: 0.25,
  last_90_days: 2.6,
};

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');
const formatINR = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;

const CustomTrendTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 space-y-0.5">
      <p className="text-[11px] font-semibold text-slate-300">{label}</p>
      <p className="text-[12.5px] font-black text-white tabular-nums">
        {formatInt(payload[0]?.value)} engagements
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

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 text-[11.5px]">
      <p className="font-semibold text-slate-300">{label}</p>
      <p className="font-black mt-0.5 tabular-nums">{formatInt(payload[0]?.value)} purchases</p>
    </div>
  );
};

export default function ProductEngagementReportsView({ data = {}, onToast }) {
  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'last_30_days',
    productType: 'all',
    packageName: 'all',
    contentType: 'all',
    engagementType: 'all',
    userQuery: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'last_30_days',
    productType: 'all',
    packageName: 'all',
    contentType: 'all',
    engagementType: 'all',
    userQuery: '',
  });
  const [granularity, setGranularity] = useState('monthly');
  const [tableTab, setTableTab] = useState('product');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const base = data?.last_30_days || {};
  const baseKpis = base.kpis || {};
  const basePurchases = base.packagePurchases || [];
  const baseEngTypes = base.engagementByType || [];
  const baseProductPerf = base.productPerformance || [];
  const baseUserEng = base.userEngagementRows || [];
  const baseContentCons = base.contentConsumptionRows || [];
  const basePkgComp = base.packageComparisonRows || [];

  const factor = RANGE_SCALE[appliedFilters.dateRange] ?? 1;

  const kpis = useMemo(() => {
    const scale = (v) => Math.round(Number(v || 0) * factor);
    return {
      totalProducts: baseKpis.totalProducts ?? 128,
      totalProductsGrowthPct: baseKpis.totalProductsGrowthPct ?? 6.7,
      totalPackages: baseKpis.totalPackages ?? 4,
      totalPurchases: scale(baseKpis.totalPurchases ?? 5842),
      totalPurchasesGrowthPct: baseKpis.totalPurchasesGrowthPct ?? 14.8,
      uniqueBuyers: scale(baseKpis.uniqueBuyers ?? 4276),
      uniqueBuyersSharePct: baseKpis.uniqueBuyersSharePct ?? 73.2,
      contentViews: scale(baseKpis.contentViews ?? 28460),
      contentViewsGrowthPct: baseKpis.contentViewsGrowthPct ?? 18.9,
      audioPlays: scale(baseKpis.audioPlays ?? 16780),
      audioPlaysGrowthPct: baseKpis.audioPlaysGrowthPct ?? 20.1,
      engagementRatePct: baseKpis.engagementRatePct ?? 78.6,
      engagementRateGrowthPct: baseKpis.engagementRateGrowthPct ?? 3.8,
      avgEngagementPerUser: baseKpis.avgEngagementPerUser ?? 10.58,
      avgEngagementGrowthPct: baseKpis.avgEngagementGrowthPct ?? 7.3,
      avgSessionDuration: baseKpis.avgSessionDuration || '6m 24s',
      avgSessionGrowthPct: baseKpis.avgSessionGrowthPct ?? 12.1,
      ebookCompletionRatePct: baseKpis.ebookCompletionRatePct ?? 62.4,
      ebookCompletionGrowthPct: baseKpis.ebookCompletionGrowthPct ?? 4.6,
      audioCompletionRatePct: baseKpis.audioCompletionRatePct ?? 71.8,
      audioCompletionGrowthPct: baseKpis.audioCompletionGrowthPct ?? 5.9,
      activeEngagedUsers: scale(baseKpis.activeEngagedUsers ?? 4276),
      activeEngagedGrowthPct: baseKpis.activeEngagedGrowthPct ?? 12.9,
      returningUsers: scale(baseKpis.returningUsers ?? 2948),
      returningUsersSharePct: baseKpis.returningUsersSharePct ?? 68.9,
    };
  }, [baseKpis, factor]);

  const purchaseBarData = useMemo(() => {
    const list =
      appliedFilters.packageName === 'all'
        ? basePurchases
        : basePurchases.filter((p) => p.name === appliedFilters.packageName);
    return list.map((p) => ({ ...p, count: Math.max(1, Math.round(p.count * factor)) }));
  }, [basePurchases, appliedFilters.packageName, factor]);

  const engTypeData = useMemo(
    () =>
      baseEngTypes.map((item) => ({
        ...item,
        count: item.name.startsWith('E-Book') ? kpis.contentViews : kpis.audioPlays,
      })),
    [baseEngTypes, kpis.contentViews, kpis.audioPlays]
  );

  const chartData = useMemo(() => {
    const raw = base.trends?.[granularity] || [];
    return raw.map((pt) => ({
      ...pt,
      engagements: Math.round(pt.engagements * factor),
    }));
  }, [base.trends, granularity, factor]);

  const activeRows = useMemo(() => {
    const uq = appliedFilters.userQuery.trim().toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    if (tableTab === 'product') {
      return baseProductPerf.filter((r) => {
        if (appliedFilters.packageName !== 'all' && r.packageName !== appliedFilters.packageName) {
          return false;
        }
        if (q && !r.packageName.toLowerCase().includes(q)) return false;
        return true;
      });
    }
    if (tableTab === 'user') {
      return baseUserEng.filter((r) => {
        if (appliedFilters.packageName !== 'all' && r.packageName !== appliedFilters.packageName) {
          return false;
        }
        const term = uq || q;
        if (
          term &&
          !r.userId.toLowerCase().includes(term) &&
          !r.userName.toLowerCase().includes(term)
        ) {
          return false;
        }
        return true;
      });
    }
    if (tableTab === 'content') {
      return baseContentCons.filter((r) => {
        if (appliedFilters.packageName !== 'all' && r.packageName !== appliedFilters.packageName) {
          return false;
        }
        if (appliedFilters.contentType !== 'all' && r.contentType !== appliedFilters.contentType) {
          return false;
        }
        if (q && !r.title.toLowerCase().includes(q)) return false;
        return true;
      });
    }
    return basePkgComp.filter(
      (r) => appliedFilters.packageName === 'all' || r.packageName === appliedFilters.packageName
    );
  }, [
    tableTab,
    baseProductPerf,
    baseUserEng,
    baseContentCons,
    basePkgComp,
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
    onToast?.('success', 'Applied Product & Engagement filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'last_30_days',
      productType: 'all',
      packageName: 'all',
      contentType: 'all',
      engagementType: 'all',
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
        const ws = wb.addWorksheet('Product Engagement');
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
        a.download = 'Product_Engagement_Report.xlsx';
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
        a.download = 'Product_Engagement_Report.csv';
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
      id: 'total-products',
      label: 'Total Products',
      value: formatInt(kpis.totalProducts),
      sub: `▲ +${kpis.totalProductsGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: Layers,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'total-packages',
      label: 'Total Packages',
      value: formatInt(kpis.totalPackages),
      sub: '—',
      subCls: 'text-slate-400',
      Icon: Box,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'total-purchases',
      label: 'Total Purchases',
      value: formatInt(kpis.totalPurchases),
      sub: `▲ +${kpis.totalPurchasesGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: ShoppingCart,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'unique-buyers',
      label: 'Unique Buyers',
      value: formatInt(kpis.uniqueBuyers),
      sub: `(${kpis.uniqueBuyersSharePct}%)`,
      subCls: 'text-slate-600',
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'content-views',
      label: 'Content Views',
      value: formatInt(kpis.contentViews),
      sub: `▲ +${kpis.contentViewsGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: BookOpen,
      iconCls: 'bg-purple-50 text-purple-600',
      flareColor: 'bg-purple-400/12',
    },
    {
      id: 'audio-plays',
      label: 'Audio Plays',
      value: formatInt(kpis.audioPlays),
      sub: `▲ +${kpis.audioPlaysGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: Headphones,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'engagement-rate',
      label: 'Engagement Rate',
      value: `${kpis.engagementRatePct}%`,
      sub: `▲ +${kpis.engagementRateGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: BarChart3,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
  ];

  const secondaryCards = [
    {
      id: 'avg-engagement',
      label: 'Avg. Engagement per User',
      value: String(kpis.avgEngagementPerUser),
      sub: `▲ +${kpis.avgEngagementGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: Target,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'avg-session',
      label: 'Avg. Session Duration',
      value: kpis.avgSessionDuration,
      sub: `▲ +${kpis.avgSessionGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: Clock,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'ebook-completion',
      label: 'E-Book Completion Rate',
      value: `${kpis.ebookCompletionRatePct}%`,
      sub: `▲ +${kpis.ebookCompletionGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: BookOpen,
      iconCls: 'bg-purple-50 text-purple-600',
      flareColor: 'bg-purple-400/12',
    },
    {
      id: 'audio-completion',
      label: 'Audio Completion Rate',
      value: `${kpis.audioCompletionRatePct}%`,
      sub: `▲ +${kpis.audioCompletionGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: Headphones,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'active-users',
      label: 'Active Users (≥ 1 Engagement)',
      value: formatInt(kpis.activeEngagedUsers),
      sub: `▲ +${kpis.activeEngagedGrowthPct}%`,
      subCls: 'text-emerald-600',
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'returning-users',
      label: 'Returning Users',
      value: formatInt(kpis.returningUsers),
      sub: `(${kpis.returningUsersSharePct}%)`,
      subCls: 'text-slate-600',
      Icon: Calendar,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
  ];

  const startRow = activeRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, activeRows.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const totalEngagements = engTypeData.reduce((s, i) => s + i.count, 0);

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
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:flex xl:flex-wrap xl:items-end gap-2.5">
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
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Product Type</label>
            <CustomSelect
              options={PRODUCT_TYPE_OPTIONS}
              value={draftFilters.productType}
              onChange={(val) => setDraftFilters((p) => ({ ...p, productType: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[130px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Package</label>
            <CustomSelect
              options={PACKAGE_OPTIONS}
              value={draftFilters.packageName}
              onChange={(val) => setDraftFilters((p) => ({ ...p, packageName: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[162px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Content Type</label>
            <CustomSelect
              options={CONTENT_TYPE_OPTIONS}
              value={draftFilters.contentType}
              onChange={(val) => setDraftFilters((p) => ({ ...p, contentType: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="xl:w-[145px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Engagement Type
            </label>
            <CustomSelect
              options={ENGAGEMENT_TYPE_OPTIONS}
              value={draftFilters.engagementType}
              onChange={(val) => setDraftFilters((p) => ({ ...p, engagementType: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-2 xl:flex-1 xl:min-w-[165px]">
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
        {/* Left: Product Performance (Purchases) */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-400/8 rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Product Performance (Purchases)
            </h3>
          </div>

          <div className="relative z-10 h-[205px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={purchaseBarData}
                margin={{ top: 20, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 10.5, fontWeight: 700 }}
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
                  data={engTypeData}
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
                  {engTypeData.map((entry, idx) => (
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
              {engTypeData.map((item) => (
                <div
                  key={item.name}
                  className="p-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                >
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
                      ({Number(item.pct).toFixed(1)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Engagement Trend */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-400/8 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] font-black text-indigo-950 tracking-tight">
                Engagement Trend
              </h3>
            </div>

            <div className="inline-flex items-center rounded-xl border border-slate-200/90 bg-slate-50/70 p-0.5">
              {['daily', 'weekly', 'monthly'].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setGranularity(id)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold capitalize transition-all cursor-pointer ${
                    granularity === id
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
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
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

      {/* Row 3: 6 Secondary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3 items-stretch">
        {secondaryCards.map((card) => {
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
                className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 ${card.iconCls}`}
              >
                <Icon className="w-4.5 h-4.5 transition-transform duration-300 group-hover:rotate-3" />
              </div>

              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-slate-500 leading-tight group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[16.5px] sm:text-[18px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums truncate">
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

      {/* Row 4: Sub-Tabs + Table Card */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'product', label: 'Product Performance' },
            { id: 'user', label: 'User Engagement' },
            { id: 'content', label: 'Content Consumption' },
            { id: 'comparison', label: 'Package Comparison' },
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
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
                {tableTab === 'product'
                  ? 'Product Performance'
                  : tableTab === 'user'
                  ? 'User Engagement'
                  : tableTab === 'content'
                  ? 'Content Consumption'
                  : 'Package Comparison'}
              </h3>
            </div>

            <div className="relative w-full sm:w-[260px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search package, title or user..."
                className="w-full h-[34px] pl-8.5 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="relative z-10 hidden md:block overflow-x-auto">
            {tableTab === 'product' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                    <th className="py-3 pl-5 pr-2 whitespace-nowrap">#</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">Package</th>
                    <th className="py-3 px-2.5 text-center whitespace-nowrap">Content Count</th>
                    <th className="py-3 px-2.5 text-center whitespace-nowrap">Purchases</th>
                    <th className="py-3 px-2.5 text-center whitespace-nowrap">Unique Buyers</th>
                    <th className="py-3 px-2.5 text-center whitespace-nowrap">Total Engagements</th>
                    <th className="py-3 px-2.5 text-center whitespace-nowrap">E-Book Views</th>
                    <th className="py-3 px-2.5 text-center whitespace-nowrap">Audio Plays</th>
                    <th className="py-3 px-2.5 text-center whitespace-nowrap">Completion Rate</th>
                    <th className="py-3 pl-2.5 pr-5 text-right whitespace-nowrap">Revenue (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[12px]">
                  {paginatedRows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-3 pl-5 pr-2 font-bold text-slate-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-2.5 font-extrabold text-indigo-950 group-hover/row:text-indigo-700 transition-colors">
                        {row.packageName}
                      </td>
                      <td className="py-3 px-2.5 text-center font-semibold text-slate-700 tabular-nums">
                        {row.contentCount}
                      </td>
                      <td className="py-3 px-2.5 text-center font-bold text-slate-900 tabular-nums">
                        {formatInt(row.purchases)}
                      </td>
                      <td className="py-3 px-2.5 text-center font-bold text-slate-800 tabular-nums">
                        {formatInt(row.uniqueBuyers)}
                      </td>
                      <td className="py-3 px-2.5 text-center font-bold text-slate-900 tabular-nums">
                        {formatInt(row.totalEngagements)}
                      </td>
                      <td className="py-3 px-2.5 text-center font-semibold text-slate-700 tabular-nums">
                        {formatInt(row.ebookViews)}
                      </td>
                      <td className="py-3 px-2.5 text-center font-semibold text-slate-700 tabular-nums">
                        {formatInt(row.audioPlays)}
                      </td>
                      <td className="py-3 px-2.5 text-center">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 tabular-nums">
                          {row.completionRatePct}%
                        </span>
                      </td>
                      <td className="py-3 pl-2.5 pr-5 text-right font-extrabold text-slate-900 tabular-nums">
                        {formatINR(row.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : tableTab === 'user' ? (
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
                    <th className="py-3 px-3 text-center">Avg. Duration</th>
                    <th className="py-3 pl-3 pr-5 text-center">Completion %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[12px]">
                  {paginatedRows.map((row, idx) => (
                    <tr
                      key={row.userId}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-3 pl-5 pr-2 font-bold text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-3 font-extrabold text-indigo-700">{row.userId}</td>
                      <td className="py-3 px-3 font-bold text-slate-900 group-hover/row:text-indigo-700">
                        {row.userName}
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700">{row.packageName}</td>
                      <td className="py-3 px-3 text-center font-bold">{row.sessions}</td>
                      <td className="py-3 px-3 text-center">{row.ebookViews}</td>
                      <td className="py-3 px-3 text-center">{row.audioPlays}</td>
                      <td className="py-3 px-3 text-center font-semibold">{row.avgDuration}</td>
                      <td className="py-3 pl-3 pr-5 text-center font-bold text-emerald-700">
                        {row.completionPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : tableTab === 'content' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase">
                    <th className="py-3 pl-5 pr-2">#</th>
                    <th className="py-3 px-3">Content Title</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3">Package</th>
                    <th className="py-3 px-3 text-center">Views / Plays</th>
                    <th className="py-3 px-3 text-center">Completions</th>
                    <th className="py-3 pl-3 pr-5 text-center">Completion Rate</th>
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
                        {row.title}
                      </td>
                      <td className="py-3 px-3 font-semibold text-indigo-700">{row.contentType}</td>
                      <td className="py-3 px-3 font-semibold text-slate-700">{row.packageName}</td>
                      <td className="py-3 px-3 text-center font-bold">
                        {formatInt(row.viewsOrPlays)}
                      </td>
                      <td className="py-3 px-3 text-center font-semibold">
                        {formatInt(row.completions)}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-center font-bold text-emerald-700">
                        {row.completionRatePct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase">
                    <th className="py-3 pl-5 pr-2">#</th>
                    <th className="py-3 px-3">Package</th>
                    <th className="py-3 px-3 text-center">Avg. Engagement / Buyer</th>
                    <th className="py-3 px-3 text-center">Returning Rate</th>
                    <th className="py-3 px-3 text-center">E-Book Share</th>
                    <th className="py-3 pl-3 pr-5 text-center">Audio Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[12px]">
                  {paginatedRows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-3 pl-5 pr-2 font-bold text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-3 font-extrabold text-indigo-950 group-hover/row:text-indigo-700">
                        {row.packageName}
                      </td>
                      <td className="py-3 px-3 text-center font-bold">
                        {row.avgEngagementPerBuyer}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-emerald-700">
                        {row.returningPct}%
                      </td>
                      <td className="py-3 px-3 text-center">{row.ebookSharePct}%</td>
                      <td className="py-3 pl-3 pr-5 text-center">{row.audioSharePct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Mobile Stacked Cards */}
          <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row, idx) => (
                <div
                  key={row.id || row.userId || idx}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
                >
                  {tableTab === 'product' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-black text-indigo-950">{row.packageName}</p>
                        <span className="inline-flex px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 tabular-nums">
                          {row.completionRatePct}% Completion
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-[11px] pt-1 border-t border-slate-100 tabular-nums">
                        <div>
                          <p className="text-slate-400 font-semibold">Purchases</p>
                          <p className="font-black text-slate-900">{formatInt(row.purchases)}</p>
                        </div>
                        <div>
                          <p className="text-slate-400 font-semibold">E-Book Views</p>
                          <p className="font-bold text-slate-800">{formatInt(row.ebookViews)}</p>
                        </div>
                        <div>
                          <p className="text-slate-400 font-semibold">Audio Plays</p>
                          <p className="font-bold text-slate-800">{formatInt(row.audioPlays)}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 tabular-nums">
                        <span className="text-slate-500">Buyers: {formatInt(row.uniqueBuyers)}</span>
                        <span className="font-black text-slate-900">{formatINR(row.revenue)}</span>
                      </div>
                    </>
                  )}

                  {tableTab === 'user' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-black text-slate-900">{row.userName}</p>
                        <span className="text-[11px] font-bold text-indigo-700">
                          {row.userId} • {row.packageName}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-100 tabular-nums">
                        <span>Sessions: <strong>{row.sessions}</strong></span>
                        <span>Duration: <strong>{row.avgDuration}</strong></span>
                        <span className="font-bold text-emerald-700">{row.completionPct}%</span>
                      </div>
                    </>
                  )}

                  {tableTab === 'content' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-black text-slate-900 truncate">{row.title}</p>
                        <span className="text-[10.5px] font-bold text-indigo-700 shrink-0">
                          {row.contentType}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-100 tabular-nums">
                        <span>{row.packageName} • Views/Plays: <strong>{formatInt(row.viewsOrPlays)}</strong></span>
                        <span className="font-bold text-emerald-700">{row.completionRatePct}%</span>
                      </div>
                    </>
                  )}

                  {tableTab === 'comparison' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-black text-indigo-950">{row.packageName}</p>
                        <span className="text-[11px] font-bold text-emerald-700 tabular-nums">
                          Returning: {row.returningPct}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-100 tabular-nums">
                        <span>Avg Eng: <strong>{row.avgEngagementPerBuyer}</strong></span>
                        <span>E-Book: {row.ebookSharePct}% • Audio: {row.audioSharePct}%</span>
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
