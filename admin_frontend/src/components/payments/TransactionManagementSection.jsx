import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchPaymentTransactions,
  updatePaymentStatus,
} from '../../redux/slices/paymentSlice';
import {
  Coins, CheckCircle2, Clock, XCircle, RotateCcw,
  Search, ArrowLeftRight, Download, Layers, Eye,
  Crown, Diamond, Star, Sparkles, Smartphone, CreditCard, Landmark, Wallet,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: 'all' },
  { label: 'Successful', value: 'Successful' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Failed', value: 'Failed' },
  { label: 'Refunded', value: 'Refunded' },
];

const PACKAGE_VISUALS = [
  { icon: Crown, bg: 'bg-rose-50 text-rose-600 border-rose-200/80' },
  { icon: Diamond, bg: 'bg-amber-50 text-amber-600 border-amber-200/80' },
  { icon: Star, bg: 'bg-sky-50 text-sky-600 border-sky-200/80' },
  { icon: Sparkles, bg: 'bg-indigo-50 text-indigo-600 border-indigo-200/80' },
];

const getPackageStyle = (pkg = '') => {
  const lower = String(pkg).toLowerCase();
  if (lower.includes('diamond')) return PACKAGE_VISUALS[0];
  if (lower.includes('gold')) return PACKAGE_VISUALS[1];
  if (lower.includes('silver')) return PACKAGE_VISUALS[2];
  return PACKAGE_VISUALS[3];
};

const PAYMENT_STYLES = {
  UPI: { icon: Smartphone, color: 'text-emerald-600 bg-emerald-50 border-emerald-200/70' },
  'Credit Card': { icon: CreditCard, color: 'text-indigo-600 bg-indigo-50 border-indigo-200/70' },
  'Debit Card': { icon: CreditCard, color: 'text-sky-600 bg-sky-50 border-sky-200/70' },
  'Net Banking': { icon: Landmark, color: 'text-violet-600 bg-violet-50 border-violet-200/70' },
  Wallet: { icon: Wallet, color: 'text-purple-600 bg-purple-50 border-purple-200/70' },
  'Not Selected': { icon: Clock, color: 'text-slate-500 bg-slate-100 border-slate-200/70' },
};

const STATUS_BADGES = {
  Successful: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', dot: 'bg-emerald-500' },
  Pending: { pill: 'bg-amber-50 text-amber-700 border-amber-200/70', dot: 'bg-amber-500' },
  Failed: { pill: 'bg-rose-50 text-rose-700 border-rose-200/70', dot: 'bg-rose-500' },
  Refunded: { pill: 'bg-sky-50 text-sky-700 border-sky-200/70', dot: 'bg-sky-500' },
};

const DEFAULT_DATE_RANGE = {
  preset: 'all',
  label: 'All Time',
  startDate: null,
  endDate: null,
};

const normalizedStatus = (paymentStatus) =>
  paymentStatus === 'Paid' ? 'Successful' : paymentStatus || 'Pending';

export default function TransactionManagementSection({
  onSelectTransaction,
  onToast,
  activeTab = 'transactions',
  sectionLabel = 'Transactions',
}) {
  const dispatch = useDispatch();
  const {
    packages,
    methods,
    transactions: { stats, items: rows, pagination, loading, updating },
  } = useSelector((state) => state.payment);

  const [draftFilters, setDraftFilters] = useState({
    search: '',
    dateRange: DEFAULT_DATE_RANGE,
    packageId: 'all',
    paymentMethod: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const packageOptions = useMemo(
    () => [
      { label: 'All Packages', value: 'all' },
      ...(packages || []).map((p) => ({
        label: p.packageName,
        value: String(p.packageId),
      })),
    ],
    [packages]
  );

  const methodOptions = useMemo(
    () => [
      { label: 'All Methods', value: 'all' },
      ...(methods || []).map((m) => ({
        label: m,
        value: m,
      })),
    ],
    [methods]
  );

  // Clear row selection when switching sub-tabs
  useEffect(() => {
    setSelectedIds([]);
    setPage(1);
  }, [activeTab]);

  useEffect(() => {
    dispatch(
      fetchPaymentTransactions({
        ...appliedFilters,
        tabMode: activeTab,
        page,
        limit: pageSize,
      })
    );
  }, [dispatch, appliedFilters, activeTab, page, pageSize]);

  const allCurrentSelected =
    rows.length > 0 && rows.every((r) => selectedIds.includes(r.paymentId));

  const handleToggleAll = () => {
    const ids = rows.map((r) => r.paymentId);
    if (allCurrentSelected) {
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const handleToggleRow = (paymentId) => {
    setSelectedIds((prev) =>
      prev.includes(paymentId) ? prev.filter((id) => id !== paymentId) : [...prev, paymentId]
    );
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleReset = () => {
    const reset = {
      search: '',
      dateRange: DEFAULT_DATE_RANGE,
      packageId: 'all',
      paymentMethod: 'all',
      status: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setPage(1);
  };

  const exportCsv = (list, filename = 'transactions_export.csv') => {
    try {
      const headers = [
        'Transaction ID', 'Order ID', 'User ID', 'User Name',
        'Package', 'Amount (INR)', 'Payment Method', 'Status', 'Transaction Date',
      ];
      const csv = [
        headers.join(','),
        ...list.map((r) =>
          [
            `"${r.txnId || 'Not generated yet'}"`,
            `"${r.orderId}"`,
            `"${r.userId}"`,
            `"${r.name}"`,
            `"${r.package}"`,
            `"${r.amount}"`,
            `"${r.paymentMethod}"`,
            `"${normalizedStatus(r.paymentStatus)}"`,
            `"${r.orderDate}"`,
          ].join(',')
        ),
      ].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      return true;
    } catch {
      onToast?.('error', 'Failed to export transactions CSV.');
      return false;
    }
  };

  const runStatusMutation = async (action, targetIds) => {
    const res = await dispatch(
      updatePaymentStatus({
        paymentIds: targetIds,
        action,
      })
    );
    if (updatePaymentStatus.fulfilled.match(res) && res.payload?.success) {
      onToast?.('success', res.payload.message || 'Transaction status updated.');
      setSelectedIds([]);
      dispatch(
        fetchPaymentTransactions({
          ...appliedFilters,
          tabMode: activeTab,
          page,
          limit: pageSize,
        })
      );
    } else {
      onToast?.('error', res.payload || 'Unable to update selected transaction(s).');
    }
  };

  const handleReconcile = () => {
    if (selectedIds.length === 0) {
      onToast?.('info', 'Select at least one transaction to reconcile with payment gateways.');
      return;
    }
    runStatusMutation('reconcile', selectedIds);
  };

  const handleBulkAction = (action) => {
    if (selectedIds.length === 0) {
      onToast?.('info', 'Select at least one transaction to apply a bulk action.');
      return;
    }
    if (action === 'mark_successful' || action === 'reconcile_selected') {
      runStatusMutation(action === 'reconcile_selected' ? 'reconcile' : 'mark_successful', selectedIds);
    } else if (action === 'mark_failed') {
      runStatusMutation('mark_failed', selectedIds);
    } else if (action === 'export_selected') {
      const subset = rows.filter((r) => selectedIds.includes(r.paymentId));
      if (exportCsv(subset, 'selected_transactions.csv')) {
        onToast?.('success', `Exported ${subset.length} selected transaction(s).`);
      }
    }
  };

  const kpiCards = [
    {
      id: 'total',
      title: 'Total Transactions',
      value: Number(stats.totalTransactions || 0).toLocaleString('en-IN'),
      icon: Coins,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'successful',
      title: 'Successful',
      value: Number(stats.successfulCount || 0).toLocaleString('en-IN'),
      pct: `(${stats.successfulPct || '0.0%'})`,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'pending',
      title: 'Pending',
      value: Number(stats.pendingCount || 0).toLocaleString('en-IN'),
      pct: `(${stats.pendingPct || '0.0%'})`,
      icon: Clock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'failed',
      title: 'Failed',
      value: Number(stats.failedCount || 0).toLocaleString('en-IN'),
      pct: `(${stats.failedPct || '0.0%'})`,
      icon: XCircle,
      iconBg: 'bg-rose-50',
      iconColor: 'text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
    {
      id: 'refunded',
      title: 'Refunded',
      value: Number(stats.refundedCount || 0).toLocaleString('en-IN'),
      pct: `(${stats.refundedPct || '0.0%'})`,
      icon: RotateCcw,
      iconBg: 'bg-sky-50',
      iconColor: 'text-sky-600',
      flareColor: 'bg-sky-400/12',
    },
  ];

  const splitDateTime = (val = '') => {
    const parts = val.split(',');
    if (parts.length >= 2) {
      return { date: `${parts[0].trim()},`, time: parts.slice(1).join(',').trim() };
    }
    return { date: val, time: '' };
  };

  const renderPackage = (pkg) => {
    const cfg = getPackageStyle(pkg);
    const Icon = cfg.icon;
    return (
      <div className="flex items-center gap-1.5 min-w-0">
        <span
          className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 shadow-2xs ${cfg.bg}`}
        >
          <Icon className="w-3.5 h-3.5" />
        </span>
        <span className="font-semibold text-slate-800 leading-tight">{pkg}</span>
      </div>
    );
  };

  const renderMethod = (method) => {
    const cfg = PAYMENT_STYLES[method] || PAYMENT_STYLES['Not Selected'];
    const Icon = cfg.icon;
    return (
      <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span
          className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${cfg.color}`}
        >
          <Icon className="w-3.5 h-3.5" />
        </span>
        <span className="font-semibold text-slate-700">{method}</span>
      </div>
    );
  };

  const renderStatus = (paymentStatus) => {
    const label = normalizedStatus(paymentStatus);
    const cfg = STATUS_BADGES[label] || STATUS_BADGES.Pending;
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap shadow-2xs transition-transform duration-300 group-hover/row:scale-105 ${cfg.pill}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
        <span>{label}</span>
      </span>
    );
  };

  const totalCount = Number(pagination.total || 0);
  const totalPages = Math.max(1, Number(pagination.totalPages || 1));
  const safePage = Math.min(page, totalPages);
  const showingFrom = rows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = (safePage - 1) * pageSize + rows.length;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Row 1: 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-3.5 items-stretch">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3 sm:gap-4 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-48 h-48 ${card.flareColor} rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />
              <div
                className={`relative z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300`}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300 group-hover:rotate-3" />
              </div>
              <div className="relative z-10 flex-1 min-w-0">
                <span className="block text-[11.5px] sm:text-[12px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                  {card.title}
                </span>
                <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
                  <h3 className="text-[20px] sm:text-[23px] font-black text-slate-900 tracking-tight leading-tight group-hover:text-indigo-950 transition-colors">
                    {card.value}
                  </h3>
                  {card.pct && (
                    <span className="text-[11.5px] font-bold text-slate-500">{card.pct}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Filter Card */}
      <form
        onSubmit={handleSearch}
        className="relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 2xl:flex 2xl:items-end gap-3 items-end">
          {/* Search */}
          <div className="sm:col-span-2 lg:col-span-4 2xl:flex-[1.35] 2xl:min-w-[210px]">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">
              Search
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.search}
                onChange={(e) =>
                  setDraftFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                placeholder="Transaction ID, Order ID, User ID or Name..."
                className="w-full h-10 bg-slate-50/75 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-[#4f3bf3] focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-8.5 pr-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all shadow-2xs"
              />
            </div>
          </div>

          {/* Date Range */}
          <div className="sm:col-span-2 lg:col-span-4 2xl:w-[215px] 2xl:shrink-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Date Range
            </label>
            <DateRangePicker
              variant="modal"
              value={draftFilters.dateRange}
              onChange={(val) =>
                setDraftFilters((prev) => ({ ...prev, dateRange: val }))
              }
              placeholder="All Time"
              className="w-full"
            />
          </div>

          {/* Package */}
          <div className="lg:col-span-4 2xl:flex-1 2xl:min-w-[135px]">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Package
            </label>
            <CustomSelect
              options={packageOptions}
              value={String(draftFilters.packageId || 'all')}
              onChange={(val) =>
                setDraftFilters((prev) => ({ ...prev, packageId: val }))
              }
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          {/* Payment Method */}
          <div className="lg:col-span-4 2xl:flex-1 2xl:min-w-[135px]">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Payment Method
            </label>
            <CustomSelect
              options={methodOptions}
              value={draftFilters.paymentMethod}
              onChange={(val) =>
                setDraftFilters((prev) => ({ ...prev, paymentMethod: val }))
              }
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          {/* Status */}
          <div className="lg:col-span-4 2xl:flex-1 2xl:min-w-[125px]">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Status
            </label>
            <CustomSelect
              options={STATUS_OPTIONS}
              value={draftFilters.status}
              onChange={(val) =>
                setDraftFilters((prev) => ({ ...prev, status: val }))
              }
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          {/* Search & Reset Buttons */}
          <div className="sm:col-span-2 lg:col-span-4 2xl:w-[185px] 2xl:shrink-0 flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white text-[12px] font-bold shadow-sm shadow-indigo-600/20 hover:shadow-md hover:shadow-indigo-600/30 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-600 active:scale-98 text-slate-700 text-[12px] font-bold shadow-2xs transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </form>

      {/* Row 3: Transactions Data Table Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.10)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-400/8 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Header */}
        <div className="relative z-20 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
              <ArrowLeftRight className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h3 className="text-[14.5px] sm:text-[16px] font-black text-slate-900 tracking-tight">
              {sectionLabel} ({totalCount.toLocaleString('en-IN')})
            </h3>
            {selectedIds.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10.5px] font-bold">
                {selectedIds.length} selected
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                exportCsv(rows, `${activeTab}_export.csv`);
                onToast?.('success', `Exported ${rows.length} transaction(s) to CSV.`);
              }}
              className="flex-1 sm:flex-none h-9 px-3.5 rounded-xl border border-slate-200/90 bg-white hover:bg-indigo-50/70 hover:border-indigo-300 hover:text-indigo-700 text-slate-700 text-[12px] font-bold shadow-2xs transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>

            <button
              type="button"
              disabled={updating}
              onClick={handleReconcile}
              className="flex-1 sm:flex-none h-9 px-3.5 rounded-xl border border-slate-200/90 bg-white hover:bg-indigo-50/70 hover:border-indigo-300 hover:text-indigo-700 text-slate-700 text-[12px] font-bold shadow-2xs transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Reconcile</span>
            </button>

            <CustomSelect
              options={[
                { label: 'Bulk Actions', value: '' },
                { label: 'Mark Successful', value: 'mark_successful' },
                { label: 'Reconcile Selected', value: 'reconcile_selected' },
                { label: 'Mark Failed', value: 'mark_failed' },
                { label: 'Export Selected', value: 'export_selected' },
              ]}
              value=""
              placeholder="Bulk Actions"
              leftIcon={<Layers className="w-3.5 h-3.5 text-slate-500" />}
              align="right"
              onChange={(val) => {
                if (val) handleBulkAction(val);
              }}
              buttonClassName="h-9 px-3 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-indigo-300 text-slate-700 shadow-2xs transition-all flex items-center justify-between gap-2 min-w-[134px]"
              textClassName="text-[12px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-[11px] xl:text-[11.5px]">
            <thead>
              <tr className="border-b border-slate-200/70 text-slate-700 font-extrabold bg-slate-50/60">
                <th className="py-3 pl-4 pr-2 w-9 text-center">
                  <input
                    type="checkbox"
                    checked={allCurrentSelected}
                    onChange={handleToggleAll}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                    aria-label="Select all transactions on page"
                  />
                </th>
                <th className="py-3 px-2 font-bold">Transaction ID</th>
                <th className="py-3 px-2 font-bold">Order ID</th>
                <th className="py-3 px-2 font-bold">User</th>
                <th className="py-3 px-2 font-bold">Package</th>
                <th className="py-3 px-2 font-bold whitespace-nowrap">Amount (₹)</th>
                <th className="py-3 px-2 font-bold">Payment Method</th>
                <th className="py-3 px-2 font-bold text-center">Status</th>
                <th className="py-3 px-2 font-bold">Transaction Date</th>
                <th className="py-3 pl-2 pr-4 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400 font-semibold">
                    Loading payment transactions...
                  </td>
                </tr>
              ) : rows.length > 0 ? (
                rows.map((row) => {
                  const isSelected = selectedIds.includes(row.paymentId);
                  const dt = splitDateTime(row.orderDate);
                  return (
                    <tr
                      key={row.paymentId}
                      className={`group/row border-b border-indigo-100/35 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 ${
                        isSelected ? 'bg-indigo-50/40' : ''
                      }`}
                    >
                      <td className="py-3 pl-4 pr-2 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleRow(row.paymentId)}
                          className="w-3.5 h-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                          aria-label={`Select transaction ${row.txnId || row.orderId}`}
                        />
                      </td>

                      <td className="py-3 px-2 leading-tight">
                        <button
                          type="button"
                          onClick={() => onSelectTransaction?.(row)}
                          className="font-bold text-indigo-600 hover:text-indigo-800 underline underline-offset-2 decoration-indigo-300 hover:decoration-indigo-600 transition-colors cursor-pointer text-left"
                        >
                          {row.txnId || <span className="italic text-slate-400 font-semibold whitespace-nowrap">Not generated yet</span>}
                        </button>
                      </td>

                      <td className="py-3 px-2 font-semibold text-slate-700 whitespace-nowrap">
                        {row.orderId}
                      </td>

                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={row.avatar}
                            alt={row.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                row.name || 'User'
                              )}&background=eef2ff&color=4f46e5`;
                            }}
                            className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200/90 shadow-2xs transition-transform duration-300 group-hover/row:scale-110"
                          />
                          <div className="min-w-0 leading-tight">
                            <span className="block font-bold text-slate-900 group-hover/row:text-indigo-950 truncate">
                              {row.name}
                            </span>
                            <span className="block text-[10px] font-semibold text-slate-400">
                              {row.userId}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-2">{renderPackage(row.package)}</td>

                      <td className="py-3 px-2 font-black text-slate-900 whitespace-nowrap tabular-nums">
                        ₹{row.amount}
                      </td>

                      <td className="py-3 px-2">{renderMethod(row.paymentMethod)}</td>

                      <td className="py-3 px-2 text-center">{renderStatus(row.paymentStatus)}</td>

                      <td className="py-3 px-2 text-slate-600 font-medium leading-tight">
                        <span className="block font-semibold text-slate-700 whitespace-nowrap">{dt.date}</span>
                        <span className="block text-[10px] text-slate-400 whitespace-nowrap">{dt.time}</span>
                      </td>

                      <td className="py-3 pl-2 pr-4 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectTransaction?.(row)}
                          className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                          title="View Transaction Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400 font-semibold">
                    No transactions match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards (< md) */}
        <div className="relative z-10 md:hidden p-3.5 space-y-3">
          {rows.length > 0 && (
            <div className="flex items-center justify-between px-1 pb-1">
              <label className="inline-flex items-center gap-2 text-[11.5px] font-bold text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={allCurrentSelected}
                  onChange={handleToggleAll}
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                />
                <span>Select all on page ({rows.length})</span>
              </label>
            </div>
          )}

          {loading ? (
            <div className="py-10 text-center text-slate-400 font-semibold text-[12.5px]">
              Loading payment transactions...
            </div>
          ) : rows.length > 0 ? (
            rows.map((row) => {
              const isSelected = selectedIds.includes(row.paymentId);
              return (
                <div
                  key={row.paymentId}
                  className={`p-3.5 rounded-2xl border bg-white shadow-2xs space-y-2.5 transition-all ${
                    isSelected
                      ? 'border-indigo-400 ring-2 ring-indigo-500/15'
                      : 'border-slate-200/80 hover:border-indigo-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleRow(row.paymentId)}
                        className="mt-1 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600 shrink-0"
                      />
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onSelectTransaction?.(row)}
                          className="text-[12px] font-extrabold text-indigo-600 underline underline-offset-2 text-left truncate block"
                        >
                          {row.txnId || <span className="italic text-slate-400 font-semibold whitespace-nowrap">Not generated yet</span>}
                        </button>
                        <span className="text-[10.5px] font-semibold text-slate-400">
                          {row.orderId}
                        </span>
                      </div>
                    </div>
                    {renderStatus(row.paymentStatus)}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={row.avatar}
                        alt={row.name}
                        className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200"
                      />
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-bold text-slate-900 truncate">{row.name}</p>
                        <p className="text-[11px] font-semibold text-slate-400">{row.userId}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-[10px] font-semibold text-slate-400">Amount</span>
                      <span className="text-[14px] font-black text-slate-900">₹{row.amount}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-[11.5px]">
                    <div>
                      <span className="text-[10px] font-semibold text-slate-400 block mb-1">Package</span>
                      {renderPackage(row.package)}
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-slate-400 block mb-1">Payment Method</span>
                      {renderMethod(row.paymentMethod)}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-400">{row.orderDate}</span>
                    <button
                      type="button"
                      onClick={() => onSelectTransaction?.(row)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/70 text-indigo-700 text-[11.5px] font-bold cursor-pointer transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Details</span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-10 text-center text-slate-400 font-semibold text-[12.5px]">
              No transactions match the selected filters.
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="relative z-10 px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-[11.5px] text-slate-500 font-medium">
            Showing {showingFrom} to {showingTo} of {totalCount.toLocaleString('en-IN')} transactions
          </span>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[11.5px] text-slate-500 font-medium">Rows per page:</span>
              <CustomSelect
                options={[
                  { label: '5', value: '5' },
                  { label: '10', value: '10' },
                  { label: '25', value: '25' },
                ]}
                value={String(pageSize)}
                onChange={(val) => {
                  setPageSize(Number(val));
                  setPage(1);
                }}
                align="right"
                buttonClassName="h-7.5 px-2.5 rounded-lg border border-slate-200 bg-white hover:border-indigo-300 flex items-center justify-between gap-1.5 min-w-[54px]"
                textClassName="text-[11.5px] font-bold text-slate-700"
                iconClassName="w-3 h-3 text-slate-400"
              />
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage(1)}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer disabled:cursor-not-allowed"
                aria-label="First page"
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer disabled:cursor-not-allowed"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const p = idx + 1;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`w-7 h-7 rounded-lg text-[11.5px] font-bold cursor-pointer ${
                      safePage === p
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer disabled:cursor-not-allowed"
                aria-label="Next page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage(totalPages)}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer disabled:cursor-not-allowed"
                aria-label="Last page"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
