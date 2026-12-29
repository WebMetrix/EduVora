import React, { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Wallet,
  Coins,
  Share2,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Trophy,
  Percent,
  Search,
  RotateCcw,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  FileSpreadsheet,
  FileType2,
  BarChart3,
  ArrowLeftRight,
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
import { fetchWalletPayoutReport } from '../../redux/slices/reportSlice';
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

const STATUS_BADGE = {
  Successful: {
    Icon: CheckCircle2,
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  Pending: {
    Icon: Clock,
    cls: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  Rejected: {
    Icon: XCircle,
    cls: 'bg-rose-50 text-rose-700 border-rose-200/80',
  },
};

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');
const formatINR = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;
const formatAmountDecimal = (num) =>
  Number(Math.abs(num || 0)).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const splitDateTime = (value = '') => {
  const parts = String(value).split(',');
  if (parts.length >= 2) {
    return { date: parts[0].trim(), time: parts.slice(1).join(',').trim() };
  }
  return { date: String(value), time: '' };
};

const CustomBalanceTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 space-y-0.5">
      <p className="text-[11px] font-semibold text-slate-300">{label}</p>
      <p className="text-[12.5px] font-black text-white tabular-nums">
        {formatINR(payload[0]?.value)}
      </p>
    </div>
  );
};

const CustomFlowTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 text-[11.5px]">
      <p className="font-semibold text-slate-300">
        {item.name} {item.subtitle}
      </p>
      <p className="font-black mt-0.5 tabular-nums">{formatINR(item.amount)}</p>
    </div>
  );
};

const CustomPayoutDonutTooltip = ({ active, payload }) => {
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
        {formatInt(item.count)} requests ({Number(item.pct || 0).toFixed(1)}%)
      </p>
    </div>
  );
};

export default function WalletPayoutReportsView({ onToast }) {
  const dispatch = useDispatch();
  const {
    walletPayoutReport: data,
    walletPayoutLoading: isLoading,
    walletPayoutError: error,
  } = useSelector((state) => state.report);

  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'all_time',
    txType: 'all',
    statusName: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'all_time',
    txType: 'all',
    statusName: 'all',
  });
  const [granularity, setGranularity] = useState('monthly');
  const [tableTab, setTableTab] = useState('transactions');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  useEffect(() => {
    dispatch(
      fetchWalletPayoutReport({
        dateRange: appliedFilters.dateRange,
        transactionType: appliedFilters.txType,
        statusName: appliedFilters.statusName,
        search: searchQuery,
        granularity,
      })
    );
  }, [appliedFilters, searchQuery, granularity, dispatch]);

  const kpis = data?.kpis || {};
  const flowData = data?.flowComparison || [];
  const payoutDistData = data?.payoutStatusDistribution || [];
  const chartData = data?.trendSeries || [];
  const walletTransactions = data?.walletTransactions || [];
  const payoutRequests = data?.payoutRequests || [];
  const filterOpts = data?.filterOptions || { transactionTypes: [], statuses: [] };

  const txTypeOptions = [{ label: 'All Types', value: 'all' }, ...(filterOpts.transactionTypes || [])];
  const statusOptions = [{ label: 'All Status', value: 'all' }, ...(filterOpts.statuses || [])];

  const activeList = tableTab === 'transactions' ? walletTransactions : payoutRequests;
  const totalPages = Math.max(1, Math.ceil(activeList.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return activeList.slice(start, start + pageSize);
  }, [activeList, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied Wallet & Payout filters.');
  };

  const handleReset = () => {
    const reset = { dateRange: 'all_time', txType: 'all', statusName: 'all' };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setSearchQuery('');
    setPage(1);
  };

  const handleExport = async (format) => {
    setExportMenuOpen(false);
    try {
      const isTx = tableTab === 'transactions';
      if (format === 'Excel') {
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet(isTx ? 'Wallet Transactions' : 'Payout Requests');
        ws.columns = isTx
          ? [
              { header: '#', key: 'id', width: 8 },
              { header: 'Transaction ID', key: 'transactionId', width: 16 },
              { header: 'User ID', key: 'userId', width: 16 },
              { header: 'User Name', key: 'userName', width: 20 },
              { header: 'Type', key: 'transactionType', width: 18 },
              { header: 'Amount (INR)', key: 'amount', width: 14 },
              { header: 'Balance After (INR)', key: 'balanceAfter', width: 16 },
              { header: 'Date', key: 'transactionDate', width: 22 },
              { header: 'Status', key: 'status', width: 14 },
            ]
          : [
              { header: '#', key: 'id', width: 8 },
              { header: 'Request ID', key: 'requestId', width: 16 },
              { header: 'User ID', key: 'userId', width: 16 },
              { header: 'User Name', key: 'userName', width: 20 },
              { header: 'Amount (INR)', key: 'amount', width: 14 },
              { header: 'Payment Mode', key: 'paymentMode', width: 18 },
              { header: 'Request Date', key: 'requestDate', width: 22 },
              { header: 'Status', key: 'status', width: 14 },
            ];
        ws.getRow(1).font = { bold: true };
        activeList.forEach((r, idx) => ws.addRow({ ...r, id: idx + 1 }));
        const buf = await wb.xlsx.writeBuffer();
        const blob = new Blob([buf], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = isTx ? 'Wallet_Transactions_Report.xlsx' : 'Payout_Requests_Report.xlsx';
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const headers = isTx
          ? ['#', 'Transaction ID', 'User ID', 'User Name', 'Type', 'Amount', 'Balance After', 'Date', 'Status']
          : ['#', 'Request ID', 'User ID', 'User Name', 'Amount', 'Payment Mode', 'Request Date', 'Status'];
        const csv = [
          headers.join(','),
          ...activeList.map((r, idx) =>
            (isTx
              ? [idx + 1, r.transactionId, r.userId, r.userName, r.transactionType, r.amount, r.balanceAfter, r.transactionDate, r.status]
              : [idx + 1, r.requestId, r.userId, r.userName, r.amount, r.paymentMode, r.requestDate, r.status]
            )
              .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
              .join(',')
          ),
        ].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = isTx ? 'Wallet_Transactions_Report.csv' : 'Payout_Requests_Report.csv';
        a.click();
        URL.revokeObjectURL(url);
      }
      onToast?.('success', `Exported ${activeList.length} record(s) as ${format}.`);
    } catch {
      onToast?.('error', 'Unable to export report right now.');
    }
  };

  const creditsGrowth = Number(kpis.creditsGrowthPct ?? 0);
  const debitsGrowth = Number(kpis.debitsGrowthPct ?? 0);

  const primaryCards = [
    {
      id: 'credits',
      label: 'Total Credits',
      value: formatINR(kpis.totalCredits ?? 0),
      sub: `${creditsGrowth >= 0 ? '▲ +' : '▼ '}${creditsGrowth.toFixed(1)}% ${data?.compareLabel || 'all time total'}`,
      subCls: creditsGrowth >= 0 ? 'text-emerald-600' : 'text-rose-600',
      Icon: Coins,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'debits',
      label: 'Total Debits',
      value: formatINR(kpis.totalDebits ?? 0),
      sub: `${debitsGrowth >= 0 ? '▲ +' : '▼ '}${debitsGrowth.toFixed(1)}% ${data?.compareLabel || 'all time total'}`,
      subCls: 'text-slate-500',
      Icon: Share2,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'balance',
      label: 'Total Wallet Balance',
      value: formatINR(kpis.currentBalance ?? 0),
      sub: 'Live active wallets',
      subCls: 'text-emerald-600',
      Icon: Wallet,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'payout-total',
      label: 'Payouts Requested',
      value: formatINR(kpis.payoutsTotalAmount ?? 0),
      sub: `(${formatInt(kpis.payoutsTotalCount ?? 0)} requests)`,
      subCls: 'text-slate-500',
      Icon: ArrowLeftRight,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'payout-approved',
      label: 'Payouts Approved',
      value: formatINR(kpis.payoutsApprovedAmount ?? 0),
      sub: `(${formatInt(kpis.payoutsApprovedCount ?? 0)} requests)`,
      subCls: 'text-slate-500',
      Icon: CheckCircle2,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
  ];

  const secondaryCards = [
    {
      id: 'unique-users',
      label: 'Active Wallet Users',
      value: formatInt(kpis.uniqueUsers ?? 0),
      sub: 'Unique users in period',
      subCls: 'text-slate-500',
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
    },
    {
      id: 'avg-balance',
      label: 'Avg. Balance / User',
      value: formatINR(kpis.avgBalancePerUser ?? 0),
      sub: 'Mean wallet balance',
      subCls: 'text-slate-500',
      Icon: Wallet,
      iconCls: 'bg-violet-50 text-violet-600',
    },
    {
      id: 'top-balance',
      label: 'Highest Wallet Balance',
      value: `${kpis.highestBalanceUserId || '-'}`,
      sub: formatINR(kpis.highestBalanceAmount ?? 0),
      subCls: 'text-indigo-600',
      Icon: Trophy,
      iconCls: 'bg-amber-50 text-amber-500',
    },
    {
      id: 'payout-rate',
      label: 'Payout Success Rate',
      value: `${Number(kpis.payoutSuccessRatePct ?? 0).toFixed(1)}%`,
      sub: `${formatInt(kpis.payoutsApprovedCount ?? 0)} / ${formatInt(kpis.payoutsTotalCount ?? 0)}`,
      subCls: 'text-emerald-600',
      Icon: Percent,
      iconCls: 'bg-emerald-50 text-emerald-600',
    },
  ];

  const totalPayoutReq = payoutDistData.reduce((s, r) => s + Number(r.count || 0), 0);
  const startRow = activeList.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, activeList.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
              Wallet &amp; Payout Reports
            </h1>
            <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
              Analyze wallet credits, debits, member balances, and payout disbursement requests.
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

          <div className="lg:w-[180px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Transaction Type</label>
            <CustomSelect
              options={txTypeOptions}
              value={draftFilters.txType}
              onChange={(val) => setDraftFilters((p) => ({ ...p, txType: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:w-[155px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Status</label>
            <CustomSelect
              options={statusOptions}
              value={draftFilters.statusName}
              onChange={(val) => setDraftFilters((p) => ({ ...p, statusName: val }))}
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

      {/* Primary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-stretch">
        {primaryCards.map((c) => {
          const Icon = c.Icon;
          return (
            <div
              key={c.id}
              className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3 h-full"
            >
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

      {/* Row 2: Flow Trend + Flow Comparison + Payout Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
                Net Wallet Flow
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

          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -8, bottom: 2 }}>
                <defs>
                  <linearGradient id="walletBalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6D28D9" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#6D28D9" stopOpacity={0} />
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
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}K`}
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomBalanceTooltip />} />
                <Area
                  type="monotone"
                  dataKey="balance"
                  stroke="#6D28D9"
                  strokeWidth={2.2}
                  fill="url(#walletBalGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Credits vs Debits
            </h3>
          </div>

          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={flowData} margin={{ top: 20, right: 12, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 11, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}K`}
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomFlowTooltip />} />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={56}>
                  {flowData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                  <LabelList
                    dataKey="amount"
                    position="top"
                    formatter={(v) => formatINR(v)}
                    style={{ fill: '#1E1B4B', fontSize: '10px', fontWeight: 800 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Payout Status Distribution
            </h3>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 my-auto">
            <div className="relative w-[132px] h-[132px] shrink-0 flex items-center justify-center">
              <PieChart width={132} height={132}>
                <Pie
                  data={
                    totalPayoutReq > 0
                      ? payoutDistData.filter((i) => i.count > 0)
                      : [{ name: 'Empty', count: 1, pct: 100, color: '#E2E8F0' }]
                  }
                  cx={66}
                  cy={66}
                  innerRadius={42}
                  outerRadius={60}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="count"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {(totalPayoutReq > 0
                    ? payoutDistData.filter((i) => i.count > 0)
                    : [{ color: '#E2E8F0' }]
                  ).map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPayoutDonutTooltip />} />
              </PieChart>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span className="text-[18px] font-black text-slate-900 leading-tight tabular-nums">
                  {formatInt(totalPayoutReq)}
                </span>
                <span className="text-[9.5px] font-bold text-slate-500 leading-tight">
                  Payout Requests
                </span>
              </div>
            </div>

            <div className="w-full space-y-1.5">
              {payoutDistData.map((item) => (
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
                  <div className="flex items-center gap-1.5 tabular-nums">
                    <span className="font-black text-slate-900">{formatInt(item.count)}</span>
                    <span className="text-slate-500 font-semibold text-[11px]">
                      ({Number(item.pct).toFixed(1)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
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
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center gap-3 h-full"
            >
              <div
                className={`relative z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${card.iconCls}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-slate-500 leading-tight">
                  {card.label}
                </p>
                <h3 className="text-[18px] sm:text-[20px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 tabular-nums truncate">
                  {card.value}
                </h3>
                {card.sub && <p className={`text-[10.5px] font-bold mt-0.5 ${card.subCls}`}>{card.sub}</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 4: Tabs + Table */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'transactions', label: `Wallet Transactions (${walletTransactions.length})` },
            { id: 'payouts', label: `Payout Requests (${payoutRequests.length})` },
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

        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </div>
              <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
                {tableTab === 'transactions' ? 'Wallet Transactions' : 'Payout Requests'}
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
                placeholder="Search by ID, User ID or Name"
                className="w-full h-[34px] pl-8.5 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="hidden md:block overflow-x-auto">
            {tableTab === 'transactions' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                    <th className="py-3 pl-4 pr-1.5 whitespace-nowrap">#</th>
                    <th className="py-3 px-2 whitespace-nowrap">Transaction ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User Name</th>
                    <th className="py-3 px-2 whitespace-nowrap">Type</th>
                    <th className="py-3 px-2 whitespace-nowrap">Wallet Type</th>
                    <th className="py-3 px-2 text-right whitespace-nowrap">Amount (₹)</th>
                    <th className="py-3 px-2 text-right whitespace-nowrap">Balance After (₹)</th>
                    <th className="py-3 px-2 whitespace-nowrap">Date</th>
                    <th className="py-3 pl-2 pr-4 text-center whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
                  {isLoading ? (
                    <tr>
                      <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold">
                        Loading wallet report...
                      </td>
                    </tr>
                  ) : paginatedRows.length > 0 ? (
                    paginatedRows.map((row, idx) => {
                      const statusCfg = STATUS_BADGE[row.status] || STATUS_BADGE.Successful;
                      const StatusIcon = statusCfg.Icon;
                      const isPositive = Number(row.amount) >= 0;
                      const dt = splitDateTime(row.transactionDate);
                      return (
                        <tr
                          key={row.transactionId}
                          className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                        >
                          <td className="py-2.5 pl-4 pr-1.5 font-bold text-slate-500 tabular-nums">
                            {(safePage - 1) * pageSize + idx + 1}
                          </td>
                          <td className="py-2.5 px-2 font-extrabold text-indigo-700 whitespace-nowrap tabular-nums">
                            {row.transactionId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-700 whitespace-nowrap tabular-nums">
                            {row.userId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-900 whitespace-nowrap">
                            {row.userName}
                          </td>
                          <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                            {row.transactionType}
                          </td>
                          <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                            {row.walletType}
                          </td>
                          <td
                            className={`py-2.5 px-2 text-right font-extrabold whitespace-nowrap tabular-nums ${
                              isPositive ? 'text-emerald-600' : 'text-rose-500'
                            }`}
                          >
                            {isPositive ? '+' : '-'}
                            {formatAmountDecimal(row.amount)}
                          </td>
                          <td className="py-2.5 px-2 text-right font-bold text-slate-900 whitespace-nowrap tabular-nums">
                            {formatAmountDecimal(row.balanceAfter)}
                          </td>
                          <td className="py-2.5 px-2 font-medium text-slate-600 whitespace-nowrap leading-tight">
                            <div className="text-[11px] font-semibold text-slate-700">{dt.date}</div>
                            {dt.time && <div className="text-[10px] text-slate-400 mt-0.5">{dt.time}</div>}
                          </td>
                          <td className="py-2.5 pl-2 pr-4 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${statusCfg.cls}`}
                            >
                              <StatusIcon className="w-3 h-3 shrink-0" />
                              <span>{row.status}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold">
                        No wallet transactions found.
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
                    <th className="py-3 px-2 whitespace-nowrap">Request ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User Name</th>
                    <th className="py-3 px-2 text-right whitespace-nowrap">Amount (₹)</th>
                    <th className="py-3 px-2 whitespace-nowrap">Payment Mode</th>
                    <th className="py-3 px-2 whitespace-nowrap">Request Date</th>
                    <th className="py-3 pl-2 pr-4 text-center whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
                  {paginatedRows.length > 0 ? (
                    paginatedRows.map((row, idx) => {
                      const statusCfg = STATUS_BADGE[row.status] || STATUS_BADGE.Successful;
                      const StatusIcon = statusCfg.Icon;
                      const dt = splitDateTime(row.requestDate);
                      return (
                        <tr
                          key={row.requestId}
                          className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                        >
                          <td className="py-2.5 pl-4 pr-1.5 font-bold text-slate-500 tabular-nums">
                            {(safePage - 1) * pageSize + idx + 1}
                          </td>
                          <td className="py-2.5 px-2 font-extrabold text-indigo-700 whitespace-nowrap tabular-nums">
                            {row.requestId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-700 whitespace-nowrap tabular-nums">
                            {row.userId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-900 whitespace-nowrap">
                            {row.userName}
                          </td>
                          <td className="py-2.5 px-2 text-right font-extrabold text-slate-900 whitespace-nowrap tabular-nums">
                            {formatAmountDecimal(row.amount)}
                          </td>
                          <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                            {row.paymentMode}
                          </td>
                          <td className="py-2.5 px-2 font-medium text-slate-600 whitespace-nowrap leading-tight">
                            <div className="text-[11px] font-semibold text-slate-700">{dt.date}</div>
                            {dt.time && <div className="text-[10px] text-slate-400 mt-0.5">{dt.time}</div>}
                          </td>
                          <td className="py-2.5 pl-2 pr-4 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${statusCfg.cls}`}
                            >
                              <StatusIcon className="w-3 h-3 shrink-0" />
                              <span>{row.status}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400 font-semibold">
                        No payout requests found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          <div className="md:hidden p-3.5 space-y-2.5">
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row) => {
                const statusCfg = STATUS_BADGE[row.status] || STATUS_BADGE.Successful;
                const StatusIcon = statusCfg.Icon;
                return (
                  <div
                    key={row.transactionId || row.requestId}
                    className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[13px] font-black text-slate-900">{row.userName}</p>
                        <p className="text-[11px] font-bold text-indigo-600">
                          {row.transactionId || row.requestId} • {row.transactionType || row.paymentMode}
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
                      <span className="font-semibold text-slate-500">
                        {row.transactionDate || row.requestDate}
                      </span>
                      <span className="font-black text-slate-900 tabular-nums">
                        ₹{formatAmountDecimal(row.amount)}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
                No records found.
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40">
            <p className="text-[11.5px] font-semibold text-slate-500">
              Showing {startRow} – {endRow} of {activeList.length} records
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
