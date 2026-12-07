import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCommissionVerification,
  fetchCommissionRules,
  updateCommissionVerificationStatus,
} from '../../redux/slices/commissionSlice';
import CommissionAuditModal from './CommissionAuditModal';
import DisputeCommissionModal from './DisputeCommissionModal';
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

const DEFAULT_DATE_RANGE = {
  preset: 'all',
  label: 'All Time',
  startDate: null,
  endDate: null,
};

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

export default function CommissionVerificationSection({ onToast }) {
  const dispatch = useDispatch();
  const { items: rows, stats, pagination } = useSelector((state) => state.commission.verification);
  const packages = useSelector((state) => state.commission.packages);

  const [draftFilters, setDraftFilters] = useState({
    dateRange: DEFAULT_DATE_RANGE,
    packageId: 'all',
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
  const [disputeModalTarget, setDisputeModalTarget] = useState(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeError, setDisputeError] = useState('');

  useEffect(() => {
    if (!packages || packages.length === 0) {
      dispatch(fetchCommissionRules());
    }
  }, [dispatch, packages]);

  useEffect(() => {
    dispatch(fetchCommissionVerification({ ...appliedFilters, page, limit: pageSize }));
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

  const filteredRows = rows || [];
  const totalPages = Math.max(1, Number(pagination?.totalPages || 1));
  const safePage = Math.min(page, totalPages);
  const pagedRows = filteredRows;

  const totalCountLabel = Number(pagination?.total || 0);
  const showingFrom = pagedRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = (safePage - 1) * pageSize + pagedRows.length;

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

  const applyVerifiedStatus = async (targetIds, toastMsg) => {
    const resAction = await dispatch(
      updateCommissionVerificationStatus({ ids: targetIds, action: 'verify', remarks: 'Verified by Admin' })
    );
    if (updateCommissionVerificationStatus.fulfilled.match(resAction)) {
      const idSet = new Set(targetIds);
      if (inspectRow && idSet.has(inspectRow.id)) {
        setInspectRow((prev) => (prev ? { ...prev, status: 'Verified' } : prev));
      }
      setSelectedIds((prev) => prev.filter((id) => !idSet.has(id)));
      dispatch(fetchCommissionVerification({ ...appliedFilters, page, limit: pageSize }));
      onToast?.('success', toastMsg);
    } else {
      onToast?.('info', resAction.payload || 'Failed to verify commission records.');
    }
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

  const submitDispute = async (e) => {
    e.preventDefault();
    const trimmed = disputeReason.trim();
    if (!trimmed) {
      setDisputeError('Please enter a reason before marking as Disputed / Flagged.');
      return;
    }
    const resAction = await dispatch(
      updateCommissionVerificationStatus({
        ids: disputeModalTarget.ids,
        action: 'flag',
        remarks: trimmed,
      })
    );
    if (updateCommissionVerificationStatus.fulfilled.match(resAction)) {
      const idSet = new Set(disputeModalTarget.ids);
      if (inspectRow && idSet.has(inspectRow.id)) {
        setInspectRow((prev) =>
          prev ? { ...prev, status: 'Flagged', verifiedAt: '-', notes: trimmed } : prev
        );
      }
      setSelectedIds((prev) => prev.filter((id) => !idSet.has(id)));
      dispatch(fetchCommissionVerification({ ...appliedFilters, page, limit: pageSize }));
      onToast?.(
        'info',
        `Flagged ${disputeModalTarget.ids.length} commission record(s) as Disputed.`
      );
      setDisputeModalTarget(null);
    } else {
      setDisputeError(resAction.payload || 'Failed to flag records.');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleReset = () => {
    const reset = {
      dateRange: DEFAULT_DATE_RANGE,
      packageId: 'all',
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

  const totalCount = Number(stats?.totalRecords || 0);
  const pendingCount = Number(stats?.pendingCount || 0);
  const verifiedCount = Number(stats?.verifiedCount || 0);
  const flaggedCount = Number(stats?.flaggedCount || 0);
  const pctOf = (part) => (totalCount > 0 ? `(${((part / totalCount) * 100).toFixed(1)}%)` : '(0.0%)');

  const kpiCards = [
    {
      id: 'total-comm',
      title: 'Total Commissions',
      value: String(totalCount),
      pct: null,
      icon: Search,
      iconBg: 'bg-indigo-100/80',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'pending-verification',
      title: 'Pending Verification',
      value: String(pendingCount),
      pct: pctOf(pendingCount),
      icon: Clock,
      iconBg: 'bg-amber-100/80',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'verified',
      title: 'Verified',
      value: String(verifiedCount),
      pct: pctOf(verifiedCount),
      icon: Check,
      iconBg: 'bg-emerald-100/80',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'flagged-disputed',
      title: 'Flagged / Disputed',
      value: String(flaggedCount),
      pct: pctOf(flaggedCount),
      icon: AlertTriangle,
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
              placeholder="All Time"
              className="w-full"
            />
          </div>

          <div>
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
      <CommissionAuditModal
        row={inspectRow}
        onClose={() => setInspectRow(null)}
        onMarkCorrect={(row) =>
          applyVerifiedStatus([row.id], `Verified commission ${row.id}.`)
        }
        onMarkDisputed={(row) => openDisputeModal([row.id], row.id)}
      />

      {/* Mandatory Remarks Dispute Modal */}
      <DisputeCommissionModal
        target={disputeModalTarget}
        reason={disputeReason}
        error={disputeError}
        onReasonChange={(val) => {
          setDisputeError('');
          setDisputeReason(val);
        }}
        onClose={() => setDisputeModalTarget(null)}
        onSubmit={submitDispute}
      />
    </div>
  );
}
