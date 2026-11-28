import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Coins,
  Check,
  Clock,
  RefreshCw,
  Search,
  RotateCcw,
  List,
  Download,
  ChevronDown,
  Eye,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';
import { isDateWithinRange } from '../../utils/dateFilterUtils';

const DEFAULT_DATE_RANGE = {
  preset: 'this_month',
  label: 'This Month',
  startDate: new Date(2026, 9, 1),
  endDate: new Date(2026, 9, 31),
};

const INITIAL_TRANSACTIONS = [
  {
    id: 'COM202610280546',
    orderId: 'ORD-202610280954',
    member: 'Priya Sharma (USR100234)',
    memberName: 'Priya Sharma',
    userId: 'USR100234',
    sponsor: 'Amit Verma (USR100045)',
    sponsorName: 'Amit Verma',
    sponsorId: 'USR100045',
    pkg: 'Elite Package',
    level: 'L1',
    amount: '₹999.00',
    status: 'Paid',
    date: '28 Oct 2026',
    creditedOn: '28 Oct 2026, 10:12 AM',
  },
  {
    id: 'COM202610280545',
    orderId: 'ORD-202610280952',
    member: 'Rahul Verma (USR100233)',
    memberName: 'Rahul Verma',
    userId: 'USR100233',
    sponsor: 'Priya Sharma (USR100234)',
    sponsorName: 'Priya Sharma',
    sponsorId: 'USR100234',
    pkg: 'Pro Package',
    level: 'L2',
    amount: '₹349.65',
    status: 'Paid',
    date: '28 Oct 2026',
    creditedOn: '28 Oct 2026, 10:11 AM',
  },
  {
    id: 'COM202610280544',
    orderId: 'ORD-202610280949',
    member: 'Neha Singh (USR100232)',
    memberName: 'Neha Singh',
    userId: 'USR100232',
    sponsor: 'Amit Verma (USR100045)',
    sponsorName: 'Amit Verma',
    sponsorId: 'USR100045',
    pkg: 'Growth Package',
    level: 'L1',
    amount: '₹799.00',
    status: 'Paid',
    date: '28 Oct 2026',
    creditedOn: '28 Oct 2026, 09:56 AM',
  },
  {
    id: 'COM202610280543',
    orderId: 'ORD-202610280948',
    member: 'Vikram Das (USR100231)',
    memberName: 'Vikram Das',
    userId: 'USR100231',
    sponsor: 'Neha Singh (USR100232)',
    sponsorName: 'Neha Singh',
    sponsorId: 'USR100232',
    pkg: 'Starter Package',
    level: 'L2',
    amount: '₹279.65',
    status: 'Pending',
    date: '28 Oct 2026',
    creditedOn: '28 Oct 2026, 09:41 AM',
  },
  {
    id: 'COM202610280542',
    orderId: 'ORD-202610280946',
    member: 'Suman Roy (USR100230)',
    memberName: 'Suman Roy',
    userId: 'USR100230',
    sponsor: 'Amit Verma (USR100045)',
    sponsorName: 'Amit Verma',
    sponsorId: 'USR100045',
    pkg: 'Elite Package',
    level: 'L1',
    amount: '₹999.00',
    status: 'Paid',
    date: '28 Oct 2026',
    creditedOn: '28 Oct 2026, 09:30 AM',
  },
  {
    id: 'COM202610280541',
    orderId: 'ORD-202610280945',
    member: 'Anjali Mehta (USR100229)',
    memberName: 'Anjali Mehta',
    userId: 'USR100229',
    sponsor: 'Priya Sharma (USR100234)',
    sponsorName: 'Priya Sharma',
    sponsorId: 'USR100234',
    pkg: 'Pro Package',
    level: 'L2',
    amount: '₹349.65',
    status: 'Paid',
    date: '28 Oct 2026',
    creditedOn: '28 Oct 2026, 09:25 AM',
  },
  {
    id: 'COM202610280540',
    orderId: 'ORD-202610280943',
    member: 'Rohit Kumar (USR100228)',
    memberName: 'Rohit Kumar',
    userId: 'USR100228',
    sponsor: 'Vikram Das (USR100231)',
    sponsorName: 'Vikram Das',
    sponsorId: 'USR100231',
    pkg: 'Growth Package',
    level: 'L1',
    amount: '₹799.00',
    status: 'Adjusted',
    date: '27 Oct 2026',
    creditedOn: '27 Oct 2026, 06:14 PM',
  },
  {
    id: 'COM202610280539',
    orderId: 'ORD-202610280942',
    member: 'Ishita Sen (USR100227)',
    memberName: 'Ishita Sen',
    userId: 'USR100227',
    sponsor: 'Amit Verma (USR100045)',
    sponsorName: 'Amit Verma',
    sponsorId: 'USR100045',
    pkg: 'Starter Package',
    level: 'L2',
    amount: '₹279.65',
    status: 'Paid',
    date: '27 Oct 2026',
    creditedOn: '27 Oct 2026, 05:58 PM',
  },
  {
    id: 'COM202610280538',
    orderId: 'ORD-202610280940',
    member: 'Arjun Nair (USR100226)',
    memberName: 'Arjun Nair',
    userId: 'USR100226',
    sponsor: 'Rahul Verma (USR100233)',
    sponsorName: 'Rahul Verma',
    sponsorId: 'USR100233',
    pkg: 'Pro Package',
    level: 'L1',
    amount: '₹699.00',
    status: 'Pending',
    date: '27 Oct 2026',
    creditedOn: '27 Oct 2026, 05:43 PM',
  },
  {
    id: 'COM202610280537',
    orderId: 'ORD-202610280939',
    member: 'Pooja Das (USR100225)',
    memberName: 'Pooja Das',
    userId: 'USR100225',
    sponsor: 'Neha Singh (USR100232)',
    sponsorName: 'Neha Singh',
    sponsorId: 'USR100232',
    pkg: 'Growth Package',
    level: 'L2',
    amount: '₹399.00',
    status: 'Paid',
    date: '27 Oct 2026',
    creditedOn: '27 Oct 2026, 05:21 PM',
  },
  {
    id: 'COM202610280536',
    orderId: 'ORD-202610280935',
    member: 'Karan Mehta (USR100224)',
    memberName: 'Karan Mehta',
    userId: 'USR100224',
    sponsor: 'Amit Verma (USR100045)',
    sponsorName: 'Amit Verma',
    sponsorId: 'USR100045',
    pkg: 'Elite Package',
    level: 'L1',
    amount: '₹999.00',
    status: 'Paid',
    date: '26 Oct 2026',
    creditedOn: '26 Oct 2026, 04:12 PM',
  },
  {
    id: 'COM202610280535',
    orderId: 'ORD-202610280932',
    member: 'Meera Iyer (USR100223)',
    memberName: 'Meera Iyer',
    userId: 'USR100223',
    sponsor: 'Priya Sharma (USR100234)',
    sponsorName: 'Priya Sharma',
    sponsorId: 'USR100234',
    pkg: 'Starter Package',
    level: 'L2',
    amount: '₹199.00',
    status: 'Pending',
    date: '25 Oct 2026',
    creditedOn: '25 Oct 2026, 02:18 PM',
  },
];

const STATUS_STYLES = {
  Paid: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Icon: Check,
  },
  Pending: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Icon: Clock,
  },
  Adjusted: {
    pill: 'bg-sky-50 text-sky-700 border-sky-200/70',
    Icon: RefreshCw,
  },
};

export default function CommissionTransactionsSection({ onToast, onOpenVerification }) {
  const [rows, setRows] = useState(INITIAL_TRANSACTIONS);
  const [draftFilters, setDraftFilters] = useState({
    dateRange: DEFAULT_DATE_RANGE,
    packageName: 'all',
    level: 'all',
    status: 'all',
    search: '',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef(null);
  const [selectedTxn, setSelectedTxn] = useState(null);
  const [bulkVerifyOpen, setBulkVerifyOpen] = useState(false);

  useEffect(() => {
    const close = (e) => {
      if (exportRef.current && !exportRef.current.contains(e.target)) {
        setExportOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      appliedFilters.packageName !== 'all' ||
      appliedFilters.level !== 'all' ||
      appliedFilters.status !== 'all' ||
      appliedFilters.search.trim() !== '' ||
      appliedFilters.dateRange?.preset !== 'this_month'
    );
  }, [appliedFilters]);

  const filteredRows = useMemo(() => {
    const q = appliedFilters.search.trim().toLowerCase();
    return rows.filter((row) => {
      if (appliedFilters.packageName !== 'all' && row.pkg !== appliedFilters.packageName) return false;
      if (appliedFilters.level !== 'all' && row.level !== appliedFilters.level) return false;
      if (appliedFilters.status !== 'all' && row.status !== appliedFilters.status) return false;
      if (q) {
        const hit =
          row.id.toLowerCase().includes(q) ||
          row.orderId.toLowerCase().includes(q) ||
          row.member.toLowerCase().includes(q) ||
          row.sponsor.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (
        appliedFilters.dateRange?.preset !== 'this_month' &&
        !isDateWithinRange(row.date, appliedFilters.dateRange)
      ) {
        return false;
      }
      return true;
    });
  }, [rows, appliedFilters]);

  const pendingRows = useMemo(() => rows.filter((r) => r.status === 'Pending'), [rows]);

  const totalPages = hasActiveFilters
    ? Math.max(1, Math.ceil(filteredRows.length / pageSize))
    : 67;
  const safePage = Math.min(page, totalPages);
  const pagedRows = hasActiveFilters
    ? filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize)
    : filteredRows.slice(((safePage - 1) % 2) * pageSize, ((safePage - 1) % 2) * pageSize + pageSize);

  const totalCountLabel = hasActiveFilters ? filteredRows.length : 670;
  const showingFrom = filteredRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo =
    filteredRows.length === 0
      ? 0
      : Math.min(safePage * pageSize, hasActiveFilters ? filteredRows.length : 670);

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleReset = () => {
    const reset = {
      dateRange: DEFAULT_DATE_RANGE,
      packageName: 'all',
      level: 'all',
      status: 'all',
      search: '',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setPage(1);
  };

  const handleExport = (format) => {
    setExportOpen(false);
    const header = [
      'Txn ID',
      'Purchase Order',
      'Member',
      'Sponsor',
      'Package',
      'Level',
      'Commission',
      'Status',
      'Credited On',
    ];
    const lines = [
      header.join(','),
      ...filteredRows.map((r) =>
        [
          r.id,
          r.orderId,
          r.member,
          r.sponsor,
          r.pkg,
          r.level,
          r.amount,
          r.status,
          r.creditedOn,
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
    a.download = `commission-transactions.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('success', `Exported ${filteredRows.length} transactions as ${ext.toUpperCase()}.`);
  };

  const handleVerifySingle = (id) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Paid' } : r)));
    setSelectedTxn((prev) => (prev && prev.id === id ? { ...prev, status: 'Paid' } : prev));
    onToast?.('success', `Commission ${id} verified and marked as Paid.`);
  };

  const handleBulkVerifyAll = () => {
    const count = pendingRows.length;
    setRows((prev) => prev.map((r) => (r.status === 'Pending' ? { ...r, status: 'Paid' } : r)));
    setBulkVerifyOpen(false);
    onToast?.('success', `Verified ${count} pending commission transaction(s).`);
  };

  const kpiCards = [
    {
      id: 'total-commissions',
      title: 'Total Commissions',
      value: '₹4,86,750',
      pct: null,
      icon: Coins,
      iconBg: 'bg-indigo-100/80',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'paid-commissions',
      title: 'Paid Commissions',
      value: '₹3,72,600',
      pct: '(76.6%)',
      icon: Check,
      iconBg: 'bg-emerald-100/80',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'pending-commissions',
      title: 'Pending Commissions',
      value: '₹92,350',
      pct: '(19.0%)',
      icon: Clock,
      iconBg: 'bg-amber-100/80',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'adjusted-commissions',
      title: 'Adjusted Commissions',
      value: '₹21,800',
      pct: '(4.5%)',
      icon: RefreshCw,
      iconBg: 'bg-rose-100/80',
      iconColor: 'text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
  ];

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    return [1, 2, 3, 4, 5];
  }, [totalPages]);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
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

      {/* Row 2: 2-Row Filters Card */}
      <form
        onSubmit={handleSearch}
        className="relative z-20 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300 flex flex-col gap-3"
      >
        {/* Top Row: 4 Equal Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Date Range
            </label>
            <DateRangePicker
              variant="modal"
              value={draftFilters.dateRange}
              onChange={(val) => setDraftFilters((prev) => ({ ...prev, dateRange: val }))}
              placeholder="01 Oct 2026 - 31 Oct 2026"
              initialMonth={new Date(2026, 9, 1)}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Package
            </label>
            <CustomSelect
              options={[
                { label: 'All Packages', value: 'all' },
                { label: 'Elite Package', value: 'Elite Package' },
                { label: 'Pro Package', value: 'Pro Package' },
                { label: 'Growth Package', value: 'Growth Package' },
                { label: 'Starter Package', value: 'Starter Package' },
              ]}
              value={draftFilters.packageName}
              onChange={(val) => setDraftFilters((prev) => ({ ...prev, packageName: val }))}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Commission Level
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

          <div>
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Status
            </label>
            <CustomSelect
              options={[
                { label: 'All Statuses', value: 'all' },
                { label: 'Paid', value: 'Paid' },
                { label: 'Pending', value: 'Pending' },
                { label: 'Adjusted', value: 'Adjusted' },
              ]}
              value={draftFilters.status}
              onChange={(val) => setDraftFilters((prev) => ({ ...prev, status: val }))}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>
        </div>

        {/* Bottom Row: Member/User Search + Search & Reset Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Member/User
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.search}
                onChange={(e) => setDraftFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Search by User ID, Name or Sponsor ID..."
                className="w-full h-10 pl-8.5 pr-3.5 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-medium text-slate-700 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:w-auto">
            <button
              type="submit"
              className="flex-1 sm:flex-none h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs shadow-indigo-600/20 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex-1 sm:flex-none h-10 px-4 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-slate-700 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </form>

      {/* Row 3: Commission Transactions Table Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300">
        {/* Card Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <List className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h3 className="text-[15px] sm:text-[17px] font-black text-slate-900 tracking-tight">
              Commission Transactions ({totalCountLabel})
            </h3>
          </div>

          <div className="flex items-center gap-2">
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

            <button
              type="button"
              onClick={() => setBulkVerifyOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-slate-800 text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-indigo-600" />
              <span>Bulk Verify</span>
            </button>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-indigo-100/70 bg-slate-50/75 text-[11px] font-bold text-slate-700">
                <th className="py-2.5 pl-4 pr-2">#</th>
                <th className="py-2.5 px-2">Txn ID</th>
                <th className="py-2.5 px-2">Purchase Order</th>
                <th className="py-2.5 px-2">Member (User ID)</th>
                <th className="py-2.5 px-2">Sponsor (User ID)</th>
                <th className="py-2.5 px-2">Package</th>
                <th className="py-2.5 px-2 text-center">Level</th>
                <th className="py-2.5 px-2 text-right">Commission (₹)</th>
                <th className="py-2.5 px-2 text-center">Status</th>
                <th className="py-2.5 px-2">Credited On</th>
                <th className="py-2.5 pl-2 pr-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12px]">
              {pagedRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400 font-semibold">
                    No commission transactions match the selected filters.
                  </td>
                </tr>
              ) : (
                pagedRows.map((row, idx) => {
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
                          onClick={() => setSelectedTxn(row)}
                          className="font-bold text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800 cursor-pointer"
                        >
                          {row.id}
                        </button>
                      </td>
                      <td className="py-2.5 px-2 font-medium text-slate-700 whitespace-nowrap">
                        {row.orderId}
                      </td>
                      <td className="py-2.5 px-2 font-semibold text-slate-800 whitespace-nowrap">
                        {row.member}
                      </td>
                      <td className="py-2.5 px-2 font-medium text-slate-700 whitespace-nowrap">
                        {row.sponsor}
                      </td>
                      <td className="py-2.5 px-2 text-slate-700 font-medium whitespace-nowrap">
                        {row.pkg}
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
                      <td className="py-2.5 px-2 text-right font-black text-slate-900 tabular-nums whitespace-nowrap">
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
                      <td className="py-2.5 px-2 text-slate-600 whitespace-nowrap">
                        {row.creditedOn}
                      </td>
                      <td className="py-2.5 pl-2 pr-4 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedTxn(row)}
                          title="View Commission Transaction"
                          className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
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
          {pagedRows.length === 0 ? (
            <div className="py-8 text-center text-[12.5px] text-slate-400 font-semibold">
              No commission transactions match the selected filters.
            </div>
          ) : (
            pagedRows.map((row, idx) => {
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
                        onClick={() => setSelectedTxn(row)}
                        className="text-[12px] font-bold text-indigo-600 underline decoration-indigo-300 underline-offset-2"
                      >
                        {row.id}
                      </button>
                      <p className="text-[13px] font-black text-slate-900 mt-0.5">{row.member}</p>
                      <p className="text-[11px] font-medium text-slate-500">
                        Sponsor: {row.sponsor}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 ${st.pill}`}
                    >
                      <StatusIcon className="w-3 h-3" /> {row.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[12px]">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          row.level === 'L1'
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-sky-50 text-sky-700'
                        }`}
                      >
                        {row.level}
                      </span>
                      <span className="text-slate-600 font-medium">{row.pkg}</span>
                    </div>
                    <span className="font-black text-[13.5px] text-slate-900 tabular-nums">
                      {row.amount}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1.5 border-t border-slate-200/70">
                    <span>{row.orderId}</span>
                    <span>{row.creditedOn}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedTxn(row)}
                    className="w-full py-2 rounded-xl border border-indigo-200 bg-white text-indigo-700 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Transaction Details
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-[11.5px] text-slate-500 font-medium">
            Showing {showingFrom} – {showingTo} of {totalCountLabel} transactions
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

      {/* Commission Transaction Detail Modal */}
      {selectedTxn &&
        createPortal(
          <div className="fixed inset-0 z-[10020] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[3px] animate-fade-in">
            <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-indigo-100 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-[15.5px] font-black text-slate-900">
                      Commission Transaction Details
                    </h4>
                    <p className="text-[12px] font-bold text-indigo-600">{selectedTxn.id}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTxn(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[12.5px] bg-slate-50/90 rounded-xl p-3.5 border border-slate-100">
                <div>
                  <p className="text-slate-400 font-medium">Beneficiary Member</p>
                  <p className="font-bold text-slate-900">{selectedTxn.memberName}</p>
                  <p className="text-[11px] text-slate-500">{selectedTxn.userId}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Referred Buyer / Sponsor</p>
                  <p className="font-bold text-slate-900">{selectedTxn.sponsorName}</p>
                  <p className="text-[11px] text-slate-500">{selectedTxn.sponsorId}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Purchase Order</p>
                  <p className="font-bold text-slate-900">{selectedTxn.orderId}</p>
                  <p className="text-[11px] text-slate-500">{selectedTxn.pkg}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Commission ({selectedTxn.level})</p>
                  <p className="font-black text-emerald-700 text-[15px]">{selectedTxn.amount}</p>
                </div>
                <div className="col-span-2 pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11.5px]">
                  <span className="text-slate-500">Credited On: {selectedTxn.creditedOn}</span>
                  <span className="font-bold text-slate-800">Status: {selectedTxn.status}</span>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                {selectedTxn.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => handleVerifySingle(selectedTxn.id)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[12.5px] font-bold cursor-pointer"
                  >
                    Verify & Mark Paid
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedTxn(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12.5px] font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Bulk Verify Modal */}
      {bulkVerifyOpen &&
        createPortal(
          <div className="fixed inset-0 z-[10020] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[3px] animate-fade-in">
            <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-indigo-100 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-[15.5px] font-black text-slate-900">
                      Bulk Verify Commissions
                    </h4>
                    <p className="text-[12px] text-slate-500">
                      {pendingRows.length} pending transaction(s) in current queue
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBulkVerifyOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {pendingRows.length > 0 ? (
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-slate-50/70">
                  {pendingRows.map((p) => (
                    <div key={p.id} className="px-3.5 py-2.5 flex items-center justify-between text-[12px]">
                      <div>
                        <p className="font-bold text-indigo-600">{p.id}</p>
                        <p className="text-slate-600">{p.member}</p>
                      </div>
                      <span className="font-black text-slate-900">{p.amount}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[12.5px] text-slate-600 bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  All listed commission transactions are already verified. Open Verification Queue for full audit controls.
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setBulkVerifyOpen(false);
                    onOpenVerification?.();
                  }}
                  className="px-3.5 py-2 rounded-xl border border-indigo-200 text-indigo-700 text-[12px] font-bold cursor-pointer"
                >
                  Open Verification Queue
                </button>
                {pendingRows.length > 0 && (
                  <button
                    type="button"
                    onClick={handleBulkVerifyAll}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
                  >
                    Verify All ({pendingRows.length})
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
