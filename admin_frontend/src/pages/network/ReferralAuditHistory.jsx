import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Download, AlertCircle } from 'lucide-react';
import AuditHistoryStats from '../../components/network/AuditHistoryStats';
import AuditHistoryTable from '../../components/network/AuditHistoryTable';
import AuditEventDetailsModal from '../../components/network/AuditEventDetailsModal';
import DateRangePicker from '../../components/common/DateRangePicker';
import CustomSelect from '../../components/common/CustomSelect';
import AdminToastPortal, { useAdminToast } from '../../components/common/AdminToastPortal';
import { fetchReferralAuditHistory, clearNetworkError } from '../../redux/slices/networkSlice';

export default function ReferralAuditHistory() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { auditHistory, loadingAudit, error } = useSelector((state) => state.network);
  const { toast, showToast, dismissToast } = useAdminToast(3500);

  useEffect(() => {
    return () => {
      dispatch(clearNetworkError());
    };
  }, [dispatch]);

  const [draftFilters, setDraftFilters] = useState({
    dateRange: null,
    eventType: 'all',
    source: 'all',
    memberQuery: '',
    sponsorQuery: '',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [exportFormat, setExportFormat] = useState('CSV');
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    dispatch(fetchReferralAuditHistory(appliedFilters));
  }, [dispatch, appliedFilters]);

  const normalizedEvents = useMemo(
    () =>
      (auditHistory.events || []).map((ev) => ({
        id: ev.id,
        eventType: ev.eventType,
        memberId: ev.memberId,
        memberName: ev.memberName,
        memberStatus: ev.memberStatus,
        sponsorPrimary: ev.oldValue && ev.oldValue !== '-' ? `${ev.oldValue} → ${ev.newValue}` : ev.sponsorId,
        sponsorSub: ev.sponsorName && ev.sponsorName !== '-' ? ev.sponsorName : '',
        sourceShort: ev.actorRole || 'System',
        sourceSub: ev.actor && ev.actor !== ev.actorRole ? `(${ev.actor})` : '',
        sourceCategory: ev.actorRole || 'System',
        sourceLabel: `${ev.actorRole || 'System'} Automated`,
        actorLabel: ev.actor || 'System',
        performedBy: ev.actor || 'System',
        date: `${ev.date},`,
        time: ev.time,
        reason: ev.reason,
        fullReason: ev.reason,
        status: ev.status,
        level: ev.level,
        oldValue: ev.oldValue,
        newValue: ev.newValue,
        sponsorId: ev.sponsorId,
        previousSponsor: { id: ev.oldValue || '-', name: 'Previous State' },
        newSponsor: { id: ev.newValue || '-', name: ev.sponsorName || 'Recorded State' },
        referenceId: ev.id,
      })),
    [auditHistory.events]
  );

  const handleApply = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
  };

  const handleReset = () => {
    const initial = {
      dateRange: null,
      eventType: 'all',
      source: 'all',
      memberQuery: '',
      sponsorQuery: '',
    };
    setDraftFilters(initial);
    setAppliedFilters(initial);
  };

  const handleExport = () => {
    if (normalizedEvents.length === 0) {
      showToast('info', 'No audit events available to export.');
      return;
    }
    try {
      const headers = [
        'Audit ID',
        'Event Type',
        'Member ID',
        'Member Name',
        'Sponsor',
        'Event Source',
        'Date',
        'Time',
        'Reason / Details',
        'Status',
      ];
      const rows = [
        headers.join(','),
        ...normalizedEvents.map((e) =>
          [
            `"${e.id}"`,
            `"${e.eventType}"`,
            `"${e.memberId}"`,
            `"${e.memberName}"`,
            `"${e.sponsorPrimary} ${e.sponsorSub}".trim()`,
            `"${e.sourceShort} ${e.sourceSub}".trim()`,
            `"${e.date.replace(',', '')}"`,
            `"${e.time}"`,
            `"${e.reason}"`,
            `"${e.status}"`,
          ].join(',')
        ),
      ];
      const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `referral_audit_history_${exportFormat.toLowerCase()}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      showToast('success', 'Referral audit history CSV exported successfully.');
    } catch {
      showToast('error', 'Failed to export referral audit history CSV.');
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Header + Breadcrumbs + Export */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Referral Audit History
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            View complete audit trail of referral-related activities and changes.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <nav className="hidden sm:flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap">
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
            <span className="text-indigo-600 font-bold">Referral Audit History</span>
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
      <AuditHistoryStats stats={auditHistory.stats} />

      {/* Row 2: Filters Card */}
      <form
        onSubmit={handleApply}
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          {/* Date Range */}
          <div className="sm:col-span-2 lg:col-span-4 min-w-0">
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

          {/* Event Type */}
          <div className="lg:col-span-4 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">
              Event Type
            </label>
            <CustomSelect
              value={draftFilters.eventType}
              onChange={(val) =>
                setDraftFilters((prev) => ({ ...prev, eventType: val }))
              }
              options={[
                { value: 'all', label: 'All Events' },
                { value: 'Sponsor Assigned', label: 'Sponsor Assigned' },
                { value: 'Referral Registered', label: 'Referral Registered' },
                { value: 'Self-Referral Flag', label: 'Self-Referral Flag' },
                { value: 'Package Activated', label: 'Package Activated' },
                { value: 'KYC Verified', label: 'KYC Verified' },
                { value: 'KYC Rejected', label: 'KYC Rejected' },
                { value: 'KYC Submitted', label: 'KYC Submitted' },
              ]}
              buttonClassName="w-full h-11 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl px-3 text-[12px] font-bold text-slate-700 shadow-2xs"
            />
          </div>

          {/* Source */}
          <div className="lg:col-span-4 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">
              Source
            </label>
            <CustomSelect
              value={draftFilters.source}
              onChange={(val) => setDraftFilters((prev) => ({ ...prev, source: val }))}
              options={[
                { value: 'all', label: 'All Sources' },
                { value: 'System', label: 'System' },
                { value: 'Admin', label: 'Admin' },
                { value: 'User', label: 'User' },
              ]}
              buttonClassName="w-full h-11 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl px-3 text-[12px] font-bold text-slate-700 shadow-2xs"
            />
          </div>

          {/* Member User ID */}
          <div className="lg:col-span-4 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">
              Member User ID
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.memberQuery}
                onChange={(e) =>
                  setDraftFilters((prev) => ({ ...prev, memberQuery: e.target.value }))
                }
                placeholder="Search by User ID or name"
                className="w-full h-11 bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-8 pr-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all shadow-2xs"
              />
            </div>
          </div>

          {/* Sponsor User ID */}
          <div className="lg:col-span-4 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">
              Sponsor User ID
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.sponsorQuery}
                onChange={(e) =>
                  setDraftFilters((prev) => ({ ...prev, sponsorQuery: e.target.value }))
                }
                placeholder="Search by User ID or name"
                className="w-full h-11 bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-8 pr-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all shadow-2xs"
              />
            </div>
          </div>

          {/* Apply & Reset */}
          <div className="sm:col-span-2 lg:col-span-4 min-w-0 flex items-center gap-2">
            <button
              type="submit"
              disabled={loadingAudit}
              className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/20 hover:shadow-md hover:shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-60"
            >
              {loadingAudit ? '...' : 'Apply'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex-1 min-w-0 h-11 px-3 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-600 active:scale-98 text-slate-700 text-[12.5px] font-bold shadow-2xs transition-all cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      </form>

      {/* Row 3: Audit History Table + Mobile Cards */}
      <AuditHistoryTable
        events={normalizedEvents}
        onViewEvent={(ev) => setSelectedEvent(ev)}
        onCopyId={(id) => showToast('success', `Copied audit ID ${id} to clipboard.`)}
        onNavigateMember={(row) =>
          navigate(`/network/referral-details?memberId=${encodeURIComponent(row?.memberId || '')}`)
        }
        onNavigateTree={(row) =>
          navigate(`/network/genealogy-tree?memberId=${encodeURIComponent(row?.memberId || '')}`)
        }
      />

      {/* Action View Popup Window */}
      <AuditEventDetailsModal
        event={selectedEvent}
        allEvents={normalizedEvents}
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
      />
      <AdminToastPortal toast={toast} onClose={dismissToast} />
    </div>
  );
}
