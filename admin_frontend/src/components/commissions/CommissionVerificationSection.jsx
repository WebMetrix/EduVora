import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  Clock,
  Check,
  AlertTriangle,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  Download,
  ChevronDown,
  Eye,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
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

const INITIAL_VERIFICATION_RECORDS = [
  {
    id: 'COM202610280546',
    orderId: 'ORD-202610280954',
    buyer: 'Priya Sharma (USR100234)',
    buyerName: 'Priya Sharma',
    buyerId: 'USR100234',
    sponsor: 'Amit Verma (USR100045)',
    sponsorName: 'Amit Verma',
    sponsorId: 'USR100045',
    pkg: 'Elite Package',
    level: 'L1',
    commission: '₹999.00',
    calculated: '₹999.00',
    status: 'Pending',
    verifiedAt: '-',
    date: '28 Oct 2026',
    notes: 'Order settled cleanly; awaiting final rule compliance approval.',
  },
  {
    id: 'COM202610280545',
    orderId: 'ORD-202610280952',
    buyer: 'Rahul Verma (USR100233)',
    buyerName: 'Rahul Verma',
    buyerId: 'USR100233',
    sponsor: 'Priya Sharma (USR100234)',
    sponsorName: 'Priya Sharma',
    sponsorId: 'USR100234',
    pkg: 'Pro Package',
    level: 'L2',
    commission: '₹349.65',
    calculated: '₹349.65',
    status: 'Verified',
    verifiedAt: '28 Oct 2026, 10:42 AM',
    date: '28 Oct 2026',
    notes: 'Verified L2 tier percentage (5.00%) against net order value.',
  },
  {
    id: 'COM202610280544',
    orderId: 'ORD-202610280949',
    buyer: 'Neha Singh (USR100232)',
    buyerName: 'Neha Singh',
    buyerId: 'USR100232',
    sponsor: 'Amit Verma (USR100045)',
    sponsorName: 'Amit Verma',
    sponsorId: 'USR100045',
    pkg: 'Growth Package',
    level: 'L1',
    commission: '₹799.00',
    calculated: '₹799.00',
    status: 'Verified',
    verifiedAt: '28 Oct 2026, 10:36 AM',
    date: '28 Oct 2026',
    notes: 'Automated KYC & sponsor eligibility check passed.',
  },
  {
    id: 'COM202610280543',
    orderId: 'ORD-202610280948',
    buyer: 'Vikram Das (USR100231)',
    buyerName: 'Vikram Das',
    buyerId: 'USR100231',
    sponsor: 'Neha Singh (USR100232)',
    sponsorName: 'Neha Singh',
    sponsorId: 'USR100232',
    pkg: 'Starter Package',
    level: 'L2',
    commission: '₹279.65',
    calculated: '₹279.65',
    status: 'Flagged',
    verifiedAt: '-',
    date: '28 Oct 2026',
    notes: 'Shared IP/device detected between buyer and sponsor; held for review.',
  },
  {
    id: 'COM202610280542',
    orderId: 'ORD-202610280946',
    buyer: 'Suman Roy (USR100230)',
    buyerName: 'Suman Roy',
    buyerId: 'USR100230',
    sponsor: 'Amit Verma (USR100045)',
    sponsorName: 'Amit Verma',
    sponsorId: 'USR100045',
    pkg: 'Elite Package',
    level: 'L1',
    commission: '₹999.00',
    calculated: '₹999.00',
    status: 'Verified',
    verifiedAt: '28 Oct 2026, 10:12 AM',
    date: '28 Oct 2026',
    notes: 'Verified and cleared for payout.',
  },
  {
    id: 'COM202610280541',
    orderId: 'ORD-202610280945',
    buyer: 'Anjali Mehta (USR100229)',
    buyerName: 'Anjali Mehta',
    buyerId: 'USR100229',
    sponsor: 'Priya Sharma (USR100234)',
    sponsorName: 'Priya Sharma',
    sponsorId: 'USR100234',
    pkg: 'Pro Package',
    level: 'L2',
    commission: '₹349.65',
    calculated: '₹349.65',
    status: 'Pending',
    verifiedAt: '-',
    date: '28 Oct 2026',
    notes: 'Pending sponsor active-plan revalidation.',
  },
  {
    id: 'COM202610280540',
    orderId: 'ORD-202610280943',
    buyer: 'Rohit Kumar (USR100228)',
    buyerName: 'Rohit Kumar',
    buyerId: 'USR100228',
    sponsor: 'Vikram Das (USR100231)',
    sponsorName: 'Vikram Das',
    sponsorId: 'USR100231',
    pkg: 'Growth Package',
    level: 'L1',
    commission: '₹799.00',
    calculated: '₹799.00',
    status: 'Verified',
    verifiedAt: '27 Oct 2026, 06:58 PM',
    date: '27 Oct 2026',
    notes: 'Calculated value matches L1 configured rule.',
  },
  {
    id: 'COM202610280539',
    orderId: 'ORD-202610280942',
    buyer: 'Ishita Sen (USR100227)',
    buyerName: 'Ishita Sen',
    buyerId: 'USR100227',
    sponsor: 'Amit Verma (USR100045)',
    sponsorName: 'Amit Verma',
    sponsorId: 'USR100045',
    pkg: 'Starter Package',
    level: 'L2',
    commission: '₹279.65',
    calculated: '₹279.65',
    status: 'Pending',
    verifiedAt: '-',
    date: '27 Oct 2026',
    notes: 'Awaiting settlement cooling window check.',
  },
  {
    id: 'COM202610280538',
    orderId: 'ORD-202610280940',
    buyer: 'Arjun Nair (USR100226)',
    buyerName: 'Arjun Nair',
    buyerId: 'USR100226',
    sponsor: 'Rahul Verma (USR100233)',
    sponsorName: 'Rahul Verma',
    sponsorId: 'USR100233',
    pkg: 'Pro Package',
    level: 'L1',
    commission: '₹699.00',
    calculated: '₹699.00',
    status: 'Flagged',
    verifiedAt: '-',
    date: '27 Oct 2026',
    notes: 'Order flagged for payment velocity anomaly check.',
  },
  {
    id: 'COM202610280537',
    orderId: 'ORD-202610280939',
    buyer: 'Pooja Das (USR100225)',
    buyerName: 'Pooja Das',
    buyerId: 'USR100225',
    sponsor: 'Neha Singh (USR100232)',
    sponsorName: 'Neha Singh',
    sponsorId: 'USR100232',
    pkg: 'Growth Package',
    level: 'L2',
    commission: '₹399.00',
    calculated: '₹399.00',
    status: 'Verified',
    verifiedAt: '27 Oct 2026, 05:21 PM',
    date: '27 Oct 2026',
    notes: 'Dispute cleared; amount verified against L2 ledger.',
  },
  {
    id: 'COM202610280536',
    orderId: 'ORD-202610280935',
    buyer: 'Karan Mehta (USR100224)',
    buyerName: 'Karan Mehta',
    buyerId: 'USR100224',
    sponsor: 'Amit Verma (USR100045)',
    sponsorName: 'Amit Verma',
    sponsorId: 'USR100045',
    pkg: 'Elite Package',
    level: 'L1',
    commission: '₹999.00',
    calculated: '₹999.00',
    status: 'Pending',
    verifiedAt: '-',
    date: '26 Oct 2026',
    notes: 'Awaiting manual verification sign-off.',
  },
  {
    id: 'COM202610280535',
    orderId: 'ORD-202610280932',
    buyer: 'Meera Iyer (USR100223)',
    buyerName: 'Meera Iyer',
    buyerId: 'USR100223',
    sponsor: 'Priya Sharma (USR100234)',
    sponsorName: 'Priya Sharma',
    sponsorId: 'USR100234',
    pkg: 'Starter Package',
    level: 'L2',
    commission: '₹199.00',
    calculated: '₹199.00',
    status: 'Verified',
    verifiedAt: '25 Oct 2026, 03:10 PM',
    date: '25 Oct 2026',
    notes: 'Verified automatically.',
  },
];

const STATUS_STYLES = {
  Pending: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Icon: Clock,
  },
  Verified: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Icon: Check,
  },
  Flagged: {
    pill: 'bg-rose-50 text-rose-700 border-rose-200/70',
    Icon: AlertTriangle,
  },
};

const formatNowTimestamp = () => {
  const now = new Date();
  const datePart = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart}, ${timePart}`;
};

export default function CommissionVerificationSection({ onToast }) {
  const [rows, setRows] = useState(INITIAL_VERIFICATION_RECORDS);
  const [draftFilters, setDraftFilters] = useState({
    dateRange: DEFAULT_DATE_RANGE,
    packageName: 'all',
    level: 'all',
    status: 'all',
    search: '',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [exportOpen, setExportOpen] = useState(false);
  const exportRef = useRef(null);
  const [inspectRow, setInspectRow] = useState(null);
  const [disputeModalTarget, setDisputeModalTarget] = useState(null); // null | { ids: string[], label: string }
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeError, setDisputeError] = useState('');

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
          row.buyer.toLowerCase().includes(q) ||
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

  const totalPages = hasActiveFilters
    ? Math.max(1, Math.ceil(filteredRows.length / pageSize))
    : 15;
  const safePage = Math.min(page, totalPages);
  const pagedRows = hasActiveFilters
    ? filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize)
    : filteredRows.slice(((safePage - 1) % 2) * pageSize, ((safePage - 1) % 2) * pageSize + pageSize);

  const totalCountLabel = hasActiveFilters ? filteredRows.length : 142;
  const showingFrom = filteredRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo =
    filteredRows.length === 0
      ? 0
      : Math.min(safePage * pageSize, hasActiveFilters ? filteredRows.length : 142);

  const allPageSelected =
    pagedRows.length > 0 && pagedRows.every((r) => selectedIds.includes(r.id));

  const toggleSelectAll = () => {
    if (allPageSelected) {
      const pageIdSet = new Set(pagedRows.map((r) => r.id));
      setSelectedIds((prev) => prev.filter((id) => !pageIdSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...pagedRows.map((r) => r.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applyVerifiedStatus = (targetIds, toastMsg) => {
    const stamp = formatNowTimestamp();
    const idSet = new Set(targetIds);
    setRows((prev) =>
      prev.map((row) =>
        idSet.has(row.id) ? { ...row, status: 'Verified', verifiedAt: stamp } : row
      )
    );
    if (inspectRow && idSet.has(inspectRow.id)) {
      setInspectRow((prev) => (prev ? { ...prev, status: 'Verified', verifiedAt: stamp } : prev));
    }
    setSelectedIds((prev) => prev.filter((id) => !idSet.has(id)));
    onToast?.('success', toastMsg);
  };

  const handleBulkVerify = () => {
    if (selectedIds.length > 0) {
      applyVerifiedStatus(
        selectedIds,
        `Verified ${selectedIds.length} selected commission record(s).`
      );
      return;
    }
    const pendingOnPage = pagedRows.filter((r) => r.status === 'Pending').map((r) => r.id);
    if (pendingOnPage.length === 0) {
      onToast?.('info', 'Select rows or ensure pending records exist on this page to verify.');
      return;
    }
    applyVerifiedStatus(
      pendingOnPage,
      `Verified ${pendingOnPage.length} pending commission record(s).`
    );
  };

  const handleMarkCorrect = () => {
    if (selectedIds.length === 0) {
      onToast?.('info', 'Please select at least one commission record first.');
      return;
    }
    applyVerifiedStatus(
      selectedIds,
      `Marked ${selectedIds.length} selected commission record(s) as Correct (Verified).`
    );
  };

  const openDisputeModal = (targetIds, label) => {
    if (targetIds.length === 0) {
      onToast?.('info', 'Please select at least one commission record to mark as Disputed.');
      return;
    }
    setDisputeReason('');
    setDisputeError('');
    setDisputeModalTarget({ ids: targetIds, label });
  };

  const submitDispute = (e) => {
    e.preventDefault();
    const trimmed = disputeReason.trim();
    if (!trimmed) {
      setDisputeError('Please enter a reason before marking as Disputed / Flagged.');
      return;
    }
    const idSet = new Set(disputeModalTarget.ids);
    setRows((prev) =>
      prev.map((row) =>
        idSet.has(row.id)
          ? { ...row, status: 'Flagged', verifiedAt: '-', notes: trimmed }
          : row
      )
    );
    if (inspectRow && idSet.has(inspectRow.id)) {
      setInspectRow((prev) =>
        prev ? { ...prev, status: 'Flagged', verifiedAt: '-', notes: trimmed } : prev
      );
    }
    setSelectedIds((prev) => prev.filter((id) => !idSet.has(id)));
    onToast?.(
      'info',
      `Flagged ${disputeModalTarget.ids.length} commission record(s) as Disputed.`
    );
    setDisputeModalTarget(null);
  };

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
    setSelectedIds([]);
    setPage(1);
  };

  const handleExport = (format) => {
    setExportOpen(false);
    const header = [
      'Txn ID',
      'Purchase Order',
      'Member (Buyer)',
      'Sponsor',
      'Package',
      'Level',
      'Commission',
      'Calculated',
      'Status',
      'Verification',
    ];
    const lines = [
      header.join(','),
      ...filteredRows.map((r) =>
        [
          r.id,
          r.orderId,
          r.buyer,
          r.sponsor,
          r.pkg,
          r.level,
          r.commission,
          r.calculated,
          r.status,
          r.verifiedAt,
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
    a.download = `commission-verification.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('success', `Exported ${filteredRows.length} verification records as ${ext.toUpperCase()}.`);
  };

  const kpiCards = [
    {
      id: 'total-comm',
      title: 'Total Commissions',
      value: '₹4,86,750',
      pct: null,
      icon: Search,
      iconBg: 'bg-indigo-100/80',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'pending-verification',
      title: 'Pending Verification',
      value: '₹92,350',
      pct: '(19.0%)',
      icon: Clock,
      iconBg: 'bg-amber-100/80',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'verified',
      title: 'Verified',
      value: '₹3,72,600',
      pct: '(76.6%)',
      icon: Check,
      iconBg: 'bg-emerald-100/80',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'flagged-disputed',
      title: 'Flagged / Disputed',
      value: '₹21,800',
      pct: '(4.5%)',
      icon: AlertTriangle,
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

      {/* Row 2: 2-Row Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="relative z-20 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300 flex flex-col gap-3"
      >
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
              Verification Status
            </label>
            <CustomSelect
              options={[
                { label: 'All Statuses', value: 'all' },
                { label: 'Pending', value: 'Pending' },
                { label: 'Verified', value: 'Verified' },
                { label: 'Flagged', value: 'Flagged' },
              ]}
              value={draftFilters.status}
              onChange={(val) => setDraftFilters((prev) => ({ ...prev, status: val }))}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>
        </div>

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

      {/* Row 3: Commission Verification Table Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300">
        {/* Card Header + Action Buttons */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h3 className="text-[15px] sm:text-[17px] font-black text-slate-900 tracking-tight">
              Commission Verification ({totalCountLabel})
            </h3>
            {selectedIds.length > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                {selectedIds.length} selected
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleBulkVerify}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-slate-800 text-[11.5px] sm:text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Bulk Verify</span>
            </button>

            <button
              type="button"
              onClick={handleMarkCorrect}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200/80 bg-white hover:bg-emerald-50/70 hover:border-emerald-300 text-slate-800 hover:text-emerald-700 text-[11.5px] sm:text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
            >
              <Check className="w-3.5 h-3.5 text-indigo-600" />
              <span>Mark as Correct</span>
            </button>

            <button
              type="button"
              onClick={() =>
                openDisputeModal(selectedIds, `${selectedIds.length} selected commission record(s)`)
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200/80 bg-rose-50/50 hover:bg-rose-100/70 text-rose-700 text-[11.5px] sm:text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              <span>Mark as Disputed</span>
            </button>

            <div className="relative" ref={exportRef}>
              <button
                type="button"
                onClick={() => setExportOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-slate-800 text-[11.5px] sm:text-[12px] font-bold shadow-2xs cursor-pointer transition-colors"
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
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-indigo-100/70 bg-slate-50/75 text-[11px] font-bold text-slate-700">
                <th className="py-2.5 pl-4 pr-2 w-9">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all records on page"
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 accent-indigo-600 cursor-pointer"
                  />
                </th>
                <th className="py-2.5 px-1.5">#</th>
                <th className="py-2.5 px-2">Txn ID</th>
                <th className="py-2.5 px-2">Purchase Order</th>
                <th className="py-2.5 px-2">Member (Buyer)</th>
                <th className="py-2.5 px-2">Sponsor</th>
                <th className="py-2.5 px-2">Package</th>
                <th className="py-2.5 px-2 text-center">Level</th>
                <th className="py-2.5 px-2 text-right">Commission (₹)</th>
                <th className="py-2.5 px-2 text-right">Calculated (₹)</th>
                <th className="py-2.5 px-2 text-center">Status</th>
                <th className="py-2.5 px-2">Verification</th>
                <th className="py-2.5 pl-2 pr-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12px]">
              {pagedRows.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-12 text-center text-slate-400 font-semibold">
                    No commission verification records match the selected filters.
                  </td>
                </tr>
              ) : (
                pagedRows.map((row, idx) => {
                  const st = STATUS_STYLES[row.status] || STATUS_STYLES.Pending;
                  const StatusIcon = st.Icon;
                  const rowNum = (safePage - 1) * pageSize + idx + 1;
                  const checked = selectedIds.includes(row.id);

                  return (
                    <tr
                      key={`${row.id}-${rowNum}`}
                      className={`transition-colors ${
                        checked ? 'bg-indigo-50/45' : 'hover:bg-indigo-50/30'
                      }`}
                    >
                      <td className="py-2.5 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSelectRow(row.id)}
                          aria-label={`Select ${row.id}`}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 accent-indigo-600 cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-1.5 font-semibold text-slate-600 tabular-nums">
                        {rowNum}
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setInspectRow(row)}
                          className="font-bold text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-800 cursor-pointer"
                        >
                          {row.id}
                        </button>
                      </td>
                      <td className="py-2.5 px-2 font-medium text-slate-700 whitespace-nowrap">
                        {row.orderId}
                      </td>
                      <td className="py-2.5 px-2 leading-tight">
                        <div className="font-bold text-slate-800 whitespace-nowrap">
                          {row.buyerName}
                        </div>
                        <div className="text-[11px] font-medium text-slate-500">
                          ({row.buyerId})
                        </div>
                      </td>
                      <td className="py-2.5 px-2 leading-tight">
                        <div className="font-semibold text-slate-700 whitespace-nowrap">
                          {row.sponsorName}
                        </div>
                        <div className="text-[11px] font-medium text-slate-500">
                          ({row.sponsorId})
                        </div>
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
                        {row.commission}
                      </td>
                      <td className="py-2.5 px-2 text-right font-bold text-slate-800 tabular-nums whitespace-nowrap">
                        {row.calculated}
                      </td>
                      <td className="py-2.5 px-2 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${st.pill}`}
                        >
                          <StatusIcon className="w-3 h-3 shrink-0" />
                          <span>{row.status}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-slate-600 text-[11.5px] whitespace-nowrap">
                        {row.verifiedAt}
                      </td>
                      <td className="py-2.5 pl-2 pr-4 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setInspectRow(row)}
                          title="Inspect & Verify Commission"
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
          {pagedRows.length > 0 && (
            <label className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-[12px] font-bold text-slate-700 cursor-pointer">
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded border-slate-300 accent-indigo-600"
                />
                Select all on page ({pagedRows.length})
              </span>
              {selectedIds.length > 0 && (
                <span className="text-indigo-600">{selectedIds.length} selected</span>
              )}
            </label>
          )}

          {pagedRows.length === 0 ? (
            <div className="py-8 text-center text-[12.5px] text-slate-400 font-semibold">
              No commission verification records match the selected filters.
            </div>
          ) : (
            pagedRows.map((row, idx) => {
              const st = STATUS_STYLES[row.status] || STATUS_STYLES.Pending;
              const StatusIcon = st.Icon;
              const rowNum = (safePage - 1) * pageSize + idx + 1;
              const checked = selectedIds.includes(row.id);

              return (
                <div
                  key={`${row.id}-${rowNum}`}
                  className={`rounded-2xl border p-3.5 flex flex-col gap-2.5 transition-colors ${
                    checked
                      ? 'border-indigo-300 bg-indigo-50/35'
                      : 'border-slate-200/80 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelectRow(row.id)}
                        className="w-4 h-4 mt-1 rounded border-slate-300 accent-indigo-600 shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-[10.5px] font-bold text-slate-400 mr-1.5">
                          #{rowNum}
                        </span>
                        <button
                          type="button"
                          onClick={() => setInspectRow(row)}
                          className="text-[12px] font-bold text-indigo-600 underline decoration-indigo-300 underline-offset-2"
                        >
                          {row.id}
                        </button>
                        <p className="text-[13px] font-black text-slate-900 mt-0.5 truncate">
                          Buyer: {row.buyer}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 truncate">
                          Sponsor: {row.sponsor}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 ${st.pill}`}
                    >
                      <StatusIcon className="w-3 h-3" /> {row.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[12px] bg-white rounded-xl p-2.5 border border-slate-200/70">
                    <div>
                      <span className="text-[10.5px] text-slate-400 font-medium block">
                        Commission ({row.level})
                      </span>
                      <span className="font-black text-slate-900 tabular-nums">
                        {row.commission}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10.5px] text-slate-400 font-medium block">
                        Calculated Check
                      </span>
                      <span className="font-bold text-emerald-700 tabular-nums">
                        {row.calculated}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      {row.pkg} · {row.orderId}
                    </span>
                    <span>{row.verifiedAt === '-' ? 'Not verified' : row.verifiedAt}</span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setInspectRow(row)}
                      className="flex-1 py-2 rounded-xl border border-indigo-200 bg-white text-indigo-700 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspect & Verify
                    </button>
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

      {/* Verification Inspection Modal */}
      {inspectRow &&
        createPortal(
          <div className="fixed inset-0 z-[10020] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[3px] animate-fade-in">
            <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-indigo-100 p-5 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-[15.5px] font-black text-slate-900">
                      Commission Calculation Audit
                    </h4>
                    <p className="text-[12px] font-bold text-indigo-600">{inspectRow.id}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectRow(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[12.5px] bg-slate-50/90 rounded-xl p-3.5 border border-slate-100">
                <div>
                  <p className="text-slate-400 font-medium">Buyer (Member)</p>
                  <p className="font-bold text-slate-900">{inspectRow.buyerName}</p>
                  <p className="text-[11px] text-slate-500">{inspectRow.buyerId}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Sponsor Beneficiary</p>
                  <p className="font-bold text-slate-900">{inspectRow.sponsorName}</p>
                  <p className="text-[11px] text-slate-500">{inspectRow.sponsorId}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Order &amp; Tier</p>
                  <p className="font-bold text-slate-900">{inspectRow.orderId}</p>
                  <p className="text-[11px] text-slate-500">
                    {inspectRow.pkg} · {inspectRow.level}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Credited vs Calculated</p>
                  <p className="font-black text-slate-900">
                    {inspectRow.commission} /{' '}
                    <span className="text-emerald-700">{inspectRow.calculated}</span>
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-600">
                    Exact formula match
                  </p>
                </div>
                <div className="col-span-2 pt-2 border-t border-slate-200/70">
                  <p className="text-slate-400 font-medium mb-0.5">Verification Notes</p>
                  <p className="font-semibold text-slate-800">{inspectRow.notes}</p>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                {inspectRow.status !== 'Verified' && (
                  <button
                    type="button"
                    onClick={() =>
                      applyVerifiedStatus(
                        [inspectRow.id],
                        `Verified commission ${inspectRow.id}.`
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-bold cursor-pointer"
                  >
                    Mark as Correct
                  </button>
                )}
                {inspectRow.status !== 'Flagged' && (
                  <button
                    type="button"
                    onClick={() => openDisputeModal([inspectRow.id], inspectRow.id)}
                    className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[12px] font-bold cursor-pointer"
                  >
                    Mark as Disputed
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setInspectRow(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Mandatory Remarks Dispute Modal */}
      {disputeModalTarget &&
        createPortal(
          <div className="fixed inset-0 z-[10030] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/55 backdrop-blur-[3px] animate-fade-in">
            <form
              onSubmit={submitDispute}
              className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-rose-100 p-5 flex flex-col gap-3.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-[15.5px] font-black text-slate-900">
                      Mark as Disputed / Flagged
                    </h4>
                    <p className="text-[12px] text-slate-500">
                      Target: <span className="font-bold text-slate-800">{disputeModalTarget.label}</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDisputeModalTarget(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                  Dispute / Audit Reason <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={disputeReason}
                  onChange={(e) => {
                    setDisputeError('');
                    setDisputeReason(e.target.value);
                  }}
                  placeholder="Specify calculation mismatch, sponsor eligibility issue, or fraud indicator..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[12.5px] focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-500/15 resize-none"
                />
                {disputeError && (
                  <p className="text-[11.5px] font-bold text-rose-600 mt-1">{disputeError}</p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDisputeModalTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-bold cursor-pointer"
                >
                  Confirm Flag
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
