import React, { useState, useMemo } from 'react';
import {
  Coins,
  ShoppingCart,
  CheckCircle2,
  Clock,
  XCircle,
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
  Receipt,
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
  { label: 'Starter', value: 'Starter' },
  { label: 'Growth', value: 'Growth' },
  { label: 'Professional', value: 'Professional' },
  { label: 'Premium', value: 'Premium' },
];

const PAYMENT_STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Successful', value: 'Successful' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Failed', value: 'Failed' },
];

const ORDER_TYPE_OPTIONS = [
  { label: 'All Orders', value: 'all' },
  { label: 'New Purchase', value: 'New Purchase' },
  { label: 'Upgrade', value: 'Upgrade' },
  { label: 'Renewal', value: 'Renewal' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10 / page', value: 10 },
  { label: '5 / page', value: 5 },
  { label: '25 / page', value: 25 },
];

const STATUS_BADGE = {
  Successful: {
    Icon: CheckCircle2,
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  Pending: {
    Icon: Clock,
    cls: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  Failed: {
    Icon: XCircle,
    cls: 'bg-rose-50 text-rose-700 border-rose-200/80',
  },
};

const RANGE_SCALE = {
  last_30_days: 1,
  last_7_days: 0.25,
  last_90_days: 2.8,
};

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');
const formatINR = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;
const formatAmountDecimal = (num) =>
  Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const CustomRevenueTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const val = payload[0]?.value ?? 0;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 space-y-0.5">
      <p className="text-[11px] font-semibold text-slate-300">{label}</p>
      <p className="text-[12.5px] font-black text-white tabular-nums">{formatINR(val)}</p>
    </div>
  );
};

const CustomPackageTooltip = ({ active, payload }) => {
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
        {formatINR(item.revenue)} ({formatInt(item.orders)} orders • {item.sharePct}%)
      </p>
    </div>
  );
};

export default function SalesRevenueReportsView({ data = {}, onToast }) {
  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'last_30_days',
    packageName: 'all',
    paymentStatus: 'all',
    orderType: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'last_30_days',
    packageName: 'all',
    paymentStatus: 'all',
    orderType: 'all',
  });
  const [granularity, setGranularity] = useState('daily');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const base = data?.last_30_days || {};
  const baseKpis = base.kpis || {};
  const basePackages = base.packages || [];
  const baseTransactions = base.transactions || [];

  const rangeFactor = RANGE_SCALE[appliedFilters.dateRange] ?? 1;
  const pkgMatch =
    appliedFilters.packageName !== 'all'
      ? basePackages.find((p) => p.name === appliedFilters.packageName)
      : null;
  const pkgFactor = pkgMatch ? Number(pkgMatch.sharePct) / 100 : 1;
  const totalFactor = rangeFactor * pkgFactor;

  const kpis = useMemo(() => {
    const totalOrders = Math.max(1, Math.round(Number(baseKpis.totalOrders ?? 4892) * totalFactor));
    const totalRevenue = Math.max(
      1000,
      Math.round(Number(baseKpis.totalRevenue ?? 4276500) * totalFactor)
    );
    const successfulRevenue = Math.round(
      Number(baseKpis.successfulRevenue ?? 4196500) * totalFactor
    );
    const pendingRevenue = Math.round(Number(baseKpis.pendingRevenue ?? 41200) * totalFactor);
    const failedRevenue = Math.max(0, totalRevenue - successfulRevenue - pendingRevenue);
    const compareLabel =
      appliedFilters.dateRange === 'last_7_days'
        ? 'vs prev. 7 days'
        : appliedFilters.dateRange === 'last_90_days'
        ? 'vs prev. 90 days'
        : 'vs prev. 30 days';

    return {
      totalOrders,
      totalOrdersGrowthPct: baseKpis.totalOrdersGrowthPct ?? 14.6,
      totalRevenue,
      totalRevenueGrowthPct: baseKpis.totalRevenueGrowthPct ?? 16.8,
      successfulRevenue,
      successfulSharePct: baseKpis.successfulSharePct ?? 98.1,
      pendingRevenue,
      pendingSharePct: baseKpis.pendingSharePct ?? 1.0,
      failedRevenue,
      failedSharePct: baseKpis.failedSharePct ?? 0.9,
      compareLabel,
    };
  }, [baseKpis, totalFactor, appliedFilters.dateRange]);

  const packageItems = useMemo(() => {
    const list =
      appliedFilters.packageName === 'all'
        ? basePackages
        : basePackages.filter((p) => p.name === appliedFilters.packageName);
    const scaled = list.map((p) => ({
      ...p,
      orders: Math.max(1, Math.round(p.orders * rangeFactor)),
      revenue: Math.max(1000, Math.round(p.revenue * rangeFactor)),
    }));
    const revSum = scaled.reduce((s, p) => s + p.revenue, 0) || 1;
    return scaled.map((p) => ({
      ...p,
      sharePct:
        appliedFilters.packageName === 'all' && rangeFactor === 1
          ? p.sharePct
          : Number(((p.revenue / revSum) * 100).toFixed(1)),
    }));
  }, [basePackages, appliedFilters.packageName, rangeFactor]);

  const chartData = useMemo(() => {
    const raw = base.trends?.[granularity] || [];
    const sliced =
      granularity === 'daily' && appliedFilters.dateRange === 'last_7_days' ? raw.slice(-7) : raw;
    return sliced.map((pt) => ({
      ...pt,
      revenue: Math.round(pt.revenue * pkgFactor * (granularity === 'daily' ? 1 : rangeFactor)),
    }));
  }, [base.trends, granularity, appliedFilters.dateRange, pkgFactor, rangeFactor]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseTransactions.filter((t) => {
      if (appliedFilters.packageName !== 'all' && t.packageName !== appliedFilters.packageName) {
        return false;
      }
      if (
        appliedFilters.paymentStatus !== 'all' &&
        t.paymentStatus !== appliedFilters.paymentStatus
      ) {
        return false;
      }
      if (appliedFilters.orderType !== 'all' && t.orderType !== appliedFilters.orderType) {
        return false;
      }
      if (q) {
        const hit =
          t.orderId.toLowerCase().includes(q) ||
          t.userId.toLowerCase().includes(q) ||
          t.userName.toLowerCase().includes(q) ||
          (t.email || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [baseTransactions, appliedFilters, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied Sales & Revenue filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'last_30_days',
      packageName: 'all',
      paymentStatus: 'all',
      orderType: 'all',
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
        const ws = wb.addWorksheet('Sales Transactions');
        ws.columns = [
          { header: '#', key: 'id', width: 8 },
          { header: 'Order ID', key: 'orderId', width: 14 },
          { header: 'User ID', key: 'userId', width: 12 },
          { header: 'User Name', key: 'userName', width: 18 },
          { header: 'Package', key: 'packageName', width: 15 },
          { header: 'Amount (INR)', key: 'amount', width: 14 },
          { header: 'Payment Status', key: 'paymentStatus', width: 15 },
          { header: 'Order Date', key: 'orderDate', width: 22 },
          { header: 'Activation Date', key: 'activationDate', width: 22 },
        ];
        ws.getRow(1).font = { bold: true };
        filteredTransactions.forEach((r, idx) => ws.addRow({ ...r, id: idx + 1 }));
        const buf = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Sales_Revenue_Report.xlsx';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const headers = [
          '#',
          'Order ID',
          'User ID',
          'User Name',
          'Package',
          'Amount',
          'Payment Status',
          'Order Date',
          'Activation Date',
        ];
        const csv = [
          headers.join(','),
          ...filteredTransactions.map((r, idx) =>
            [
              idx + 1,
              r.orderId,
              r.userId,
              r.userName,
              r.packageName,
              r.amount,
              r.paymentStatus,
              r.orderDate,
              r.activationDate,
            ]
              .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
              .join(',')
          ),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Sales_Revenue_Report.csv';
        a.click();
        URL.revokeObjectURL(url);
      }
      onToast?.(
        'success',
        `Exported ${filteredTransactions.length} sales transaction(s) as ${format}.`
      );
    } catch {
      onToast?.('info', 'Unable to export report right now.');
    }
  };

  const kpiCards = [
    {
      id: 'total-orders',
      label: 'Total Orders',
      value: formatInt(kpis.totalOrders),
      sub: `▲ +${Number(kpis.totalOrdersGrowthPct).toFixed(1)}% ${kpis.compareLabel}`,
      subCls: 'text-emerald-600',
      Icon: ShoppingCart,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'total-revenue',
      label: 'Total Revenue',
      value: formatINR(kpis.totalRevenue),
      sub: `▲ +${Number(kpis.totalRevenueGrowthPct).toFixed(1)}% ${kpis.compareLabel}`,
      subCls: 'text-emerald-600',
      Icon: Coins,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'successful-revenue',
      label: 'Successful Revenue',
      value: formatINR(kpis.successfulRevenue),
      sub: `(${Number(kpis.successfulSharePct).toFixed(1)}%)`,
      subCls: 'text-slate-500',
      Icon: CheckCircle2,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'pending-revenue',
      label: 'Pending Revenue',
      value: formatINR(kpis.pendingRevenue),
      sub: `(${Number(kpis.pendingSharePct).toFixed(1)}%)`,
      subCls: 'text-slate-500',
      Icon: Clock,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'failed-revenue',
      label: 'Failed Revenue',
      value: formatINR(kpis.failedRevenue),
      sub: `(${Number(kpis.failedSharePct).toFixed(1)}%)`,
      subCls: 'text-slate-500',
      Icon: XCircle,
      iconCls: 'bg-rose-50 text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
  ];

  const startRow = filteredTransactions.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, filteredTransactions.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const donutTotalRevenue = packageItems.reduce((s, p) => s + p.revenue, 0);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
              Sales &amp; Revenue Report
            </h1>
            <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
              Analyze package sales, revenue, and key business performance over time.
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

          <div className="lg:w-[160px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Payment Status
            </label>
            <CustomSelect
              options={PAYMENT_STATUS_OPTIONS}
              value={draftFilters.paymentStatus}
              onChange={(val) => setDraftFilters((p) => ({ ...p, paymentStatus: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:w-[160px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Order Type</label>
            <CustomSelect
              options={ORDER_TYPE_OPTIONS}
              value={draftFilters.orderType}
              onChange={(val) => setDraftFilters((p) => ({ ...p, orderType: val }))}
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
        {kpiCards.map((card) => {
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
                <h3 className="text-[18px] sm:text-[20px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums truncate">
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

      {/* Row 2: Revenue Trend + Sales by Package */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left: Revenue Trend */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[15px] sm:text-[16.5px] font-black text-indigo-950 tracking-tight">
                Revenue Trend
              </h3>
            </div>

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
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 6, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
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
                  tickFormatter={(v) => (v === 0 ? '0' : Number(v).toLocaleString('en-IN'))}
                  tick={{ fill: '#64748B', fontSize: 10.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={62}
                />
                <Tooltip content={<CustomRevenueTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue (₹)"
                  stroke="#7C3AED"
                  strokeWidth={2.2}
                  fill="url(#salesRevGrad)"
                  dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 1.8 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="relative z-10 flex items-center justify-center pt-2 border-t border-slate-100 mt-1">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED]" />
              <span>Revenue (₹)</span>
            </span>
          </div>
        </div>

        {/* Right: Sales by Package */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-44 h-44 bg-violet-400/8 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Receipt className="w-4 h-4" />
            </div>
            <h3 className="text-[15px] sm:text-[16.5px] font-black text-indigo-950 tracking-tight">
              Sales by Package
            </h3>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 my-auto">
            <div className="relative w-[150px] h-[150px] shrink-0 flex items-center justify-center">
              <PieChart width={150} height={150}>
                <Pie
                  data={packageItems}
                  cx={75}
                  cy={75}
                  innerRadius={48}
                  outerRadius={68}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="revenue"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {packageItems.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPackageTooltip />} />
              </PieChart>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span className="text-[13.5px] font-black text-slate-900 leading-tight tabular-nums">
                  {formatINR(donutTotalRevenue)}
                </span>
                <span className="text-[9.5px] font-bold text-slate-500 mt-0.5">Total Revenue</span>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full">
              <div className="grid grid-cols-[1.2fr_auto_auto_auto] gap-x-2.5 text-[10.5px] font-bold text-slate-500 pb-1.5 border-b border-slate-100">
                <span>Package</span>
                <span className="text-right">Orders</span>
                <span className="text-right">Revenue</span>
                <span className="text-right">Share</span>
              </div>
              <div className="divide-y divide-slate-100/80">
                {packageItems.map((item) => (
                  <div
                    key={item.name}
                    className="grid grid-cols-[1.2fr_auto_auto_auto] gap-x-2.5 items-center py-2 text-[11.5px] hover:bg-slate-50/80 rounded-md px-0.5 transition-colors tabular-nums"
                  >
                    <span className="flex items-center gap-1.5 font-bold text-slate-800 min-w-0 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="text-right font-semibold text-slate-700">
                      {formatInt(item.orders)}
                    </span>
                    <span className="text-right font-black text-slate-900">
                      {formatINR(item.revenue)}
                    </span>
                    <span className="text-right font-semibold text-slate-500 w-10">
                      {Number(item.sharePct).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Sales Transactions Table & Mobile Cards */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Header Bar */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <Receipt className="w-4 h-4" />
            </div>
            <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
              Sales Transactions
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
                placeholder="Search by Order ID, User ID, Name or Email"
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
                <th className="py-3 px-2.5 whitespace-nowrap">Order ID</th>
                <th className="py-3 px-2.5 whitespace-nowrap">User ID</th>
                <th className="py-3 px-2.5 whitespace-nowrap">User Name</th>
                <th className="py-3 px-2.5 whitespace-nowrap">Package</th>
                <th className="py-3 px-2.5 text-right whitespace-nowrap">Amount (₹)</th>
                <th className="py-3 px-2.5 text-center whitespace-nowrap">Payment Status</th>
                <th className="py-3 px-2.5 whitespace-nowrap">Order Date</th>
                <th className="py-3 pl-2.5 pr-5 whitespace-nowrap">Activation Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35 text-[12px]">
              {paginatedRows.length > 0 ? (
                paginatedRows.map((row, idx) => {
                  const statusCfg = STATUS_BADGE[row.paymentStatus] || STATUS_BADGE.Successful;
                  const StatusIcon = statusCfg.Icon;
                  return (
                    <tr
                      key={row.orderId}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-3 pl-5 pr-2 font-bold text-slate-500 tabular-nums">
                        {(safePage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="py-3 px-2.5 font-extrabold text-indigo-700 group-hover/row:text-indigo-800 whitespace-nowrap tabular-nums">
                        {row.orderId}
                      </td>
                      <td className="py-3 px-2.5 font-bold text-slate-700 whitespace-nowrap tabular-nums">
                        {row.userId}
                      </td>
                      <td className="py-3 px-2.5 font-bold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                        {row.userName}
                      </td>
                      <td className="py-3 px-2.5 font-semibold text-slate-700 whitespace-nowrap">
                        {row.packageName}
                      </td>
                      <td className="py-3 px-2.5 text-right font-extrabold text-slate-900 whitespace-nowrap tabular-nums">
                        {formatAmountDecimal(row.amount)}
                      </td>
                      <td className="py-3 px-2.5 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusCfg.cls}`}
                        >
                          <StatusIcon className="w-3 h-3 shrink-0" />
                          <span>{row.paymentStatus}</span>
                        </span>
                      </td>
                      <td className="py-3 px-2.5 font-medium text-slate-600 whitespace-nowrap">
                        {row.orderDate}
                      </td>
                      <td className="py-3 pl-2.5 pr-5 font-medium text-slate-600 whitespace-nowrap">
                        {row.activationDate}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400 font-semibold">
                    No sales transactions match your selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
          {paginatedRows.length > 0 ? (
            paginatedRows.map((row) => {
              const statusCfg = STATUS_BADGE[row.paymentStatus] || STATUS_BADGE.Successful;
              const StatusIcon = statusCfg.Icon;
              return (
                <div
                  key={row.orderId}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[13px] font-black text-slate-900 truncate">
                        {row.userName}
                      </p>
                      <p className="text-[11px] font-bold text-indigo-600">
                        {row.orderId} • {row.userId}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${statusCfg.cls}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      <span>{row.paymentStatus}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11.5px] pt-1 border-t border-slate-100">
                    <span className="font-semibold text-slate-600">Package: {row.packageName}</span>
                    <span className="font-black text-slate-900 tabular-nums">
                      ₹{formatAmountDecimal(row.amount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10.5px] text-slate-400 font-medium pt-1 border-t border-slate-100">
                    <span>Order: {row.orderDate}</span>
                    <span>Act: {row.activationDate}</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
              No sales transactions match your selected filters.
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40">
          <p className="text-[11.5px] font-semibold text-slate-500">
            Showing {startRow} – {endRow} of {filteredTransactions.length} orders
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
