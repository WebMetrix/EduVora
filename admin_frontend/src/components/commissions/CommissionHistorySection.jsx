import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCommissionHistory,
  fetchCommissionRules,
} from '../../redux/slices/commissionSlice';
import CommissionHistoryDetailsModal from './CommissionHistoryDetailsModal';
import CommissionAuditEventModal from './CommissionAuditEventModal';
import {
  Layers,
  FileSearch,
  FileText,
  Coins,
  Check,
  Clock,
  X,
  Search,
  RotateCcw,
  Download,
  ChevronDown,
  Repeat,
  Wrench,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';

const DEFAULT_DATE_RANGE = {
  preset: 'all',
  label: 'All Time',
  startDate: null,
  endDate: null,
};

const formatINR = (num) => `₹${Math.round(Number(num || 0)).toLocaleString('en-IN')}`;

const TYPE_STYLES = {
  Earning: {
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    Icon: Repeat,
  },
  Adjustment: {
    pill: 'bg-sky-50 text-sky-700 border-sky-200/70',
    Icon: Wrench,
  },
  Reversal: {
    pill: 'bg-rose-50 text-rose-600 border-rose-200/70',
    Icon: RotateCcw,
  },
};

const STATUS_STYLES = {
  Paid: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Icon: Check,
  },
  Pending: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Icon: Clock,
  },
  Reversed: {
    pill: 'bg-rose-50 text-rose-700 border-rose-200/70',
    Icon: X,
  },
  Failed: {
    pill: 'bg-rose-50 text-rose-700 border-rose-200/70',
    Icon: X,
  },
};

export default function CommissionHistorySection({ onToast }) {
  const dispatch = useDispatch();
  const { items: historyItems, auditLogs, stats, pagination } = useSelector((state) => state.commission.history);
  const packages = useSelector((state) => state.commission.packages);

  const [subTab, setSubTab] = useState('history'); // 'history' | 'audit'
  const [draftFilters, setDraftFilters] = useState({
    dateRange: DEFAULT_DATE_RANGE,
    packageId: 'all',
    type: 'all',
    level: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef(null);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Audit Trail filters
  const [auditQuery, setAuditQuery] = useState('');
  const [auditCategory, setAuditCategory] = useState('all');
  const [selectedAudit, setSelectedAudit] = useState(null);

  useEffect(() => {
    if (!packages || packages.length === 0) {
      dispatch(fetchCommissionRules());
    }
  }, [dispatch, packages]);

  useEffect(() => {
    dispatch(fetchCommissionHistory({ ...appliedFilters, page, limit: pageSize }));
  }, [dispatch, appliedFilters, page]);

  useEffect(() => {
    const close = (e) => {
      if (exportRef.current && !exportRef.current.contains(e.target)) {
        setExportOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const filteredHistory = historyItems || [];
  const totalPages = Math.max(1, Number(pagination?.totalPages || 1));
  const safePage = Math.min(page, totalPages);
  const pagedHistory = filteredHistory;

  const totalCountLabel = Number(pagination?.total || 0);
  const showingFrom = pagedHistory.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = (safePage - 1) * pageSize + pagedHistory.length;

  const filteredAudit = useMemo(() => {
    const q = auditQuery.trim().toLowerCase();
    return (auditLogs || []).filter((item) => {
      if (auditCategory !== 'all' && item.category !== auditCategory) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.targetId.toLowerCase().includes(q) ||
        item.actor.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, auditQuery, auditCategory]);

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleReset = () => {
    const reset = {
      dateRange: DEFAULT_DATE_RANGE,
      packageId: 'all',
      type: 'all',
      level: 'all',
      status: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setPage(1);
  };

  const handleExport = (format) => {
    setExportOpen(false);
    const header = [
      'Transaction ID',
      'Date & Time',
      'Member',
      'User ID',
      'Source Order',
      'Package',
      'Type',
      'Level',
      'Amount',
      'Status',
      'Remarks',
    ];
    const lines = [
      header.join(','),
      ...filteredHistory.map((r) =>
        [
          r.id,
          r.dateTime,
          r.memberName,
          r.userId,
          r.sourceOrder,
          r.pkg,
          r.type,
          r.level,
          r.amount,
          r.status,
          r.remarks,
        ]
          .map((v) => `"${v}"`)
          .join(',')
      ),
    ];
    const ext = format === 'excel' ? 'xls' : 'csv';
    const mime = format === 'excel' ? 'application/vnd.ms-excel' : 'text/csv;charset=utf-8;';
    const blob = new Blob([lines.join('\n')], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `commission-history.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('success', `Exported ${filteredHistory.length} history records as ${ext.toUpperCase()}.`);
  };

  const totalComm = Number(stats?.totalCommission || 0);
  const paidComm = Number(stats?.paidCommission || 0);
  const pendingComm = Number(stats?.pendingCommission || 0);
  const reversedComm = Number(stats?.reversedFailedCommission || 0);
  const pctOf = (part) => (totalComm > 0 ? `(${((part / totalComm) * 100).toFixed(1)}%)` : '(0.0%)');

  const kpiCards = [
    {
      id: 'total-comm',
      title: 'Total Commission',
      value: formatINR(totalComm),
      pct: null,
      icon: Coins,
      iconBg: 'bg-indigo-100/80',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'paid-comm',
      title: 'Paid',
      value: formatINR(paidComm),
      pct: pctOf(paidComm),
      icon: Check,
      iconBg: 'bg-emerald-100/80',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'pending-comm',
      title: 'Pending',
      value: formatINR(pendingComm),
      pct: pctOf(pendingComm),
      icon: Clock,
      iconBg: 'bg-amber-100/80',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'failed-reversed',
      title: 'Failed / Reversed',
      value: formatINR(reversedComm),
      pct: pctOf(reversedComm),
      icon: X,
      iconBg: 'bg-rose-100/80',
      iconColor: 'text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
  ];

  const packageOptions = useMemo(
    () => [
      { label: 'All Packages', value: 'all' },
      ...(packages || []).map((p) => ({ label: p.packageName, value: p.packageId })),
    ],
    [packages]
  );

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    return [1, 2, 3, 4, 5];
  }, [totalPages]);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Sub-Tabs: Commission History | Audit Trail */}
      <div className="overflow-x-auto no-scrollbar py-1.5 -my-1 px-0.5 -mx-0.5">
        <div className="inline-flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSubTab('history')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12px] sm:text-[12.5px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              subTab === 'history'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                : 'bg-white/90 border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5 hover:shadow-xs'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Commission History</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('audit')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-[12px] sm:text-[12.5px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              subTab === 'audit'
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                : 'bg-white/90 border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5 hover:shadow-xs'
            }`}
          >
            <FileSearch className="w-4 h-4 shrink-0" />
            <span>Audit Trail</span>
          </button>
        </div>
      </div>

      {subTab === 'history' ? (
        <>
          {/* Row 1: 4 Dashboard-Style KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
            {kpiCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-4 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3.5 h-full"
                >
                  <div
                    className={`absolute top-0 right-0 w-44 h-44 ${card.flareColor} rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
                  />

                  <div
                    className={`relative z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300`}
                  >
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300 group-hover:rotate-3" />
                  </div>

                  <div className="relative z-10 flex-1 min-w-0">
                    <span className="block text-[11.5px] sm:text-[12px] font-semibold text-slate-500 truncate">
                      {card.title}
                    </span>
                    <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
                      <h3 className="text-[20px] sm:text-[23px] font-black text-slate-900 tracking-tight leading-tight whitespace-nowrap group-hover:text-indigo-950 transition-colors">
                        {card.value}
                      </h3>
                      {card.pct && (
                        <span className="text-[12px] font-bold text-slate-600">{card.pct}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Row 2: Filters Bar */}
          <form
            onSubmit={handleSearch}
            className="relative z-20 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 2xl:flex 2xl:items-end gap-3 items-end">
              <div className="sm:col-span-2 lg:col-span-4 2xl:w-[215px] 2xl:shrink-0">
                <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
                  Date Range
                </label>
                <DateRangePicker
                  variant="modal"
                  value={draftFilters.dateRange}
                  onChange={(val) => setDraftFilters((prev) => ({ ...prev, dateRange: val }))}
                  placeholder="All Time"
                  className="w-full"
                />
              </div>

              <div className="lg:col-span-4 2xl:flex-1 2xl:min-w-[140px]">
                <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
                  Package
                </label>
                <CustomSelect
                  options={packageOptions}
                  value={draftFilters.packageId}
                  onChange={(val) => setDraftFilters((prev) => ({ ...prev, packageId: val }))}
                  buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
                  textClassName="text-[12px] font-bold text-slate-700"
                  iconClassName="w-3.5 h-3.5 text-slate-400"
                />
              </div>

              <div className="lg:col-span-4 2xl:flex-1 2xl:min-w-[135px]">
                <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
                  Commission Type
                </label>
                <CustomSelect
                  options={[
                    { label: 'All Types', value: 'all' },
                    { label: 'Earning', value: 'Earning' },
                    { label: 'Adjustment', value: 'Adjustment' },
                    { label: 'Reversal', value: 'Reversal' },
                  ]}
                  value={draftFilters.type}
                  onChange={(val) => setDraftFilters((prev) => ({ ...prev, type: val }))}
                  buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
                  textClassName="text-[12px] font-bold text-slate-700"
                  iconClassName="w-3.5 h-3.5 text-slate-400"
                />
              </div>

              <div className="lg:col-span-4 2xl:flex-1 2xl:min-w-[130px]">
                <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
                  Level
                </label>
                <CustomSelect
                  options={[
                    { label: 'All Levels', value: 'all' },
                    { label: 'Level 1 (L1)', value: 'L1' },
                    { label: 'Level 2 (L2)', value: 'L2' },
                  ]}
                  value={draftFilters.level}
                  onChange={(val) => setDraftFilters((prev) => ({ ...prev, level: val }))}
                  buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
                  textClassName="text-[12px] font-bold text-slate-700"
                  iconClassName="w-3.5 h-3.5 text-slate-400"
                />
              </div>

              <div className="lg:col-span-4 2xl:flex-1 2xl:min-w-[130px]">
                <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
                  Status
                </label>
                <CustomSelect
                  options={[
                    { label: 'All Statuses', value: 'all' },
                    { label: 'Paid', value: 'Paid' },
                    { label: 'Pending', value: 'Pending' },
                    { label: 'Reversed', value: 'Reversed' },
                    { label: 'Failed', value: 'Failed' },
                  ]}
                  value={draftFilters.status}
                  onChange={(val) => setDraftFilters((prev) => ({ ...prev, status: val }))}
                  buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
                  textClassName="text-[12px] font-bold text-slate-700"
                  iconClassName="w-3.5 h-3.5 text-slate-400"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4 2xl:w-[190px] 2xl:shrink-0 flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs shadow-indigo-600/20 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Search className="w-3.5 h-3.5 shrink-0" />
                  <span>Search</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-slate-700 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </form>

          {/* Row 3: Commission History Table Card */}
          <div className="relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300">
            {/* Table Card Header */}
            <div className="relative z-20 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4 stroke-[2.2]" />
                </div>
                <h3 className="text-[15px] sm:text-[17px] font-black text-slate-900 tracking-tight">
                  Commission History ({totalCountLabel})
                </h3>
              </div>

              <div className="relative" ref={exportRef}>
                <button
                  type="button"
                  onClick={() => setExportOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-slate-800 text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Export</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {exportOpen && (
                  <div className="absolute right-0 mt-1.5 w-40 bg-white rounded-xl border border-indigo-100 shadow-xl py-1 z-30">
                    <button
                      type="button"
                      onClick={() => handleExport('csv')}
                      className="w-full px-3.5 py-2 text-left text-[12px] font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                    >
                      Export CSV (.csv)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport('excel')}
                      className="w-full px-3.5 py-2 text-left text-[12px] font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                    >
                      Export Excel (.xls)
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-indigo-100/70 bg-slate-50/75 text-[11px] font-bold text-slate-700">
                    <th className="py-2.5 pl-4 pr-2">#</th>
                    <th className="py-2.5 px-2">Transaction ID</th>
                    <th className="py-2.5 px-2">Date & Time</th>
                    <th className="py-2.5 px-2">Member (User ID)</th>
                    <th className="py-2.5 px-2">Source Order</th>
                    <th className="py-2.5 px-2">Package</th>
                    <th className="py-2.5 px-2 text-center">Type</th>
                    <th className="py-2.5 px-2 text-center">Level</th>
                    <th className="py-2.5 px-2 text-right">Amount (₹)</th>
                    <th className="py-2.5 px-2 text-center">Status</th>
                    <th className="py-2.5 pl-2 pr-4">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[12px]">
                  {pagedHistory.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-12 text-center text-slate-400 font-semibold">
                        No commission history records match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    pagedHistory.map((row, idx) => {
                      const tp = TYPE_STYLES[row.type] || TYPE_STYLES.Earning;
                      const TypeIcon = tp.Icon;
                      const st = STATUS_STYLES[row.status] || STATUS_STYLES.Paid;
                      const StatusIcon = st.Icon;
                      const rowNum = (safePage - 1) * pageSize + idx + 1;

                      return (
                        <tr key={`${row.id}-${rowNum}`} className="hover:bg-indigo-50/35 transition-colors">
                          <td className="py-2.5 pl-4 pr-2 font-semibold text-slate-600 tabular-nums">
                            {rowNum}
                          </td>
                          <td className="py-2.5 px-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSelectedRecord(row)}
                              className="font-bold text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800 cursor-pointer"
                            >
                              {row.id}
                            </button>
                          </td>
                          <td className="py-2.5 px-2 text-slate-600 whitespace-nowrap">
                            {row.dateTime}
                          </td>
                          <td className="py-2.5 px-2 leading-tight">
                            <div className="font-bold text-slate-800 whitespace-nowrap">
                              {row.memberName}
                            </div>
                            <div className="text-[11px] font-medium text-slate-500">
                              ({row.userId})
                            </div>
                          </td>
                          <td className="py-2.5 px-2 font-medium text-slate-700 whitespace-nowrap">
                            {row.sourceOrder}
                          </td>
                          <td className="py-2.5 px-2 text-slate-700 font-medium whitespace-nowrap">
                            {row.pkg}
                          </td>
                          <td className="py-2.5 px-2 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${tp.pill}`}
                            >
                              <TypeIcon className="w-3 h-3 shrink-0" />
                              <span>{row.type}</span>
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                                row.level === 'L1'
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : 'bg-sky-50 text-sky-700'
                              }`}
                            >
                              {row.level}
                            </span>
                          </td>
                          <td
                            className={`py-2.5 px-2 text-right font-black tabular-nums whitespace-nowrap ${
                              row.negative ? 'text-rose-600' : 'text-slate-900'
                            }`}
                          >
                            {row.amount}
                          </td>
                          <td className="py-2.5 px-2 text-center whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${st.pill}`}
                            >
                              <StatusIcon className="w-3 h-3 shrink-0" />
                              <span>{row.status}</span>
                            </span>
                          </td>
                          <td className="py-2.5 pl-2 pr-4 text-slate-600 leading-snug max-w-[205px]">
                            {row.remarks}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards (< md) */}
            <div className="md:hidden p-3.5 space-y-3">
              {pagedHistory.length === 0 ? (
                <div className="py-8 text-center text-[12.5px] text-slate-400 font-semibold">
                  No commission history records match the selected filters.
                </div>
              ) : (
                pagedHistory.map((row, idx) => {
                  const tp = TYPE_STYLES[row.type] || TYPE_STYLES.Earning;
                  const TypeIcon = tp.Icon;
                  const st = STATUS_STYLES[row.status] || STATUS_STYLES.Paid;
                  const StatusIcon = st.Icon;
                  const rowNum = (safePage - 1) * pageSize + idx + 1;

                  return (
                    <div
                      key={`${row.id}-${rowNum}`}
                      className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 flex flex-col gap-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10.5px] font-bold text-slate-400 mr-1.5">
                            #{rowNum}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedRecord(row)}
                            className="text-[12px] font-bold text-indigo-600 underline decoration-indigo-300 underline-offset-2"
                          >
                            {row.id}
                          </button>
                          <p className="text-[13px] font-black text-slate-900 mt-0.5">
                            {row.memberName}{' '}
                            <span className="text-[11px] font-semibold text-slate-500">
                              ({row.userId})
                            </span>
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 ${st.pill}`}
                        >
                          <StatusIcon className="w-3 h-3" /> {row.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[12px]">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${tp.pill}`}
                          >
                            <TypeIcon className="w-3 h-3" /> {row.type}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-indigo-50 text-indigo-700">
                            {row.level}
                          </span>
                          <span className="text-slate-600 font-medium">{row.pkg}</span>
                        </div>
                        <span
                          className={`font-black text-[13.5px] tabular-nums shrink-0 ${
                            row.negative ? 'text-rose-600' : 'text-slate-900'
                          }`}
                        >
                          {row.amount}
                        </span>
                      </div>

                      <p className="text-[11.5px] text-slate-600 leading-snug">{row.remarks}</p>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1.5 border-t border-slate-200/70">
                        <span>{row.sourceOrder}</span>
                        <span>{row.dateTime}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Pagination Footer */}
            <div className="px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-[11.5px] text-slate-500 font-medium">
                Showing {showingFrom} – {showingTo} of {totalCountLabel} records
              </span>

              <div className="flex items-center gap-1 justify-end flex-wrap">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage(1)}
                  className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                {pageNumbers.map((p) => (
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
                ))}

                {totalPages > 5 && (
                  <>
                    <span className="px-1 text-slate-400 text-[12px] font-bold">…</span>
                    <button
                      type="button"
                      onClick={() => setPage(totalPages)}
                      className={`min-w-7 h-7 px-1.5 rounded-lg text-[11.5px] font-bold cursor-pointer ${
                        safePage === totalPages
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {totalPages}
                    </button>
                  </>
                )}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage(totalPages)}
                  className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Audit Trail Sub-Tab */
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-indigo-100/60 shadow-[0_8px_30px_-6px_rgba(79,70,229,0.08)] overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4 stroke-[2.2]" />
              </div>
              <div>
                <h3 className="text-[15px] sm:text-[17px] font-black text-slate-900">
                  Audit Trail ({filteredAudit.length})
                </h3>
                <p className="text-[11.5px] text-slate-500 font-medium">
                  Immutable log of commission approvals, reversals, and rule edits
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="w-full sm:w-44">
                <CustomSelect
                  options={[
                    { label: 'All Categories', value: 'all' },
                    { label: 'Adjustment', value: 'Adjustment' },
                    { label: 'Payout', value: 'Payout' },
                    { label: 'Verification', value: 'Verification' },
                    { label: 'Rule Update', value: 'Rule Update' },
                  ]}
                  value={auditCategory}
                  onChange={setAuditCategory}
                  buttonClassName="w-full h-9.5 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
                  textClassName="text-[12px] font-bold text-slate-700"
                  iconClassName="w-3.5 h-3.5 text-slate-400"
                />
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={auditQuery}
                  onChange={(e) => setAuditQuery(e.target.value)}
                  placeholder="Search Audit ID, actor, target..."
                  className="w-full h-9.5 pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] focus:outline-none focus:border-indigo-400"
                />
              </div>
            </div>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-indigo-100/60 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
                  <th className="py-2.5 px-4">Audit ID</th>
                  <th className="py-2.5 px-4">Timestamp</th>
                  <th className="py-2.5 px-4">Actor</th>
                  <th className="py-2.5 px-4">Category</th>
                  <th className="py-2.5 px-4">Target Ref</th>
                  <th className="py-2.5 px-4">Action Summary</th>
                  <th className="py-2.5 px-4">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12.5px]">
                {filteredAudit.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 font-semibold">
                      No audit trail records found.
                    </td>
                  </tr>
                ) : (
                  filteredAudit.map((log) => (
                  <tr key={log.id} className="hover:bg-indigo-50/35 transition-colors">
                    <td className="py-2.5 px-4">
                      <button
                        type="button"
                        onClick={() => setSelectedAudit(log)}
                        className="font-bold text-indigo-600 underline decoration-indigo-300 underline-offset-2 cursor-pointer"
                      >
                        {log.id}
                      </button>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">{log.timestamp}</td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span className="font-bold text-slate-800">{log.actor}</span>{' '}
                      <span className="text-[11px] text-slate-500">({log.role})</span>
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                        {log.category}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700 whitespace-nowrap">
                      {log.targetId}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">{log.summary}</td>
                    <td className="py-2.5 px-4 font-mono text-[11.5px] text-slate-500 whitespace-nowrap">
                      {log.ip}
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-slate-100">
            {filteredAudit.map((log) => (
              <div key={log.id} className="p-3.5 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAudit(log)}
                    className="text-[12px] font-bold text-indigo-600 underline"
                  >
                    {log.id}
                  </button>
                  <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                    {log.category}
                  </span>
                </div>
                <p className="text-[12.5px] font-semibold text-slate-800">{log.summary}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{log.actor} · {log.targetId}</span>
                  <span>{log.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Commission History Entry Modal */}
      <CommissionHistoryDetailsModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />

      {/* Audit Detail Modal */}
      <CommissionAuditEventModal
        audit={selectedAudit}
        onClose={() => setSelectedAudit(null)}
      />
    </div>
  );
}
