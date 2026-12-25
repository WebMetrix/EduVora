import React, { useState, useMemo } from 'react';
import {
  Wallet,
  Coins,
  Share2,
  CheckCircle2,
  XCircle,
  Users,
  Trophy,
  Clock,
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

const WALLET_TYPE_OPTIONS = [
  { label: 'All Types', value: 'all' },
  { label: 'Earnings', value: 'Earnings' },
  { label: 'Withdrawal', value: 'Withdrawal' },
  { label: 'Payout', value: 'Payout' },
  { label: 'Adjustment', value: 'Adjustment' },
];

const TX_TYPE_OPTIONS = [
  { label: 'All Types', value: 'all' },
  { label: 'Commission Credit', value: 'Commission Credit' },
  { label: 'Withdrawal', value: 'Withdrawal' },
  { label: 'Payout', value: 'Payout' },
  { label: 'Adjustment', value: 'Adjustment' },
];

const PAYOUT_STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Successful', value: 'Successful' },
  { label: 'Approved', value: 'Approved' },
  { label: 'Rejected', value: 'Rejected' },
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
  Approved: {
    Icon: CheckCircle2,
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  Rejected: {
    Icon: XCircle,
    cls: 'bg-rose-50 text-rose-700 border-rose-200/80',
  },
};

const RANGE_SCALE = {
  last_30_days: 1,
  last_7_days: 0.25,
  last_90_days: 2.7,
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
    return {
      date: parts[0].trim(),
      time: parts.slice(1).join(',').trim(),
    };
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

export default function WalletPayoutReportsView({ data = {}, onToast }) {
  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'last_30_days',
    walletType: 'all',
    transactionType: 'all',
    payoutStatus: 'all',
    userQuery: '',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'last_30_days',
    walletType: 'all',
    transactionType: 'all',
    payoutStatus: 'all',
    userQuery: '',
  });
  const [granularity, setGranularity] = useState('daily');
  const [tableTab, setTableTab] = useState('transactions');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const base = data?.last_30_days || {};
  const baseKpis = base.kpis || {};
  const baseFlow = base.flowComparison || [];
  const basePayoutDist = base.payoutStatusDistribution || [];
  const baseWalletTxs = base.walletTransactions || [];
  const basePayoutReqs = base.payoutRequests || [];

  const factor = RANGE_SCALE[appliedFilters.dateRange] ?? 1;

  const kpis = useMemo(() => {
    const totalCredits = Math.round(Number(baseKpis.totalCredits ?? 1024680) * factor);
    const totalDebits = Math.round(Number(baseKpis.totalDebits ?? 738920) * factor);
    const currentBalance = Math.max(0, totalCredits - totalDebits);
    const payoutsRequestedAmount = Math.round(
      Number(baseKpis.payoutsRequestedAmount ?? 612000) * factor
    );
    const payoutsRequestedCount = Math.max(
      1,
      Math.round(Number(baseKpis.payoutsRequestedCount ?? 46) * factor)
    );
    const payoutsApprovedCount = Math.max(
      1,
      Math.round(Number(baseKpis.payoutsApprovedCount ?? 42) * factor)
    );
    const payoutsRejectedCount = Math.max(0, payoutsRequestedCount - payoutsApprovedCount);
    const payoutsApprovedAmount = Math.round(
      Number(baseKpis.payoutsApprovedAmount ?? 574000) * factor
    );
    const payoutsRejectedAmount = Math.max(0, payoutsRequestedAmount - payoutsApprovedAmount);
    const compareLabel =
      appliedFilters.dateRange === 'last_7_days'
        ? 'vs prev. 7 days'
        : appliedFilters.dateRange === 'last_90_days'
        ? 'vs prev. 90 days'
        : 'vs prev. 30 days';

    return {
      totalCredits,
      creditsGrowthPct: baseKpis.creditsGrowthPct ?? 18.6,
      totalDebits,
      debitsGrowthPct: baseKpis.debitsGrowthPct ?? 16.1,
      currentBalance,
      payoutsRequestedAmount,
      payoutsRequestedCount,
      payoutsApprovedAmount,
      payoutsApprovedCount,
      payoutsRejectedAmount,
      payoutsRejectedCount,
      uniqueUsers: Math.max(1, Math.round(Number(baseKpis.uniqueUsers ?? 3412) * factor)),
      uniqueUsersGrowthPct: baseKpis.uniqueUsersGrowthPct ?? 12.9,
      avgBalancePerUser: baseKpis.avgBalancePerUser ?? 83.74,
      highestBalanceUserId: baseKpis.highestBalanceUserId || 'EV100458',
      highestBalanceAmount: baseKpis.highestBalanceAmount ?? 18420,
      avgProcessingTimeDays: baseKpis.avgProcessingTimeDays ?? 1.2,
      payoutSuccessRatePct: baseKpis.payoutSuccessRatePct ?? 91.3,
      compareLabel,
    };
  }, [baseKpis, factor, appliedFilters.dateRange]);

  const flowData = useMemo(
    () =>
      baseFlow.map((item) => ({
        ...item,
        amount: item.name === 'Credits' ? kpis.totalCredits : kpis.totalDebits,
      })),
    [baseFlow, kpis.totalCredits, kpis.totalDebits]
  );

  const payoutDistData = useMemo(() => {
    const total = kpis.payoutsApprovedCount + kpis.payoutsRejectedCount || 1;
    return basePayoutDist.map((item) => {
      const count = item.name === 'Approved' ? kpis.payoutsApprovedCount : kpis.payoutsRejectedCount;
      return {
        ...item,
        count,
        pct: factor === 1 ? item.pct : Number(((count / total) * 100).toFixed(1)),
      };
    });
  }, [basePayoutDist, kpis.payoutsApprovedCount, kpis.payoutsRejectedCount, factor]);

  const chartData = useMemo(() => {
    const raw = base.trends?.[granularity] || [];
    const sliced =
      granularity === 'daily' && appliedFilters.dateRange === 'last_7_days' ? raw.slice(-7) : raw;
    return sliced.map((pt) => ({
      ...pt,
      balance: Math.round(pt.balance * (granularity === 'daily' ? 1 : factor)),
    }));
  }, [base.trends, granularity, appliedFilters.dateRange, factor]);

  const filteredWalletTransactions = useMemo(() => {
    const uq = appliedFilters.userQuery.trim().toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    return baseWalletTxs.filter((r) => {
      if (appliedFilters.walletType !== 'all' && r.walletType !== appliedFilters.walletType) {
        return false;
      }
      if (
        appliedFilters.transactionType !== 'all' &&
        r.transactionType !== appliedFilters.transactionType
      ) {
        return false;
      }
      if (
        appliedFilters.payoutStatus !== 'all' &&
        appliedFilters.payoutStatus === 'Rejected' &&
        r.status === 'Successful'
      ) {
        return false;
      }
      if (uq) {
        const hitUser =
          r.userId.toLowerCase().includes(uq) ||
          r.userName.toLowerCase().includes(uq) ||
          (r.email || '').toLowerCase().includes(uq);
        if (!hitUser) return false;
      }
      if (q) {
        const hit =
          r.transactionId.toLowerCase().includes(q) ||
          r.userId.toLowerCase().includes(q) ||
          r.userName.toLowerCase().includes(q) ||
          (r.email || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [baseWalletTxs, appliedFilters, searchQuery]);

  const filteredPayoutRequests = useMemo(() => {
    const uq = appliedFilters.userQuery.trim().toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    return basePayoutReqs.filter((r) => {
      if (
        appliedFilters.payoutStatus !== 'all' &&
        appliedFilters.payoutStatus !== 'Successful' &&
        r.status !== appliedFilters.payoutStatus
      ) {
        return false;
      }
      if (uq) {
        const hitUser =
          r.userId.toLowerCase().includes(uq) ||
          r.userName.toLowerCase().includes(uq) ||
          (r.email || '').toLowerCase().includes(uq);
        if (!hitUser) return false;
      }
      if (q) {
        const hit =
          r.requestId.toLowerCase().includes(q) ||
          r.userId.toLowerCase().includes(q) ||
          r.userName.toLowerCase().includes(q) ||
          (r.email || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [basePayoutReqs, appliedFilters, searchQuery]);

  const activeRows =
    tableTab === 'transactions' ? filteredWalletTransactions : filteredPayoutRequests;

  const totalPages = Math.max(1, Math.ceil(activeRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return activeRows.slice(start, start + pageSize);
  }, [activeRows, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied Wallet & Payout report filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'last_30_days',
      walletType: 'all',
      transactionType: 'all',
      payoutStatus: 'all',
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
      const isTx = tableTab === 'transactions';
      const rows = activeRows;
      if (format === 'Excel') {
        const wb = new ExcelJS.Workbook();
        const ws = wb.addWorksheet(isTx ? 'Wallet Transactions' : 'Payout Requests');
        ws.columns = isTx
          ? [
              { header: '#', key: 'id', width: 8 },
              { header: 'Transaction ID', key: 'transactionId', width: 16 },
              { header: 'User ID', key: 'userId', width: 12 },
              { header: 'User Name', key: 'userName', width: 18 },
              { header: 'Transaction Type', key: 'transactionType', width: 18 },
              { header: 'Wallet Type', key: 'walletType', width: 14 },
              { header: 'Amount (INR)', key: 'amount', width: 14 },
              { header: 'Balance After (INR)', key: 'balanceAfter', width: 18 },
              { header: 'Transaction Date', key: 'transactionDate', width: 22 },
              { header: 'Status', key: 'status', width: 14 },
            ]
          : [
              { header: '#', key: 'id', width: 8 },
              { header: 'Request ID', key: 'requestId', width: 14 },
              { header: 'User ID', key: 'userId', width: 12 },
              { header: 'User Name', key: 'userName', width: 18 },
              { header: 'Account', key: 'account', width: 22 },
              { header: 'Requested Amount', key: 'requestedAmount', width: 18 },
              { header: 'Net Payable', key: 'netPayable', width: 16 },
              { header: 'Status', key: 'status', width: 14 },
              { header: 'Requested On', key: 'requestedOn', width: 22 },
              { header: 'Processed On', key: 'processedOn', width: 22 },
            ];
        ws.getRow(1).font = { bold: true };
        rows.forEach((r, idx) => ws.addRow({ ...r, id: idx + 1 }));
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
          ? [
              '#',
              'Transaction ID',
              'User ID',
              'User Name',
              'Transaction Type',
              'Wallet Type',
              'Amount',
              'Balance After',
              'Transaction Date',
              'Status',
            ]
          : [
              '#',
              'Request ID',
              'User ID',
              'User Name',
              'Account',
              'Requested Amount',
              'Net Payable',
              'Status',
              'Requested On',
              'Processed On',
            ];
        const csv = [
          headers.join(','),
          ...rows.map((r, idx) =>
            (isTx
              ? [
                  idx + 1,
                  r.transactionId,
                  r.userId,
                  r.userName,
                  r.transactionType,
                  r.walletType,
                  r.amount,
                  r.balanceAfter,
                  r.transactionDate,
                  r.status,
                ]
              : [
                  idx + 1,
                  r.requestId,
                  r.userId,
                  r.userName,
                  r.account,
                  r.requestedAmount,
                  r.netPayable,
                  r.status,
                  r.requestedOn,
                  r.processedOn,
                ]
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
      onToast?.('success', `Exported ${rows.length} record(s) as ${format}.`);
    } catch {
      onToast?.('info', 'Unable to export report right now.');
    }
  };

  const primaryCards = [
    {
      id: 'total-credits',
      label: 'Total Wallet Credits',
      value: formatINR(kpis.totalCredits),
      sub: `▲ +${Number(kpis.creditsGrowthPct).toFixed(1)}% ${kpis.compareLabel}`,
      subCls: 'text-emerald-600',
      Icon: Wallet,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'total-debits',
      label: 'Total Wallet Debits',
      value: formatINR(kpis.totalDebits),
      sub: `▲ +${Number(kpis.debitsGrowthPct).toFixed(1)}%`,
      subCls: 'text-emerald-600',
      Icon: Wallet,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'current-balance',
      label: 'Current Wallet Balance',
      value: formatINR(kpis.currentBalance),
      sub: null,
      Icon: Coins,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'payouts-requested',
      label: 'Payouts Requested',
      value: formatINR(kpis.payoutsRequestedAmount),
      sub: `(${kpis.payoutsRequestedCount} Requests)`,
      subCls: 'text-slate-500',
      Icon: Share2,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'payouts-approved',
      label: 'Payouts Approved',
      value: formatINR(kpis.payoutsApprovedAmount),
      sub: `(${kpis.payoutsApprovedCount} Requests)`,
      subCls: 'text-slate-500',
      Icon: CheckCircle2,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'payouts-rejected',
      label: 'Payouts Rejected',
      value: formatINR(kpis.payoutsRejectedAmount),
      sub: `(${kpis.payoutsRejectedCount} Requests)`,
      subCls: 'text-slate-500',
      Icon: XCircle,
      iconCls: 'bg-rose-50 text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
  ];

  const secondaryCards = [
    {
      id: 'unique-users',
      label: 'Unique Wallet Users',
      value: formatInt(kpis.uniqueUsers),
      sub: `▲ +${Number(kpis.uniqueUsersGrowthPct).toFixed(1)}%`,
      subCls: 'text-emerald-600',
      Icon: Users,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'avg-balance',
      label: 'Avg. Wallet Balance per User',
      value: `₹${Number(kpis.avgBalancePerUser).toFixed(2)}`,
      sub: null,
      Icon: Coins,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'highest-balance',
      label: 'Highest Wallet Balance',
      value: kpis.highestBalanceUserId,
      sub: formatINR(kpis.highestBalanceAmount),
      subCls: 'text-slate-700 font-extrabold',
      Icon: Trophy,
      iconCls: 'bg-violet-50 text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'avg-processing',
      label: 'Avg. Payout Processing Time',
      value: `${kpis.avgProcessingTimeDays} Days`,
      sub: null,
      Icon: Clock,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'payout-success',
      label: 'Payout Success Rate',
      value: `${kpis.payoutSuccessRatePct}%`,
      sub: null,
      Icon: Percent,
      iconCls: 'bg-purple-50 text-purple-600',
      flareColor: 'bg-purple-400/12',
    },
  ];

  const startRow = activeRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, activeRows.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const totalPayoutReq = payoutDistData.reduce((s, i) => s + i.count, 0);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
              Wallets &amp; Payouts Reports
            </h1>
            <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
              Analyze wallet balance, credits, debits, withdrawals and payout performance.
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
          <div className="sm:col-span-2 lg:col-span-2 xl:w-[260px] xl:shrink-0">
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

          <div className="lg:col-span-1 xl:w-[130px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Wallet Type</label>
            <CustomSelect
              options={WALLET_TYPE_OPTIONS}
              value={draftFilters.walletType}
              onChange={(val) => setDraftFilters((p) => ({ ...p, walletType: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:col-span-1 xl:w-[140px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Transaction Type
            </label>
            <CustomSelect
              options={TX_TYPE_OPTIONS}
              value={draftFilters.transactionType}
              onChange={(val) => setDraftFilters((p) => ({ ...p, transactionType: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:col-span-1 xl:w-[125px] xl:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Payout Status</label>
            <CustomSelect
              options={PAYOUT_STATUS_OPTIONS}
              value={draftFilters.payoutStatus}
              onChange={(val) => setDraftFilters((p) => ({ ...p, payoutStatus: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4 xl:flex-1 xl:min-w-[165px]">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">User</label>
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
                <p className="text-[10.5px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[16px] sm:text-[17.5px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums truncate">
                  {card.value}
                </h3>
                {card.sub && (
                  <p className={`text-[10px] font-bold mt-0.5 truncate tabular-nums ${card.subCls}`}>
                    {card.sub}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: 3 Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Wallet Balance Trend */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
                Wallet Balance Trend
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
              <AreaChart data={chartData} margin={{ top: 8, right: 10, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="walletBalGrad" x1="0" y1="0" x2="0" y2="1">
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
                  minTickGap={16}
                />
                <YAxis
                  tickFormatter={(v) => (v === 0 ? '0' : Number(v).toLocaleString('en-IN'))}
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip content={<CustomBalanceTooltip />} />
                <Area
                  type="monotone"
                  dataKey="balance"
                  name="Wallet Balance (₹)"
                  stroke="#7C3AED"
                  strokeWidth={2}
                  fill="url(#walletBalGrad)"
                  dot={{ r: 2, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 1.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="relative z-10 flex items-center justify-center pt-2 border-t border-slate-100 mt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED]" />
              <span>Wallet Balance (₹)</span>
            </span>
          </div>
        </div>

        {/* Middle: Wallet Transaction Flow */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-400/8 rounded-full blur-[55px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Wallet Transaction Flow
            </h3>
          </div>

          <div className="relative z-10 h-[215px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={flowData} margin={{ top: 22, right: 12, left: 6, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#334155', fontSize: 11, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => (v === 0 ? '0' : Number(v).toLocaleString('en-IN'))}
                  tick={{ fill: '#64748B', fontSize: 9.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                />
                <Tooltip content={<CustomFlowTooltip />} />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={68}>
                  {flowData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                  <LabelList
                    dataKey="amount"
                    position="top"
                    formatter={(v) => formatINR(v)}
                    style={{ fill: '#1E1B4B', fontSize: '10.5px', fontWeight: 800 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Payout Status Distribution */}
        <div className="lg:col-span-3 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-36 h-36 bg-violet-400/8 rounded-full blur-[50px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-950 tracking-tight">
              Payout Status Distribution
            </h3>
          </div>

          <div className="relative z-10 flex flex-col items-center justify-between gap-3 my-auto">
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

      {/* Row 4: Sub-Tabs + Table Container */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'transactions', label: 'Wallet Transactions' },
            { id: 'payouts', label: 'Payout Requests' },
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

          {/* Table Header Bar */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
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
                placeholder={
                  tableTab === 'transactions'
                    ? 'Search by Transaction ID, User ID, Name or Email'
                    : 'Search by Request ID, User ID or Name'
                }
                className="w-full h-[34px] pl-8.5 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Desktop Table */}
          <div className="relative z-10 hidden md:block overflow-x-auto">
            {tableTab === 'transactions' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                    <th className="py-3 pl-4 pr-1.5 whitespace-nowrap">#</th>
                    <th className="py-3 px-2 whitespace-nowrap">Transaction ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User ID</th>
                    <th className="py-3 px-2 whitespace-nowrap">User Name</th>
                    <th className="py-3 px-2 whitespace-nowrap">Transaction Type</th>
                    <th className="py-3 px-2 whitespace-nowrap">Wallet Type</th>
                    <th className="py-3 px-2 text-right whitespace-nowrap">Amount (₹)</th>
                    <th className="py-3 px-2 text-right whitespace-nowrap">Balance After (₹)</th>
                    <th className="py-3 px-2 whitespace-nowrap">Transaction Date</th>
                    <th className="py-3 pl-2 pr-4 text-center whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
                  {paginatedRows.length > 0 ? (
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
                          <td className="py-2.5 px-2 font-extrabold text-indigo-700 group-hover/row:text-indigo-800 whitespace-nowrap tabular-nums">
                            {row.transactionId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-700 whitespace-nowrap tabular-nums">
                            {row.userId}
                          </td>
                          <td className="py-2.5 px-2 font-bold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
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
                            <div className="text-[11px] font-semibold text-slate-700">
                              {dt.date}
                            </div>
                            {dt.time && (
                              <div className="text-[10px] text-slate-400 mt-0.5">{dt.time}</div>
                            )}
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
                        No wallet transactions match your selected filters.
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
                    <th className="py-3 px-2 whitespace-nowrap">Bank / Account</th>
                    <th className="py-3 px-2 text-right whitespace-nowrap">Requested (₹)</th>
                    <th className="py-3 px-2 text-right whitespace-nowrap">Net Payable (₹)</th>
                    <th className="py-3 px-2 text-center whitespace-nowrap">Status</th>
                    <th className="py-3 px-2 whitespace-nowrap">Requested On</th>
                    <th className="py-3 pl-2 pr-4 whitespace-nowrap">Processed On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
                  {paginatedRows.length > 0 ? (
                    paginatedRows.map((row, idx) => {
                      const statusCfg = STATUS_BADGE[row.status] || STATUS_BADGE.Approved;
                      const StatusIcon = statusCfg.Icon;
                      const reqDt = splitDateTime(row.requestedOn);
                      const procDt = splitDateTime(row.processedOn);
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
                          <td className="py-2.5 px-2 font-bold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                            {row.userName}
                          </td>
                          <td className="py-2.5 px-2 font-medium text-slate-700 whitespace-nowrap">
                            {row.account}
                          </td>
                          <td className="py-2.5 px-2 text-right font-extrabold text-slate-900 tabular-nums">
                            {formatAmountDecimal(row.requestedAmount)}
                          </td>
                          <td className="py-2.5 px-2 text-right font-extrabold text-emerald-700 tabular-nums">
                            {formatAmountDecimal(row.netPayable)}
                          </td>
                          <td className="py-2.5 px-2 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${statusCfg.cls}`}
                            >
                              <StatusIcon className="w-3 h-3 shrink-0" />
                              <span>{row.status}</span>
                            </span>
                          </td>
                          <td className="py-2.5 px-2 font-medium text-slate-600 whitespace-nowrap leading-tight">
                            <div className="text-[11px] font-semibold text-slate-700">
                              {reqDt.date}
                            </div>
                            {reqDt.time && (
                              <div className="text-[10px] text-slate-400 mt-0.5">{reqDt.time}</div>
                            )}
                          </td>
                          <td className="py-2.5 pl-2 pr-4 font-medium text-slate-600 whitespace-nowrap leading-tight">
                            <div className="text-[11px] font-semibold text-slate-700">
                              {procDt.date}
                            </div>
                            {procDt.time && (
                              <div className="text-[10px] text-slate-400 mt-0.5">{procDt.time}</div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold">
                        No payout requests match your selected filters.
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
              paginatedRows.map((row) => {
                const statusCfg = STATUS_BADGE[row.status] || STATUS_BADGE.Successful;
                const StatusIcon = statusCfg.Icon;
                if (tableTab === 'transactions') {
                  const isPositive = Number(row.amount) >= 0;
                  return (
                    <div
                      key={row.transactionId}
                      className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[13px] font-black text-slate-900 truncate">
                            {row.userName}
                          </p>
                          <p className="text-[11px] font-bold text-indigo-600">
                            {row.transactionId} • {row.userId}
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
                          {row.transactionType} ({row.walletType})
                        </span>
                        <span
                          className={`font-black tabular-nums ${
                            isPositive ? 'text-emerald-600' : 'text-rose-500'
                          }`}
                        >
                          {isPositive ? '+' : '-'}₹{formatAmountDecimal(row.amount)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10.5px] text-slate-400 font-medium pt-1 border-t border-slate-100">
                        <span>Bal: ₹{formatAmountDecimal(row.balanceAfter)}</span>
                        <span>{row.transactionDate}</span>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={row.requestId}
                    className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-black text-slate-900 truncate">
                          {row.userName}
                        </p>
                        <p className="text-[11px] font-bold text-indigo-600">
                          {row.requestId} • {row.userId}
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
                      <span className="font-semibold text-slate-600 truncate">{row.account}</span>
                      <span className="font-black text-emerald-700 tabular-nums shrink-0">
                        ₹{formatAmountDecimal(row.netPayable)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10.5px] text-slate-400 font-medium pt-1 border-t border-slate-100">
                      <span>Req: {row.requestedOn}</span>
                      <span>Proc: {row.processedOn}</span>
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
              Showing {startRow} – {endRow} of {activeRows.length}{' '}
              {tableTab === 'transactions' ? 'transactions' : 'requests'}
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
