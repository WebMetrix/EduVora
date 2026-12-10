import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Download, AlertCircle, CheckCircle2, X } from 'lucide-react';
import ReferralExceptionsStats from '../../components/network/ReferralExceptionsStats';
import ReferralExceptionsTable from '../../components/network/ReferralExceptionsTable';
import ExceptionDetailsModal from '../../components/network/ExceptionDetailsModal';
import DateRangePicker from '../../components/common/DateRangePicker';
import CustomSelect from '../../components/common/CustomSelect';
import {
  fetchReferralExceptions,
  resolveReferralException,
} from '../../redux/slices/networkSlice';

export default function ReferralExceptions() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { exceptions, loadingExceptions, mutating, error } = useSelector((state) => state.network);

  const [selectedExceptionId, setSelectedExceptionId] = useState(null);
  const [exportFormat, setExportFormat] = useState('CSV');
  const [toast, setToast] = useState(null);

  const [draftFilters, setDraftFilters] = useState({
    dateRange: null,
    issueType: 'all',
    severity: 'all',
    status: 'all',
    assignedAdmin: 'all',
    search: '',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);

  useEffect(() => {
    dispatch(fetchReferralExceptions(appliedFilters));
  }, [dispatch, appliedFilters]);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const normalizedExceptions = useMemo(
    () =>
      (exceptions.rows || []).map((r) => ({
        id: r.id,
        referralId: r.referralId,
        exceptionType: r.issueType,
        memberId: r.userId,
        memberName: r.memberName,
        memberEmail: r.memberEmail,
        memberStatus: r.memberStatus,
        sponsorId: r.sponsorId,
        sponsorSub: r.sponsorName && r.sponsorName !== 'No Sponsor Linked' ? r.sponsorName : '',
        sponsorStatus: r.sponsorStatus,
        severity: r.severity,
        status: r.status,
        detectedDate: r.detectedDate,
        detectedTime: r.detectedTime,
        assignedAdmin: r.assignedAdmin,
        shortSummary: r.rootCause,
        description: r.rootCause,
        recommendedAction: r.recommendedAction,
        orderRecordNote:
          r.memberOrderCount > 0
            ? `${r.memberOrderCount} order(s) found (Completed value: ₹${r.memberCompletedOrderValue || '0'}).`
            : 'No orders found for this member.',
        commissionRecordNote:
          r.memberCommissionCount > 0
            ? `${r.memberCommissionCount} ledger entry(ies) (Total: ₹${r.memberCommissionTotal || '0'}).`
            : 'No commission records found.',
        evidenceEvents: [
          {
            title: r.issueType,
            detail: r.rootCause,
            time: `${r.detectedDate}, ${r.detectedTime}`,
            dotColor: r.severity === 'Critical' ? 'bg-rose-500' : 'bg-amber-400',
            isError: true,
          },
        ],
      })),
    [exceptions.rows]
  );

  const selectedException = useMemo(
    () => normalizedExceptions.find((e) => e.id === selectedExceptionId) || null,
    [normalizedExceptions, selectedExceptionId]
  );

  const handleUpdateException = async (rowOrId, patch) => {
    const targetRow =
      typeof rowOrId === 'string'
        ? normalizedExceptions.find((e) => e.id === rowOrId)
        : rowOrId;
    if (!targetRow) return;

    if (!targetRow.referralId) {
      showToast(
        'error',
        'Use "Assign Sponsor" inside View Details to resolve a missing sponsor attribution exception.'
      );
      setSelectedExceptionId(targetRow.id);
      return;
    }

    try {
      const res = await dispatch(
        resolveReferralException({
          referralId: targetRow.referralId,
          memberIdentifier: targetRow.memberId,
          status: patch.status,
        })
      ).unwrap();
      showToast('success', res.message || 'Exception updated successfully.');
      setSelectedExceptionId(null);
      dispatch(fetchReferralExceptions(appliedFilters));
    } catch (errMsg) {
      showToast('error', typeof errMsg === 'string' ? errMsg : 'Failed to update exception.');
    }
  };

  const handleAssignSponsor = async (targetRow, sponsorId) => {
    if (!targetRow?.memberId || !sponsorId) return;
    try {
      const res = await dispatch(
        resolveReferralException({
          referralId: targetRow.referralId || undefined,
          memberIdentifier: targetRow.memberId,
          sponsorIdentifier: sponsorId,
        })
      ).unwrap();
      showToast('success', res.message || 'Sponsor assigned successfully.');
      setSelectedExceptionId(null);
      dispatch(fetchReferralExceptions(appliedFilters));
    } catch (errMsg) {
      showToast('error', typeof errMsg === 'string' ? errMsg : 'Failed to assign sponsor.');
    }
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
  };

  const handleResetFilters = () => {
    const reset = {
      dateRange: null,
      issueType: 'all',
      severity: 'all',
      status: 'all',
      assignedAdmin: 'all',
      search: '',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
  };

  const handleExport = () => {
    const headers = [
      'Exception ID',
      'Exception Type',
      'Member ID',
      'Member Name',
      'Sponsor ID',
      'Severity',
      'Status',
      'Detected Date',
      'Assigned Admin',
    ];
    const rows = [
      headers.join(','),
      ...normalizedExceptions.map((r) =>
        [
          `"${r.id}"`,
          `"${r.exceptionType}"`,
          `"${r.memberId}"`,
          `"${r.memberName}"`,
          `"${r.sponsorId}"`,
          `"${r.severity}"`,
          `"${r.status}"`,
          `"${r.detectedDate} ${r.detectedTime}"`,
          `"${r.assignedAdmin}"`,
        ].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `referral_exceptions_${exportFormat.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Header + Breadcrumbs + Export */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Referral Exceptions
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Identify and manage referral records that require investigation.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <nav className="flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap">
            <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
              Dashboard
            </Link>
            <span className="text-slate-300">/</span>
            <Link
              to="/network/referral-overview"
              className="hover:text-indigo-600 transition-colors cursor-pointer"
            >
              Network &amp; Referrals
            </Link>
            <span className="text-slate-300">/</span>
            <Link
              to="/network/referral-analytics"
              className="hover:text-indigo-600 transition-colors cursor-pointer"
            >
              Referral Analytics
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-indigo-600 font-bold">Referral Exceptions</span>
          </nav>

          {/* Export Split Control */}
          <div className="inline-flex items-center bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-hidden self-start sm:self-end hover:border-indigo-300 transition-colors">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-bold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/50 transition-colors cursor-pointer border-r border-slate-200/80"
            >
              <Download className="w-3.5 h-3.5 text-indigo-600" />
              <span>Export</span>
            </button>
            <div className="w-[74px]">
              <CustomSelect
                value={exportFormat}
                onChange={setExportFormat}
                align="right"
                options={[
                  { value: 'CSV', label: 'CSV' },
                  { value: 'XLSX', label: 'XLSX' },
                ]}
                buttonClassName="w-full px-2.5 py-1.5 bg-transparent border-0 text-[11.5px] font-bold text-slate-600"
              />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-[12.5px] font-semibold text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Row 1: 4 Stat Cards */}
      <ReferralExceptionsStats stats={exceptions.stats} />

      {/* Row 2: Filters Card */}
      <form
        onSubmit={handleApplyFilters}
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          {/* Date Range */}
          <div className="sm:col-span-2 lg:col-span-3 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">
              Date Range
            </label>
            <DateRangePicker
              variant="field"
              value={draftFilters.dateRange}
              onChange={(val) =>
                setDraftFilters((prev) => ({ ...prev, dateRange: val }))
              }
              placeholder="All Time"
              clearable
            />
          </div>

          {/* Issue Type */}
          <div className="lg:col-span-3 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">
              Exception Type
            </label>
            <CustomSelect
              value={draftFilters.issueType}
              onChange={(val) =>
                setDraftFilters((prev) => ({ ...prev, issueType: val }))
              }
              options={[
                { value: 'all', label: 'All Types' },
                { value: 'Self-Referral Detected', label: 'Self-Referral Detected' },
                { value: 'Missing Sponsor Attribution', label: 'Missing Sponsor Attribution' },
                { value: 'Duplicate Referral Mapping', label: 'Duplicate Referral Mapping' },
                { value: 'Pending Referral Sync', label: 'Pending Referral Sync' },
                { value: 'Cancelled Referral', label: 'Cancelled Referral' },
              ]}
              buttonClassName="w-full h-11 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl px-3 text-[11.5px] font-bold text-slate-700 shadow-2xs"
            />
          </div>

          {/* Severity */}
          <div className="lg:col-span-2 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">Severity</label>
            <CustomSelect
              value={draftFilters.severity}
              onChange={(val) =>
                setDraftFilters((prev) => ({ ...prev, severity: val }))
              }
              options={[
                { value: 'all', label: 'All Severities' },
                { value: 'Critical', label: 'Critical' },
                { value: 'High', label: 'High' },
                { value: 'Medium', label: 'Medium' },
                { value: 'Low', label: 'Low' },
              ]}
              buttonClassName="w-full h-11 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl px-3 text-[11.5px] font-bold text-slate-700 shadow-2xs"
            />
          </div>

          {/* Status */}
          <div className="lg:col-span-2 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">Status</label>
            <CustomSelect
              value={draftFilters.status}
              onChange={(val) => setDraftFilters((prev) => ({ ...prev, status: val }))}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'Open', label: 'Open' },
                { value: 'Under Investigation', label: 'Under Investigation' },
                { value: 'Resolved', label: 'Resolved' },
                { value: 'Dismissed', label: 'Dismissed' },
              ]}
              buttonClassName="w-full h-11 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl px-3 text-[11.5px] font-bold text-slate-700 shadow-2xs"
            />
          </div>

          {/* Assigned Admin */}
          <div className="lg:col-span-2 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">
              Assigned Admin
            </label>
            <CustomSelect
              value={draftFilters.assignedAdmin}
              onChange={(val) => setDraftFilters((prev) => ({ ...prev, assignedAdmin: val }))}
              options={[
                { value: 'all', label: 'All Admins' },
                { value: 'Unassigned', label: 'Unassigned' },
                { value: 'Admin Team', label: 'Admin Team' },
              ]}
              buttonClassName="w-full h-11 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl px-3 text-[11.5px] font-bold text-slate-700 shadow-2xs"
            />
          </div>

          {/* Search Input */}
          <div className="sm:col-span-2 lg:col-span-9 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">Search</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.search}
                onChange={(e) => setDraftFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Search by Member ID, Sponsor ID or name"
                className="w-full h-11 bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-8 pr-3 text-[11.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all shadow-2xs"
              />
            </div>
          </div>

          {/* Apply & Reset */}
          <div className="sm:col-span-2 lg:col-span-3 min-w-0 flex items-center gap-2">
            <button
              type="submit"
              disabled={loadingExceptions}
              className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white text-[12px] font-bold shadow-sm shadow-indigo-600/20 hover:shadow-md hover:shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-60"
            >
              {loadingExceptions ? '...' : 'Apply'}
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="flex-1 min-w-0 h-11 px-3 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-600 active:scale-98 text-slate-700 text-[12px] font-bold shadow-2xs transition-all cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      </form>

      {/* Row 3: Exceptions Table + Mobile Cards */}
      <ReferralExceptionsTable
        exceptions={normalizedExceptions}
        onViewDetails={(row) => setSelectedExceptionId(row.id)}
        onQuickResolve={(row) => handleUpdateException(row, { status: 'Resolved' })}
        onNavigateMember={(row) =>
          navigate(`/network/referral-details?memberId=${encodeURIComponent(row?.memberId || '')}`)
        }
      />

      {/* Exception Details Modal */}
      <ExceptionDetailsModal
        exceptionItem={selectedException}
        isOpen={Boolean(selectedException)}
        onClose={() => setSelectedExceptionId(null)}
        onUpdateException={handleUpdateException}
        onAssignSponsor={handleAssignSponsor}
        mutating={mutating}
      />

      {/* Portaled Toast above Header & Modals */}
      {toast &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed top-5 right-5 z-[10050] max-w-sm animate-fade-in">
            <div
              className={`flex items-start gap-2.5 px-4 py-3 rounded-2xl shadow-2xl border text-[12.5px] font-bold ${
                toast.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <span className="flex-1 leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
