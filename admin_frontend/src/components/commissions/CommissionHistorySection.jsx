import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Layers,
  FileSearch,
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
  ShieldCheck,
  FileText,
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

const HISTORY_RECORDS = [
  {
    id: 'COM202610280546',
    date: '28 Oct 2026',
    dateTime: '28 Oct 2026, 10:12 AM',
    memberName: 'Priya Sharma',
    userId: 'USR100234',
    sourceOrder: 'ORD-202610280954',
    pkg: 'Elite Package',
    type: 'Earning',
    level: 'L1',
    amount: '₹999.00',
    negative: false,
    status: 'Paid',
    remarks: 'Commission for package purchase',
  },
  {
    id: 'COM202610280545',
    date: '28 Oct 2026',
    dateTime: '28 Oct 2026, 10:11 AM',
    memberName: 'Rahul Verma',
    userId: 'USR100233',
    sourceOrder: 'ORD-202610280952',
    pkg: 'Pro Package',
    type: 'Earning',
    level: 'L2',
    amount: '₹349.65',
    negative: false,
    status: 'Paid',
    remarks: 'Level 2 referral commission',
  },
  {
    id: 'COM202610280544',
    date: '28 Oct 2026',
    dateTime: '28 Oct 2026, 09:56 AM',
    memberName: 'Neha Singh',
    userId: 'USR100232',
    sourceOrder: 'ORD-202610280949',
    pkg: 'Growth Package',
    type: 'Earning',
    level: 'L1',
    amount: '₹799.00',
    negative: false,
    status: 'Paid',
    remarks: 'Commission for package purchase',
  },
  {
    id: 'COM202610280543',
    date: '28 Oct 2026',
    dateTime: '28 Oct 2026, 09:40 AM',
    memberName: 'Vikram Das',
    userId: 'USR100231',
    sourceOrder: 'ORD-202610280948',
    pkg: 'Starter Package',
    type: 'Adjustment',
    level: 'L2',
    amount: '₹279.65',
    negative: false,
    status: 'Paid',
    remarks: 'Manual commission credit',
  },
  {
    id: 'COM202610280542',
    date: '28 Oct 2026',
    dateTime: '28 Oct 2026, 09:15 AM',
    memberName: 'Suman Roy',
    userId: 'USR100230',
    sourceOrder: 'ORD-202610280946',
    pkg: 'Elite Package',
    type: 'Reversal',
    level: 'L1',
    amount: '-₹999.00',
    negative: true,
    status: 'Reversed',
    remarks: 'Order cancelled & commission reversed',
  },
  {
    id: 'COM202610280541',
    date: '27 Oct 2026',
    dateTime: '27 Oct 2026, 06:58 PM',
    memberName: 'Anjali Mehta',
    userId: 'USR100229',
    sourceOrder: 'ORD-202610280945',
    pkg: 'Pro Package',
    type: 'Earning',
    level: 'L2',
    amount: '₹349.65',
    negative: false,
    status: 'Paid',
    remarks: 'Level 2 referral commission',
  },
  {
    id: 'COM202610280540',
    date: '27 Oct 2026',
    dateTime: '27 Oct 2026, 05:21 PM',
    memberName: 'Rohit Kumar',
    userId: 'USR100228',
    sourceOrder: 'ORD-202610280943',
    pkg: 'Growth Package',
    type: 'Adjustment',
    level: 'L1',
    amount: '₹799.00',
    negative: false,
    status: 'Paid',
    remarks: 'Commission recalculation (after package change)',
  },
  {
    id: 'COM202610280539',
    date: '27 Oct 2026',
    dateTime: '27 Oct 2026, 04:10 PM',
    memberName: 'Ishita Sen',
    userId: 'USR100227',
    sourceOrder: 'ORD-202610280942',
    pkg: 'Starter Package',
    type: 'Earning',
    level: 'L2',
    amount: '₹279.65',
    negative: false,
    status: 'Pending',
    remarks: 'Awaiting verification',
  },
  {
    id: 'COM202610280538',
    date: '27 Oct 2026',
    dateTime: '27 Oct 2026, 03:36 PM',
    memberName: 'Arjun Nair',
    userId: 'USR100226',
    sourceOrder: 'ORD-202610280940',
    pkg: 'Pro Package',
    type: 'Reversal',
    level: 'L1',
    amount: '-₹699.00',
    negative: true,
    status: 'Reversed',
    remarks: 'Fraudulent purchase (reversed)',
  },
  {
    id: 'COM202610280537',
    date: '27 Oct 2026',
    dateTime: '27 Oct 2026, 02:58 PM',
    memberName: 'Pooja Das',
    userId: 'USR100225',
    sourceOrder: 'ORD-202610280939',
    pkg: 'Growth Package',
    type: 'Earning',
    level: 'L2',
    amount: '₹399.00',
    negative: false,
    status: 'Paid',
    remarks: 'Commission restored (after dispute review)',
  },
  {
    id: 'COM202610280536',
    date: '26 Oct 2026',
    dateTime: '26 Oct 2026, 04:12 PM',
    memberName: 'Karan Mehta',
    userId: 'USR100224',
    sourceOrder: 'ORD-202610280935',
    pkg: 'Elite Package',
    type: 'Earning',
    level: 'L1',
    amount: '₹999.00',
    negative: false,
    status: 'Paid',
    remarks: 'Commission for package purchase',
  },
  {
    id: 'COM202610280535',
    date: '25 Oct 2026',
    dateTime: '25 Oct 2026, 01:45 PM',
    memberName: 'Meera Iyer',
    userId: 'USR100223',
    sourceOrder: 'ORD-202610280932',
    pkg: 'Starter Package',
    type: 'Earning',
    level: 'L1',
    amount: '₹199.00',
    negative: false,
    status: 'Failed',
    remarks: 'Beneficiary KYC verification expired',
  },
];

const AUDIT_TRAIL_LOGS = [
  {
    id: 'AUD-20261028-91',
    timestamp: '28 Oct 2026, 11:42 AM',
    actor: 'Admin User',
    role: 'Super Admin',
    category: 'Adjustment',
    targetId: 'COM202610280543',
    summary: 'Approved manual L2 credit (₹279.65) for Vikram Das (USR100231)',
    ip: '103.42.188.14',
  },
  {
    id: 'AUD-20261028-88',
    timestamp: '28 Oct 2026, 10:15 AM',
    actor: 'Finance Ops',
    role: 'Reviewer',
    category: 'Payout',
    targetId: 'COM202610280546',
    summary: 'Released ₹999.00 L1 payout to USR100234 after Razorpay verification',
    ip: '103.42.188.29',
  },
  {
    id: 'AUD-20261028-83',
    timestamp: '28 Oct 2026, 09:18 AM',
    actor: 'Admin User',
    role: 'Super Admin',
    category: 'Adjustment',
    targetId: 'COM202610280542',
    summary: 'Reversed ₹999.00 L1 commission following order ORD-202610280946 cancellation',
    ip: '103.42.188.14',
  },
  {
    id: 'AUD-20261027-74',
    timestamp: '27 Oct 2026, 05:25 PM',
    actor: 'Admin User',
    role: 'Super Admin',
    category: 'Rule Update',
    targetId: 'RULE-GROWTH',
    summary: 'Updated Growth Package hold period to 5 days for L1/L2 payouts',
    ip: '103.42.188.14',
  },
  {
    id: 'AUD-20261027-69',
    timestamp: '27 Oct 2026, 03:38 PM',
    actor: 'Compliance Bot',
    role: 'System',
    category: 'Verification',
    targetId: 'COM202610280538',
    summary: 'Auto-reversed ₹699.00 commission on flagged purchase ORD-202610280940',
    ip: '127.0.0.1',
  },
];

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
  const [subTab, setSubTab] = useState('history'); // 'history' | 'audit'
  const [draftFilters, setDraftFilters] = useState({
    dateRange: DEFAULT_DATE_RANGE,
    packageName: 'all',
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
      appliedFilters.type !== 'all' ||
      appliedFilters.level !== 'all' ||
      appliedFilters.status !== 'all' ||
      appliedFilters.dateRange?.preset !== 'this_month'
    );
  }, [appliedFilters]);

  const filteredHistory = useMemo(() => {
    return HISTORY_RECORDS.filter((row) => {
      if (appliedFilters.packageName !== 'all' && row.pkg !== appliedFilters.packageName) return false;
      if (appliedFilters.type !== 'all' && row.type !== appliedFilters.type) return false;
      if (appliedFilters.level !== 'all' && row.level !== appliedFilters.level) return false;
      if (appliedFilters.status !== 'all' && row.status !== appliedFilters.status) return false;
      if (
        appliedFilters.dateRange?.preset !== 'this_month' &&
        !isDateWithinRange(row.date, appliedFilters.dateRange)
      ) {
        return false;
      }
      return true;
    });
  }, [appliedFilters]);

  const totalPages = hasActiveFilters
    ? Math.max(1, Math.ceil(filteredHistory.length / pageSize))
    : 67;
  const safePage = Math.min(page, totalPages);
  const pagedHistory = hasActiveFilters
    ? filteredHistory.slice((safePage - 1) * pageSize, safePage * pageSize)
    : filteredHistory.slice(((safePage - 1) % 2) * pageSize, ((safePage - 1) % 2) * pageSize + pageSize);

  const totalCountLabel = hasActiveFilters ? filteredHistory.length : 670;
  const showingFrom = filteredHistory.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo =
    filteredHistory.length === 0
      ? 0
      : Math.min(safePage * pageSize, hasActiveFilters ? filteredHistory.length : 670);

  const filteredAudit = useMemo(() => {
    const q = auditQuery.trim().toLowerCase();
    return AUDIT_TRAIL_LOGS.filter((item) => {
      if (auditCategory !== 'all' && item.category !== auditCategory) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.targetId.toLowerCase().includes(q) ||
        item.actor.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [auditQuery, auditCategory]);

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleReset = () => {
    const reset = {
      dateRange: DEFAULT_DATE_RANGE,
      packageName: 'all',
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

  const kpiCards = [
    {
      id: 'total-comm',
      title: 'Total Commission',
      value: '₹4,86,750',
      pct: null,
      icon: Coins,
      iconBg: 'bg-indigo-100/80',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'paid-comm',
      title: 'Paid',
      value: '₹3,72,600',
      pct: '(76.6%)',
      icon: Check,
      iconBg: 'bg-emerald-100/80',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'pending-comm',
      title: 'Pending',
      value: '₹92,350',
      pct: '(19.0%)',
      icon: Clock,
      iconBg: 'bg-amber-100/80',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'failed-reversed',
      title: 'Failed / Reversed',
      value: '₹21,800',
      pct: '(4.5%)',
      icon: X,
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-2 lg:col-span-3">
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

              <div className="lg:col-span-2">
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

              <div className="lg:col-span-2">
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

              <div className="lg:col-span-2">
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

              <div className="lg:col-span-1">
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

              <div className="sm:col-span-2 lg:col-span-2 flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 h-10 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs shadow-indigo-600/20 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-10 px-3.5 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-slate-700 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </form>

          {/* Row 3: Commission History Table Card */}
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300">
            {/* Table Card Header */}
            <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex flex-wrap items-center justify-between gap-3">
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
                {filteredAudit.map((log) => (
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
                ))}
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
      {selectedRecord &&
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
                      Commission History Details
                    </h4>
                    <p className="text-[12px] font-bold text-indigo-600">{selectedRecord.id}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[12.5px] bg-slate-50/90 rounded-xl p-3.5 border border-slate-100">
                <div>
                  <p className="text-slate-400 font-medium">Member</p>
                  <p className="font-bold text-slate-900">{selectedRecord.memberName}</p>
                  <p className="text-[11px] text-slate-500">{selectedRecord.userId}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Source Order</p>
                  <p className="font-bold text-slate-900">{selectedRecord.sourceOrder}</p>
                  <p className="text-[11px] text-slate-500">{selectedRecord.pkg}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Type & Level</p>
                  <p className="font-bold text-slate-900">
                    {selectedRecord.type} · {selectedRecord.level}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Amount</p>
                  <p
                    className={`font-black text-[15px] ${
                      selectedRecord.negative ? 'text-rose-600' : 'text-emerald-700'
                    }`}
                  >
                    {selectedRecord.amount}
                  </p>
                </div>
                <div className="col-span-2 pt-2 border-t border-slate-200/70">
                  <p className="text-slate-400 font-medium mb-0.5">Remarks</p>
                  <p className="font-semibold text-slate-800">{selectedRecord.remarks}</p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Audit Detail Modal */}
      {selectedAudit &&
        createPortal(
          <div className="fixed inset-0 z-[10020] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[3px] animate-fade-in">
            <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-indigo-100 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-[15.5px] font-black text-slate-900">Audit Event Details</h4>
                  <p className="text-[12px] font-bold text-indigo-600">{selectedAudit.id}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAudit(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2 text-[12.5px] bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                <p>
                  <span className="text-slate-400 font-medium">Actor:</span>{' '}
                  <span className="font-bold text-slate-900">
                    {selectedAudit.actor} ({selectedAudit.role})
                  </span>
                </p>
                <p>
                  <span className="text-slate-400 font-medium">Timestamp:</span>{' '}
                  <span className="font-semibold text-slate-800">{selectedAudit.timestamp}</span>
                </p>
                <p>
                  <span className="text-slate-400 font-medium">Target Reference:</span>{' '}
                  <span className="font-bold text-indigo-700">{selectedAudit.targetId}</span>
                </p>
                <p>
                  <span className="text-slate-400 font-medium">IP Address:</span>{' '}
                  <span className="font-mono text-slate-700">{selectedAudit.ip}</span>
                </p>
                <p className="pt-1 border-t border-slate-200/70 text-slate-800 font-medium">
                  {selectedAudit.summary}
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedAudit(null)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-[12.5px] font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
