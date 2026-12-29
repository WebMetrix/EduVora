import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ExcelJS from 'exceljs';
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
import {
  CreditCard,
  Download,
  ChevronDown,
  FileSpreadsheet,
  FileType2,
  Calendar,
  Search,
  RotateCcw,
  IndianRupee,
  CheckCircle2,
  Clock,
  XCircle,
  Coins,
  Wallet,
  Percent,
  BarChart3,
  PieChart as PieChartIcon,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { fetchPaymentRefundReport } from '../../redux/slices/reportSlice';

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

const STATUS_BADGE = {
  Success: {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: CheckCircle2,
    cardIconCls: 'bg-emerald-50 text-emerald-600',
    flareColor: 'bg-emerald-400/12',
  },
  Completed: {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: CheckCircle2,
    cardIconCls: 'bg-emerald-50 text-emerald-600',
    flareColor: 'bg-emerald-400/12',
  },
  Processed: {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: CheckCircle2,
    cardIconCls: 'bg-emerald-50 text-emerald-600',
    flareColor: 'bg-emerald-400/12',
  },
  Refunded: {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: CheckCircle2,
    cardIconCls: 'bg-emerald-50 text-emerald-600',
    flareColor: 'bg-emerald-400/12',
  },
  Pending: {
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
    Icon: Clock,
    cardIconCls: 'bg-amber-50 text-amber-500',
    flareColor: 'bg-amber-400/12',
  },
  Initiated: {
    cls: 'bg-amber-50 text-amber-700 border-amber-200',
    Icon: Clock,
    cardIconCls: 'bg-amber-50 text-amber-500',
    flareColor: 'bg-amber-400/12',
  },
  Failed: {
    cls: 'bg-rose-50 text-rose-700 border-rose-200',
    Icon: XCircle,
    cardIconCls: 'bg-rose-50 text-rose-500',
    flareColor: 'bg-rose-400/12',
  },
  Rejected: {
    cls: 'bg-rose-50 text-rose-700 border-rose-200',
    Icon: XCircle,
    cardIconCls: 'bg-rose-50 text-rose-500',
    flareColor: 'bg-rose-400/12',
  },
};

const formatInt = (n) => Number(n || 0).toLocaleString('en-IN');
const formatINR = (n) => `₹${Math.round(Number(n || 0)).toLocaleString('en-IN')}`;
const formatAmountDecimal = (n) =>
  Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const splitDateTime = (dtStr) => {
  if (!dtStr || dtStr === '—' || dtStr === '-') return { date: dtStr || '—', time: '' };
  const idx = dtStr.lastIndexOf(',');
  if (idx === -1) return { date: dtStr, time: '' };
  return {
    date: dtStr.slice(0, idx).trim(),
    time: dtStr.slice(idx + 1).trim(),
  };
};

const getStatusStyle = (name = '') => {
  if (STATUS_BADGE[name]) return STATUS_BADGE[name];
  const lower = String(name).toLowerCase();
  if (lower.includes('success') || lower.includes('complet') || lower.includes('refund') || lower.includes('process')) {
    return STATUS_BADGE.Success;
  }
  if (lower.includes('fail') || lower.includes('reject') || lower.includes('cancel')) {
    return STATUS_BADGE.Failed;
  }
  return STATUS_BADGE.Pending;
};

const CustomAmountTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 backdrop-blur-md border border-indigo-100 rounded-xl shadow-lg px-3 py-2 text-[11px]">
      <p className="font-extrabold text-indigo-950 mb-0.5">{label}</p>
      <p className="font-bold text-indigo-700 tabular-nums">{formatINR(payload[0]?.value)}</p>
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

export default function PaymentRefundReportsView({ onToast }) {
  const dispatch = useDispatch();
  const { paymentRefundReport, paymentRefundLoading, paymentRefundError } = useSelector(
    (state) => state.report
  );

  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'all_time',
    paymentMethod: 'all',
    paymentStatusId: 'all',
    refundStatus: 'all',
    packageId: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'all_time',
    paymentMethod: 'all',
    paymentStatusId: 'all',
    refundStatus: 'all',
    packageId: 'all',
  });

  const [granularity, setGranularity] = useState('monthly');
  const [tableTab, setTableTab] = useState('payments');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  useEffect(() => {
    dispatch(
      fetchPaymentRefundReport({
        ...appliedFilters,
        granularity,
      })
    );
  }, [dispatch, appliedFilters, granularity]);

  const kpis = paymentRefundReport?.kpis || {};
  const compareLabel = paymentRefundReport?.compareLabel || 'all time total';
  const statusDistribution = paymentRefundReport?.statusDistribution || [];
  const paymentTrend = paymentRefundReport?.paymentTrend || [];
  const refundTrend = paymentRefundReport?.refundTrend || [];
  const rawPayments = paymentRefundReport?.paymentTransactions || [];
  const rawRefunds = paymentRefundReport?.refundTransactions || [];
  const filterOptions = paymentRefundReport?.filterOptions || {};

  const methodOptions = useMemo(
    () => [{ value: 'all', label: 'All Methods' }, ...(filterOptions.methods || [])],
    [filterOptions.methods]
  );
  const paymentStatusOptions = useMemo(
    () => [{ value: 'all', label: 'All Statuses' }, ...(filterOptions.paymentStatuses || [])],
    [filterOptions.paymentStatuses]
  );
  const refundStatusOptions = useMemo(
    () => [{ value: 'all', label: 'All Refund Statuses' }, ...(filterOptions.refundStatuses || [])],
    [filterOptions.refundStatuses]
  );
  const packageOptions = useMemo(
    () => [{ value: 'all', label: 'All Packages' }, ...(filterOptions.packages || [])],
    [filterOptions.packages]
  );

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rawPayments;
    return rawPayments.filter((r) =>
      [r.transactionId, r.orderId, r.userId, r.userName, r.email, r.packageName, r.paymentMethod, r.status]
        .some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [rawPayments, searchQuery]);

  const filteredRefunds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rawRefunds;
    return rawRefunds.filter((r) =>
      [r.refundId, r.orderId, r.userId, r.userName, r.packageName, r.refundMethod, r.status]
        .some((v) => String(v || '').toLowerCase().includes(q))
    );
  }, [rawRefunds, searchQuery]);

  const activeRows = tableTab === 'payments' ? filteredPayments : filteredRefunds;
  const totalPages = Math.max(1, Math.ceil(activeRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return activeRows.slice(start, start + pageSize);
  }, [activeRows, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied Payments & Refund report filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'all_time',
      paymentMethod: 'all',
      paymentStatusId: 'all',
      refundStatus: 'all',
      packageId: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setSearchQuery('');
    setPage(1);
  };

  const handleExport = async (format) => {
    setExportMenuOpen(false);
    try {
      const isPay = tableTab === 'payments';
      const rows = activeRows;
      if (format === 'Excel') {
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet(isPay ? 'Payment Transactions' : 'Refund Transactions');
        ws.columns = isPay
          ? [
              { header: '#', key: 'rowNo', width: 8 },
              { header: 'Transaction ID', key: 'transactionId', width: 18 },
              { header: 'Order ID', key: 'orderId', width: 18 },
              { header: 'User ID', key: 'userId', width: 14 },
              { header: 'User Name', key: 'userName', width: 20 },
              { header: 'Package', key: 'packageName', width: 18 },
              { header: 'Amount (INR)', key: 'amount', width: 14 },
              { header: 'Payment Method', key: 'paymentMethod', width: 16 },
              { header: 'Status', key: 'status', width: 12 },
              { header: 'Payment Date', key: 'paymentDate', width: 24 },
            ]
          : [
              { header: '#', key: 'rowNo', width: 8 },
              { header: 'Refund ID', key: 'refundId', width: 18 },
              { header: 'Order ID', key: 'orderId', width: 18 },
              { header: 'User ID', key: 'userId', width: 14 },
              { header: 'User Name', key: 'userName', width: 20 },
              { header: 'Package', key: 'packageName', width: 18 },
              { header: 'Refund Amount (INR)', key: 'amount', width: 18 },
              { header: 'Method', key: 'refundMethod', width: 16 },
              { header: 'Status', key: 'status', width: 14 },
              { header: 'Refund Date', key: 'refundDate', width: 24 },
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
        a.download = isPay ? 'Payment_Transactions_Report.xlsx' : 'Refund_Transactions_Report.xlsx';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const headers = isPay
          ? ['#', 'Transaction ID', 'Order ID', 'User ID', 'User Name', 'Package', 'Amount', 'Payment Method', 'Status', 'Payment Date']
          : ['#', 'Refund ID', 'Order ID', 'User ID', 'User Name', 'Package', 'Refund Amount', 'Method', 'Status', 'Refund Date'];
        const csv = [
          headers.join(','),
          ...rows.map((r, idx) =>
            (isPay
              ? [idx + 1, r.transactionId, r.orderId, r.userId, r.userName, r.packageName, r.amount, r.paymentMethod, r.status, r.paymentDate]
              : [idx + 1, r.refundId, r.orderId, r.userId, r.userName, r.packageName, r.amount, r.refundMethod, r.status, r.refundDate]
            )
              .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
              .join(',')
          ),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = isPay ? 'Payment_Transactions_Report.csv' : 'Refund_Transactions_Report.csv';
        a.click();
        URL.revokeObjectURL(url);
      }
      onToast?.('success', `Exported ${rows.length} record(s) as ${format}.`);
    } catch {
      onToast?.('error', 'Unable to export report right now.');
    }
  };

  const primaryCards = useMemo(() => {
    const netGrowth = Number(kpis.netCollectionsGrowthPct || 0);
    const statusCards = statusDistribution.map((s) => {
      const style = getStatusStyle(s.name);
      return {
        id: `status-${s.statusId || s.name}`,
        label: `${s.name} Payments`,
        value: formatINR(s.amount),
        sub: `(${Number(s.pct || 0).toFixed(1)}%) | ${formatInt(s.count)} Txns`,
        subCls: 'text-slate-600',
        Icon: style.Icon,
        iconCls: style.cardIconCls,
        flareColor: style.flareColor,
      };
    });

    return [
      {
        id: 'total-payments',
        label: 'Total Payments',
        value: formatINR(kpis.totalPaymentsAmount),
        sub: `${formatInt(kpis.totalPaymentsCount)} Transactions`,
        subCls: 'text-slate-600',
        Icon: IndianRupee,
        iconCls: 'bg-emerald-50 text-emerald-600',
        flareColor: 'bg-emerald-400/12',
      },
      ...statusCards,
      {
        id: 'total-refunds',
        label: 'Total Refunds',
        value: formatINR(kpis.totalRefundsAmount),
        sub: `${formatInt(kpis.totalRefundsCount)} Refunds`,
        subCls: 'text-slate-600',
        Icon: RotateCcw,
        iconCls: 'bg-violet-50 text-violet-600',
        flareColor: 'bg-violet-400/12',
      },
      {
        id: 'net-collections',
        label: 'Net Collections',
        value: formatINR(kpis.netCollectionsAmount),
        sub: `${netGrowth >= 0 ? '▲ +' : '▼ '}${netGrowth.toFixed(1)}% ${compareLabel}`,
        subCls: netGrowth >= 0 ? 'text-emerald-600' : 'text-rose-600',
        Icon: Coins,
        iconCls: 'bg-indigo-50 text-indigo-600',
        flareColor: 'bg-indigo-400/12',
      },
    ];
  }, [kpis, statusDistribution, compareLabel]);

  const successItem = useMemo(
    () =>
      statusDistribution.find((s) => {
        const lower = String(s.name || '').toLowerCase();
        return lower === 'success' || lower.includes('complet');
      }),
    [statusDistribution]
  );

  const secondaryCards = useMemo(() => {
    const totalCount = Number(kpis.totalPaymentsCount || 0);
    const totalAmount = Number(kpis.totalPaymentsAmount || 0);
    const avgPayValue = totalCount > 0 ? Math.round(totalAmount / totalCount) : 0;

    return [
      {
        id: 'top-method',
        label: 'Top Payment Method',
        value: kpis.topMethod || '—',
        sub: `${formatINR(kpis.topMethodAmount)} (${Number(kpis.topMethodSharePct || 0).toFixed(1)}%)`,
        subCls: 'text-slate-600 font-bold',
        Icon: Wallet,
        iconCls: 'bg-indigo-50 text-indigo-600',
        flareColor: 'bg-indigo-400/12',
      },
      {
        id: 'success-rate',
        label: 'Payment Success Rate',
        value: `${Number(successItem?.pct || 0).toFixed(1)}%`,
        sub: `${formatInt(successItem?.count || 0)} Successful Txns`,
        subCls: 'text-emerald-600 font-bold',
        Icon: Percent,
        iconCls: 'bg-emerald-50 text-emerald-600',
        flareColor: 'bg-emerald-400/12',
      },
      {
        id: 'refund-rate',
        label: 'Refund Rate',
        value: `${Number(kpis.refundRatePct || 0).toFixed(1)}%`,
        sub: `${formatInt(kpis.totalRefundsCount)} Refunds`,
        subCls: 'text-violet-600 font-bold',
        Icon: RotateCcw,
        iconCls: 'bg-violet-50 text-violet-600',
        flareColor: 'bg-violet-400/12',
      },
      {
        id: 'avg-pay-value',
        label: 'Avg. Payment Value',
        value: formatINR(avgPayValue),
        sub: `${formatInt(totalCount)} Total Txns`,
        subCls: 'text-slate-600 font-bold',
        Icon: IndianRupee,
        iconCls: 'bg-purple-50 text-purple-600',
        flareColor: 'bg-purple-400/12',
      },
    ];
  }, [kpis, successItem]);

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

  const donutTotal = statusDistribution.reduce((s, i) => s + Number(i.count || 0), 0);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
              Payments &amp; Refund Reports
            </h1>
            <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
              Analyze payment transactions, success rates, failures and refund performance.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          {paymentRefundLoading && (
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

      {paymentRefundError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[12.5px] font-bold text-rose-700">
          {paymentRefundError}
        </div>
      )}

      {/* Filter Bar Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.1)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 xl:flex xl:items-end gap-2.5">
          <div className="sm:col-span-2 lg:col-span-2 xl:w-[220px] xl:shrink-0">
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

          <div className="lg:col-span-1 xl:w-[140px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Payment Method</label>
            <CustomSelect
              options={methodOptions}
              value={draftFilters.paymentMethod}
              onChange={(val) => setDraftFilters((p) => ({ ...p, paymentMethod: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:col-span-1 xl:w-[135px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Payment Status</label>
            <CustomSelect
              options={paymentStatusOptions}
              value={draftFilters.paymentStatusId}
              onChange={(val) => setDraftFilters((p) => ({ ...p, paymentStatusId: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:col-span-1 xl:w-[145px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Refund Status</label>
            <CustomSelect
              options={refundStatusOptions}
              value={draftFilters.refundStatus}
              onChange={(val) => setDraftFilters((p) => ({ ...p, refundStatus: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:col-span-1 xl:w-[150px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Package</label>
            <CustomSelect
              options={packageOptions}
              value={draftFilters.packageId}
              onChange={(val) => setDraftFilters((p) => ({ ...p, packageId: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-6 xl:flex-1 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2">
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

      {/* Row 1: Primary Stat Cards (Dynamic from DB statusDistribution) */}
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
                <p className="text-[10.5px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[16px] sm:text-[17.5px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums truncate">
                  {card.value}
                </h3>
                <p className={`text-[10px] font-bold mt-0.5 truncate tabular-nums ${card.subCls}`}>
                  {card.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Payment Trend + Payment Status Distribution + Refund Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Payment Trend */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-400/8 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] font-black text-indigo-950 tracking-tight">Payment Trend</h3>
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

          <div className="relative z-10 h-[185px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={paymentTrend} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="payTrendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748B', fontSize: 9.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={16}
                />
                <YAxis
                  tickFormatter={(v) => (v === 0 ? '0' : Number(v).toLocaleString('en-IN'))}
                  tick={{ fill: '#64748B', fontSize: 9.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip content={<CustomAmountTooltip />} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#7C3AED"
                  strokeWidth={2}
                  fill="url(#payTrendGrad)"
                  dot={{ r: 2, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="relative z-10 flex items-center justify-center pt-2 border-t border-slate-100 mt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED]" />
              <span>Payment Amount (₹)</span>
            </span>
          </div>
        </div>

        {/* Payment Status Distribution */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-40 h-40 bg-violet-400/8 rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <PieChartIcon className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] font-black text-indigo-950 tracking-tight">
              Payment Status Distribution
            </h3>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-3 my-auto">
            <div className="relative w-[138px] h-[138px] shrink-0 flex items-center justify-center">
              <PieChart width={138} height={138}>
                <Pie
                  data={
                    donutTotal > 0
                      ? statusDistribution.filter((i) => i.count > 0)
                      : [{ name: 'Empty', count: 1, pct: 100, color: '#E2E8F0' }]
                  }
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
                  {(donutTotal > 0
                    ? statusDistribution.filter((i) => i.count > 0)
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
                <span className="text-[10px] font-bold text-slate-500">Payments</span>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full space-y-2">
              {statusDistribution.length > 0 ? (
                statusDistribution.map((item) => (
                  <div key={item.name} className="p-1 rounded-lg hover:bg-slate-50 transition-colors">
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
                <p className="text-[11.5px] text-slate-400 font-semibold">No status data available.</p>
              )}
            </div>
          </div>
        </div>

        {/* Refund Trend */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-44 h-44 bg-purple-400/8 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] font-black text-indigo-950 tracking-tight">Refund Trend</h3>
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

          <div className="relative z-10 h-[185px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={refundTrend} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="refundTrendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A855F7" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#A855F7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#64748B', fontSize: 9.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={16}
                />
                <YAxis
                  tickFormatter={(v) => (v === 0 ? '0' : Number(v).toLocaleString('en-IN'))}
                  tick={{ fill: '#64748B', fontSize: 9.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip content={<CustomAmountTooltip />} />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#A855F7"
                  strokeWidth={2}
                  fill="url(#refundTrendGrad)"
                  dot={{ r: 2, fill: '#FFFFFF', stroke: '#A855F7', strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="relative z-10 flex items-center justify-center pt-2 border-t border-slate-100 mt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A855F7]" />
              <span>Refund Amount (₹)</span>
            </span>
          </div>
        </div>
      </div>

      {/* Row 3: Secondary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
        {secondaryCards.map((card) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-36 h-36 ${card.flareColor} rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />
              <div
                className={`relative z-10 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 ${card.iconCls}`}
              >
                <Icon className="w-5 h-5 transition-transform duration-300 group-hover:rotate-3" />
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[18px] sm:text-[20px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums truncate">
                  {card.value}
                </h3>
                {card.sub && (
                  <p className={`text-[10.5px] mt-0.5 truncate tabular-nums ${card.subCls}`}>
                    {card.sub}
                  </p>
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
            { id: 'payments', label: 'Payment Transactions' },
            { id: 'refunds', label: 'Refund Transactions' },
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
              <CreditCard className="w-4.5 h-4.5 text-indigo-600" />
              <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
                {tableTab === 'payments' ? 'Payment Transactions' : 'Refund Transactions'}
              </h3>
            </div>

            <div className="relative w-full sm:w-[275px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by Order ID, Transaction ID, User ID or Email"
                className="w-full h-[34px] pl-8.5 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="relative z-10 hidden md:block overflow-x-auto">
            {tableTab === 'payments' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                    <th className="py-3 pl-4 pr-1.5 whitespace-nowrap">#</th>
                    <th className="py-3 px-2 whitespace-nowrap">Transaction ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">Order ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User Name</th>
                    <th className="py-3 px-2 whitespace-nowrap">Package</th>
                    <th className="py-3 px-2 text-right whitespace-nowrap">Amount (₹)</th>
                    <th className="py-3 px-2 whitespace-nowrap">Payment Method</th>
                    <th className="py-3 px-2 text-center whitespace-nowrap">Status</th>
                    <th className="py-3 pl-2 pr-4 whitespace-nowrap">Payment Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
                  {paginatedRows.length > 0 ? (
                    paginatedRows.map((row, idx) => {
                      const statusCfg = getStatusStyle(row.status);
                      const StatusIcon = statusCfg.Icon;
                      const dt = splitDateTime(row.paymentDate);
                      return (
                        <tr
                          key={row.id || row.transactionId || idx}
                          className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                        >
                          <td className="py-2.5 pl-4 pr-1.5 font-bold text-slate-500 tabular-nums">
                            {(safePage - 1) * pageSize + idx + 1}
                          </td>
                          <td className="py-2.5 px-2 font-extrabold text-indigo-700 group-hover/row:text-indigo-800 whitespace-nowrap tabular-nums">
                            {row.transactionId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-700 whitespace-nowrap tabular-nums">
                            {row.orderId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-700 whitespace-nowrap tabular-nums">
                            {row.userId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                            {row.userName}
                          </td>
                          <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                            {row.packageName}
                          </td>
                          <td className="py-2.5 px-2 text-right font-extrabold text-slate-900 whitespace-nowrap tabular-nums">
                            {formatAmountDecimal(row.amount)}
                          </td>
                          <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                            {row.paymentMethod}
                          </td>
                          <td className="py-2.5 px-2 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${statusCfg.cls}`}
                            >
                              <StatusIcon className="w-3 h-3 shrink-0" />
                              <span>{row.status}</span>
                            </span>
                          </td>
                          <td className="py-2.5 pl-2 pr-4 font-medium text-slate-600 whitespace-nowrap leading-tight">
                            <div className="text-[11px] font-semibold text-slate-700">{dt.date}</div>
                            {dt.time && <div className="text-[10px] text-slate-400 mt-0.5">{dt.time}</div>}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold">
                        No payment transactions match your selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                    <th className="py-3 pl-4 pr-1.5 whitespace-nowrap">#</th>
                    <th className="py-3 px-2 whitespace-nowrap">Refund ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">Order ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User Name</th>
                    <th className="py-3 px-2 whitespace-nowrap">Package</th>
                    <th className="py-3 px-2 text-right whitespace-nowrap">Refund Amount (₹)</th>
                    <th className="py-3 px-2 whitespace-nowrap">Method</th>
                    <th className="py-3 px-2 text-center whitespace-nowrap">Status</th>
                    <th className="py-3 pl-2 pr-4 whitespace-nowrap">Refund Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
                  {paginatedRows.length > 0 ? (
                    paginatedRows.map((row, idx) => {
                      const statusCfg = getStatusStyle(row.status);
                      const StatusIcon = statusCfg.Icon;
                      const dt = splitDateTime(row.refundDate);
                      return (
                        <tr
                          key={row.id || row.refundId || idx}
                          className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                        >
                          <td className="py-2.5 pl-4 pr-1.5 font-bold text-slate-500 tabular-nums">
                            {(safePage - 1) * pageSize + idx + 1}
                          </td>
                          <td className="py-2.5 px-2 font-extrabold text-indigo-700 whitespace-nowrap tabular-nums">
                            {row.refundId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-700 whitespace-nowrap tabular-nums">
                            {row.orderId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-700 whitespace-nowrap tabular-nums">
                            {row.userId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                            {row.userName}
                          </td>
                          <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                            {row.packageName}
                          </td>
                          <td className="py-2.5 px-2 text-right font-extrabold text-rose-600 tabular-nums">
                            {formatAmountDecimal(row.amount)}
                          </td>
                          <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                            {row.refundMethod}
                          </td>
                          <td className="py-2.5 px-2 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${statusCfg.cls}`}
                            >
                              <StatusIcon className="w-3 h-3 shrink-0" />
                              <span>{row.status}</span>
                            </span>
                          </td>
                          <td className="py-2.5 pl-2 pr-4 font-medium text-slate-600 whitespace-nowrap leading-tight">
                            <div className="text-[11px] font-semibold text-slate-700">{dt.date}</div>
                            {dt.time && <div className="text-[10px] text-slate-400 mt-0.5">{dt.time}</div>}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold">
                        No refund transactions match your selected filters.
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
              paginatedRows.map((row, idx) => {
                const statusCfg = getStatusStyle(row.status);
                const StatusIcon = statusCfg.Icon;
                const key = row.transactionId || row.refundId || idx;
                const dtText = row.paymentDate || row.refundDate;
                return (
                  <div
                    key={key}
                    className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-black text-slate-900 truncate">{row.userName}</p>
                        <p className="text-[11px] font-bold text-indigo-600">
                          {key} • {row.orderId}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${statusCfg.cls}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        <span>{row.status}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11.5px] pt-1 border-t border-slate-100">
                      <span className="font-semibold text-slate-600">
                        {row.packageName} • {row.paymentMethod || row.refundMethod}
                      </span>
                      <span className="font-black text-slate-900 tabular-nums">
                        ₹{formatAmountDecimal(row.amount)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10.5px] text-slate-400 font-medium pt-1 border-t border-slate-100">
                      <span>User: {row.userId}</span>
                      <span>{dtText}</span>
                    </div>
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
              Showing {startRow} – {endRow} of {activeRows.length} transactions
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
