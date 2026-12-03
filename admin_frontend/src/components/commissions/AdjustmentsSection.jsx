import React, { useState, useMemo } from 'react';
import {
  SlidersHorizontal, Check, Clock, XCircle, Search, RotateCcw, Layers, Plus, Download,
  Eye, ArrowUp, ArrowDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';
import { isDateWithinRange } from '../../utils/dateFilterUtils';
import AdjustmentDetailsModal from './AdjustmentDetailsModal';
import CreateAdjustmentModal from './CreateAdjustmentModal';

const INITIAL_ADJUSTMENTS = [
  { id: 'ADJ202610280134', memberName: 'Priya Sharma', userId: 'USR100234', relatedTxn: 'COM202610280546', type: 'Credit', level: 'L1', amountSigned: '+₹999.00', reason: 'Missed commission (eligibility confirmed)', requestedBy: 'Admin User', status: 'Approved', date: '28 Oct 2026' },
  { id: 'ADJ202610280133', memberName: 'Rahul Verma', userId: 'USR100233', relatedTxn: 'COM202610280545', type: 'Debit', level: 'L2', amountSigned: '-₹349.65', reason: 'Duplicate commission (system correction)', requestedBy: 'Admin User', status: 'Approved', date: '27 Oct 2026' },
  { id: 'ADJ202610280132', memberName: 'Neha Singh', userId: 'USR100232', relatedTxn: 'COM202610280544', type: 'Credit', level: 'L1', amountSigned: '+₹799.00', reason: 'Commission recalculation (after package change)', requestedBy: 'Admin User', status: 'Pending', date: '27 Oct 2026' },
  { id: 'ADJ202610280131', memberName: 'Vikram Das', userId: 'USR100231', relatedTxn: '-', type: 'Credit', level: 'L2', amountSigned: '+₹279.65', reason: 'Manual commission credit (special case)', requestedBy: 'Admin User', status: 'Approved', date: '26 Oct 2026' },
  { id: 'ADJ202610280130', memberName: 'Suman Roy', userId: 'USR100230', relatedTxn: 'COM202610280542', type: 'Reversal', level: 'L1', amountSigned: '-₹999.00', reason: 'Order cancelled & commission reversed', requestedBy: 'Admin User', status: 'Approved', date: '25 Oct 2026' },
  { id: 'ADJ202610280129', memberName: 'Anjali Mehta', userId: 'USR100229', relatedTxn: '-', type: 'Credit', level: 'L2', amountSigned: '+₹349.65', reason: 'Manual adjustment (as per approval)', requestedBy: 'Admin User', status: 'Rejected', date: '24 Oct 2026' },
  { id: 'ADJ202610280128', memberName: 'Rohit Kumar', userId: 'USR100228', relatedTxn: 'COM202610280540', type: 'Debit', level: 'L1', amountSigned: '-₹799.00', reason: 'Incorrect level credit (verification result)', requestedBy: 'Admin User', status: 'Approved', date: '23 Oct 2026' },
  { id: 'ADJ202610280127', memberName: 'Ishita Sen', userId: 'USR100227', relatedTxn: '-', type: 'Credit', level: 'L2', amountSigned: '+₹279.65', reason: 'Commission adjustment (as per support ticket)', requestedBy: 'Admin User', status: 'Pending', date: '22 Oct 2026' },
  { id: 'ADJ202610280126', memberName: 'Arjun Nair', userId: 'USR100226', relatedTxn: 'COM202610280538', type: 'Reversal', level: 'L1', amountSigned: '-₹699.00', reason: 'Fraudulent purchase (reversed)', requestedBy: 'Admin User', status: 'Approved', date: '21 Oct 2026' },
  { id: 'ADJ202610280125', memberName: 'Pooja Das', userId: 'USR100225', relatedTxn: '-', type: 'Credit', level: 'L2', amountSigned: '+₹399.00', reason: 'Commission restored (after dispute review)', requestedBy: 'Admin User', status: 'Approved', date: '20 Oct 2026' },
  { id: 'ADJ202610280124', memberName: 'Karan Mehta', userId: 'USR100224', relatedTxn: 'COM202610280536', type: 'Credit', level: 'L1', amountSigned: '+₹599.00', reason: 'Bonus commission adjustment (approved)', requestedBy: 'Admin User', status: 'Approved', date: '19 Oct 2026' },
];

const DEFAULT_DATE_RANGE = {
  preset: 'this_month',
  label: 'This Month',
  startDate: new Date(2026, 9, 1),
  endDate: new Date(2026, 9, 31),
};

const TYPE_STYLES = {
  Credit: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', Icon: ArrowUp },
  Debit: { pill: 'bg-rose-50 text-rose-600 border-rose-200/70', Icon: ArrowDown },
  Reversal: { pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/70', Icon: RotateCcw },
};

const STATUS_STYLES = {
  Approved: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', Icon: Check },
  Pending: { pill: 'bg-amber-50 text-amber-700 border-amber-200/70', Icon: Clock },
  Rejected: { pill: 'bg-rose-50 text-rose-700 border-rose-200/70', Icon: XCircle },
};

export default function AdjustmentsSection({ onToast }) {
  const [adjustments, setAdjustments] = useState(INITIAL_ADJUSTMENTS);
  const [draftFilters, setDraftFilters] = useState({
    dateRange: DEFAULT_DATE_RANGE,
    type: 'all',
    status: 'all',
    search: '',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [viewingAdjustment, setViewingAdjustment] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredRows = useMemo(() => {
    const q = appliedFilters.search.trim().toLowerCase();
    return adjustments.filter((row) => {
      if (appliedFilters.type !== 'all' && row.type !== appliedFilters.type) return false;
      if (appliedFilters.status !== 'all' && row.status !== appliedFilters.status) return false;
      if (q) {
        const match =
          row.id.toLowerCase().includes(q) ||
          row.memberName.toLowerCase().includes(q) ||
          row.userId.toLowerCase().includes(q) ||
          row.relatedTxn.toLowerCase().includes(q) ||
          row.reason.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (
        appliedFilters.dateRange?.preset !== 'this_month' &&
        !isDateWithinRange(row.date, appliedFilters.dateRange)
      ) {
        return false;
      }
      return true;
    });
  }, [adjustments, appliedFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleReset = () => {
    const reset = {
      dateRange: DEFAULT_DATE_RANGE,
      type: 'all',
      status: 'all',
      search: '',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setPage(1);
  };

  const handleStatusUpdate = (id, status, adminRemarks) => {
    setAdjustments((prev) =>
      prev.map((row) => (row.id === id ? { ...row, status, adminRemarks } : row))
    );
    onToast?.('success', `Adjustment ${id} marked as ${status}.`);
  };

  const handleCreateAdjustment = (payload) => {
    const nextRow = {
      id: `ADJ20261028${Math.floor(1000 + Math.random() * 8999)}`,
      ...payload,
      requestedBy: 'Admin User',
      status: 'Pending',
      date: '28 Oct 2026',
    };
    setAdjustments((prev) => [nextRow, ...prev]);
    setPage(1);
    onToast?.('success', `Adjustment ${nextRow.id} created and queued for review.`);
  };

  const handleExport = (fmt = 'CSV') => {
    const headers = ['#', 'Adjustment ID', 'Member', 'User ID', 'Related Transaction', 'Type', 'Level', 'Amount', 'Reason', 'Requested By', 'Status'];
    const rows = [
      headers.join(','),
      ...filteredRows.map((r, i) =>
        [
          i + 1,
          `"${r.id}"`,
          `"${r.memberName}"`,
          `"${r.userId}"`,
          `"${r.relatedTxn}"`,
          `"${r.type}"`,
          `"${r.level}"`,
          `"${r.amountSigned}"`,
          `"${r.reason}"`,
          `"${r.requestedBy}"`,
          `"${r.status}"`,
        ].join(',')
      ),
    ].join('\n');
    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `commission_adjustments_${fmt.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('success', `Exported ${filteredRows.length} adjustment record(s).`);
  };

  const kpiCards = [
    {
      id: 'total',
      title: 'Total Adjustments',
      value: '128',
      icon: SlidersHorizontal,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'approved',
      title: 'Approved',
      value: '96',
      pct: '(75.0%)',
      icon: Check,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'pending',
      title: 'Pending',
      value: '18',
      pct: '(14.1%)',
      icon: Clock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'rejected',
      title: 'Rejected',
      value: '14',
      pct: '(10.9%)',
      icon: XCircle,
      iconBg: 'bg-rose-50',
      iconColor: 'text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
  ];

  const totalCountLabel =
    filteredRows.length === adjustments.length && adjustments.length === INITIAL_ADJUSTMENTS.length
      ? '128'
      : String(filteredRows.length);
  const showingFrom = pagedRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = (safePage - 1) * pageSize + pagedRows.length;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Row 1: 4 Stat Cards matching Dashboard StatCard dimensions & effects */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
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
                <span className="block text-[11.5px] sm:text-[12.5px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                  {card.title}
                </span>
                <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
                  <h3 className="text-[20px] sm:text-[24px] font-black text-slate-900 tracking-tight leading-tight group-hover:text-indigo-950 transition-colors">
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

      {/* Row 2: Filters Bar */}
      <form
        onSubmit={handleSearch}
        className="relative rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 2xl:flex 2xl:items-end gap-3 items-end">
          {/* Date Range */}
          <div className="sm:col-span-2 lg:col-span-3 2xl:w-[235px] 2xl:shrink-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Date Range
            </label>
            <DateRangePicker
              variant="modal"
              value={draftFilters.dateRange}
              onChange={(val) =>
                setDraftFilters((prev) => ({ ...prev, dateRange: val }))
              }
              placeholder="01 Oct 2026 - 31 Oct 2026"
              initialMonth={new Date(2026, 9, 1)}
              className="w-full"
            />
          </div>

          {/* Adjustment Type */}
          <div className="lg:col-span-2 2xl:w-[155px] 2xl:shrink-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Adjustment Type
            </label>
            <CustomSelect
              options={[
                { label: 'All Types', value: 'all' },
                { label: 'Credit', value: 'Credit' },
                { label: 'Debit', value: 'Debit' },
                { label: 'Reversal', value: 'Reversal' },
              ]}
              value={draftFilters.type}
              onChange={(val) => setDraftFilters((prev) => ({ ...prev, type: val }))}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          {/* Status */}
          <div className="lg:col-span-2 2xl:w-[155px] 2xl:shrink-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Status
            </label>
            <CustomSelect
              options={[
                { label: 'All Statuses', value: 'all' },
                { label: 'Approved', value: 'Approved' },
                { label: 'Pending', value: 'Pending' },
                { label: 'Rejected', value: 'Rejected' },
              ]}
              value={draftFilters.status}
              onChange={(val) => setDraftFilters((prev) => ({ ...prev, status: val }))}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          {/* Member/User Search */}
          <div className="sm:col-span-2 lg:col-span-3 2xl:flex-1 2xl:min-w-[220px]">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Member/User
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.search}
                onChange={(e) =>
                  setDraftFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                placeholder="Search by User ID, Name or Sponsor ID..."
                className="w-full h-10 bg-slate-50/75 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-[#4f3bf3] focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-8.5 pr-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all shadow-2xs"
              />
            </div>
          </div>

          {/* Search & Reset */}
          <div className="sm:col-span-2 lg:col-span-2 2xl:w-[190px] 2xl:shrink-0 flex items-center gap-2">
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

      {/* Row 3: Adjustments Data Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.10)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-400/8 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Table Header Bar */}
        <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
              <Layers className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h3 className="text-[14.5px] sm:text-[16px] font-black text-slate-900 tracking-tight">
              Commission Adjustments ({totalCountLabel})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="flex-1 sm:flex-none h-9 px-3.5 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-700 text-[12px] font-bold shadow-2xs transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Adjustment</span>
            </button>

            <CustomSelect
              options={[
                { label: 'Export CSV', value: 'csv' },
                { label: 'Export Excel', value: 'excel' },
              ]}
              value=""
              placeholder="Export"
              leftIcon={<Download className="w-3.5 h-3.5 text-slate-500" />}
              align="right"
              onChange={(val) => {
                if (val) handleExport(val);
              }}
              buttonClassName="h-9 px-3.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-indigo-300 text-slate-700 shadow-2xs transition-all flex items-center justify-between gap-2 min-w-[105px]"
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
                <th className="py-3 pl-4 pr-1.5 w-8">#</th>
                <th className="py-3 px-1.5 font-bold whitespace-nowrap">Adjustment ID</th>
                <th className="py-3 px-1.5 font-bold whitespace-nowrap">Member (User ID)</th>
                <th className="py-3 px-1.5 font-bold whitespace-nowrap">Related Transaction</th>
                <th className="py-3 px-1.5 font-bold whitespace-nowrap">Adjustment Type</th>
                <th className="py-3 px-1.5 font-bold text-center">Level</th>
                <th className="py-3 px-1.5 font-bold whitespace-nowrap">Amount (₹)</th>
                <th className="py-3 px-1.5 font-bold">Reason</th>
                <th className="py-3 px-1.5 font-bold whitespace-nowrap">Requested By</th>
                <th className="py-3 px-1.5 font-bold text-center">Status</th>
                <th className="py-3 pl-1.5 pr-4 font-bold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35">
              {pagedRows.length > 0 ? (
                pagedRows.map((row, idx) => {
                  const tpCfg = TYPE_STYLES[row.type] || TYPE_STYLES.Credit;
                  const TypeIcon = tpCfg.Icon;
                  const stCfg = STATUS_STYLES[row.status] || STATUS_STYLES.Pending;
                  const StatusIcon = stCfg.Icon;
                  const isPositive = row.amountSigned.startsWith('+');

                  return (
                    <tr
                      key={row.id}
                      className="group/row border-b border-indigo-100/35 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-2.5 pl-4 pr-1.5 font-semibold text-slate-500">
                        {(safePage - 1) * pageSize + idx + 1}
                      </td>

                      <td className="py-2.5 px-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setViewingAdjustment(row)}
                          className="font-bold text-indigo-600 hover:text-indigo-800 underline underline-offset-2 decoration-indigo-300 hover:decoration-indigo-600 cursor-pointer"
                        >
                          {row.id}
                        </button>
                      </td>

                      <td className="py-2.5 px-1.5 font-semibold text-slate-800 whitespace-nowrap">
                        {row.memberName}{' '}
                        <span className="text-slate-400 font-medium">({row.userId})</span>
                      </td>

                      <td className="py-2.5 px-1.5 font-semibold text-slate-700 whitespace-nowrap">
                        {row.relatedTxn}
                      </td>

                      <td className="py-2.5 px-1.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${tpCfg.pill}`}
                        >
                          <TypeIcon className="w-3 h-3 shrink-0" />
                          <span>{row.type}</span>
                        </span>
                      </td>

                      <td className="py-2.5 px-1.5 text-center">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                            row.level === 'L1'
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'bg-sky-50 text-sky-700'
                          }`}
                        >
                          {row.level}
                        </span>
                      </td>

                      <td
                        className={`py-2.5 px-1.5 font-black whitespace-nowrap tabular-nums ${
                          isPositive ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {row.amountSigned}
                      </td>

                      <td className="py-2.5 px-1.5 text-slate-600 font-medium leading-tight max-w-[190px]">
                        {row.reason}
                      </td>

                      <td className="py-2.5 px-1.5 font-semibold text-slate-700 whitespace-nowrap">
                        {row.requestedBy}
                      </td>

                      <td className="py-2.5 px-1.5 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${stCfg.pill}`}
                        >
                          <StatusIcon className="w-3 h-3 shrink-0" />
                          <span>{row.status}</span>
                        </span>
                      </td>

                      <td className="py-2.5 pl-1.5 pr-4 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setViewingAdjustment(row)}
                          className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                          title="View Adjustment Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400 font-semibold">
                    No commission adjustments match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards (< md) */}
        <div className="relative z-10 md:hidden p-3.5 space-y-3">
          {pagedRows.length > 0 ? (
            pagedRows.map((row) => {
              const tpCfg = TYPE_STYLES[row.type] || TYPE_STYLES.Credit;
              const TypeIcon = tpCfg.Icon;
              const stCfg = STATUS_STYLES[row.status] || STATUS_STYLES.Pending;
              const StatusIcon = stCfg.Icon;
              const isPositive = row.amountSigned.startsWith('+');

              return (
                <div
                  key={row.id}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs space-y-2.5 hover:border-indigo-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setViewingAdjustment(row)}
                        className="text-[12px] font-extrabold text-indigo-600 underline underline-offset-2 text-left truncate block"
                      >
                        {row.id}
                      </button>
                      <span className="text-[10.5px] font-semibold text-slate-400 block truncate">
                        {row.memberName} ({row.userId})
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 ${stCfg.pill}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      <span>{row.status}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${tpCfg.pill}`}
                      >
                        <TypeIcon className="w-3 h-3" />
                        <span>{row.type}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-extrabold">
                        {row.level}
                      </span>
                    </div>
                    <span
                      className={`text-[14px] font-black tabular-nums ${
                        isPositive ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {row.amountSigned}
                    </span>
                  </div>

                  <p className="text-[11.5px] text-slate-600 font-medium leading-snug">
                    {row.reason}
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-medium text-slate-400">
                      Txn: {row.relatedTxn} • {row.requestedBy}
                    </span>
                    <button
                      type="button"
                      onClick={() => setViewingAdjustment(row)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/70 text-indigo-700 text-[11.5px] font-bold cursor-pointer transition-colors shrink-0"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-10 text-center text-slate-400 font-semibold text-[12.5px]">
              No commission adjustments match the selected filters.
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="relative z-10 px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-[11.5px] text-slate-500 font-medium">
            Showing {showingFrom} – {showingTo} of {totalCountLabel} adjustments
          </span>

          <div className="flex items-center gap-1 justify-end">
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

      {/* Modals */}
      <AdjustmentDetailsModal
        adjustment={viewingAdjustment}
        isOpen={Boolean(viewingAdjustment)}
        onClose={() => setViewingAdjustment(null)}
        onStatusUpdate={handleStatusUpdate}
        onToast={onToast}
      />

      <CreateAdjustmentModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreateAdjustment}
      />
    </div>
  );
}
