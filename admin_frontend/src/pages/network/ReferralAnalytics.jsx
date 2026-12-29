import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Download, AlertCircle } from 'lucide-react';
import ReferralAnalyticsStats from '../../components/network/ReferralAnalyticsStats';
import ReferralAnalyticsCharts from '../../components/network/ReferralAnalyticsCharts';
import ReferralAnalyticsTables from '../../components/network/ReferralAnalyticsTables';
import ReferralAnalyticsPreviewModal from '../../components/network/ReferralAnalyticsPreviewModal';
import DateRangePicker from '../../components/common/DateRangePicker';
import CustomSelect from '../../components/common/CustomSelect';
import AdminToastPortal, { useAdminToast } from '../../components/common/AdminToastPortal';
import { fetchReferralAnalytics, clearNetworkError } from '../../redux/slices/networkSlice';

export default function ReferralAnalytics() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { analytics, loadingAnalytics, error } = useSelector((state) => state.network);
  const { toast, showToast, dismissToast } = useAdminToast(3500);

  useEffect(() => {
    return () => {
      dispatch(clearNetworkError());
    };
  }, [dispatch]);

  const [draftFilters, setDraftFilters] = useState({
    dateRange: null,
    level: 'all',
    status: 'all',
    sponsor: '',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [exportFormat, setExportFormat] = useState('CSV');
  const [previewModal, setPreviewModal] = useState(null);

  useEffect(() => {
    dispatch(
      fetchReferralAnalytics({
        dateRange: appliedFilters.dateRange,
        level: appliedFilters.level,
        status: appliedFilters.status,
        search: appliedFilters.sponsor,
      })
    );
  }, [dispatch, appliedFilters]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') setPreviewModal(null);
    };
    if (previewModal) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEsc);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEsc);
    };
  }, [previewModal]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
  };

  const handleResetFilters = () => {
    const resetState = {
      dateRange: null,
      level: 'all',
      status: 'all',
      sponsor: '',
    };
    setDraftFilters(resetState);
    setAppliedFilters(resetState);
  };

  const totalExceptionsCount = (analytics.exceptionSummary || []).reduce(
    (sum, item) => sum + Number(item.count || 0),
    0
  );

  const handleExport = () => {
    const sponsorRows = analytics.topSponsors || [];
    if (sponsorRows.length === 0) {
      showToast('info', 'No analytics data available to export.');
      return;
    }
    try {
      const headers = [
        'Sponsor ID',
        'Sponsor Name',
        'Direct Referrals (Level 1)',
        'Level 2 Members',
        'Activated Referrals',
        'Activation Rate',
        'Joined Date',
      ];
      const rows = [
        headers.join(','),
        ...sponsorRows.map((s) =>
          [
            `"${s.id}"`,
            `"${s.name}"`,
            s.direct,
            s.level2,
            s.activated,
            `"${s.rate}"`,
            `"${s.period}"`,
          ].join(',')
        ),
      ];
      const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `referral_analytics_${exportFormat.toLowerCase()}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      showToast('success', 'Referral analytics CSV exported successfully.');
    } catch {
      showToast('error', 'Failed to export referral analytics CSV.');
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Top Header + Breadcrumbs + Export */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Referral Analytics
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Analyze platform-wide referral growth and performance.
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
            <span className="text-indigo-600 font-bold">Referral Analytics</span>
          </nav>

          {/* Export | Format Split Control */}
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

      {/* Row 1: Filters Card */}
      <form
        onSubmit={handleApplyFilters}
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          {/* Date Range */}
          <div className="sm:col-span-2 lg:col-span-4 xl:col-span-3 min-w-0">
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

          {/* Referral Level */}
          <div className="lg:col-span-4 xl:col-span-2 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Referral Level
            </label>
            <CustomSelect
              value={draftFilters.level}
              onChange={(val) => setDraftFilters((prev) => ({ ...prev, level: val }))}
              options={[
                { value: 'all', label: 'All Levels' },
                { value: '1', label: 'Level 1 (Direct)' },
                { value: '2', label: 'Level 2 (Indirect)' },
              ]}
              buttonClassName="w-full h-11 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl px-3 text-[12px] font-bold text-slate-700 shadow-2xs"
            />
          </div>

          {/* Account Status */}
          <div className="lg:col-span-4 xl:col-span-2 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1 whitespace-nowrap">
              Account Status
            </label>
            <CustomSelect
              value={draftFilters.status}
              onChange={(val) => setDraftFilters((prev) => ({ ...prev, status: val }))}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' },
                { value: 'Pending KYC', label: 'Pending KYC' },
              ]}
              buttonClassName="w-full h-11 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl px-3 text-[12px] font-bold text-slate-700 shadow-2xs"
            />
          </div>

          {/* Sponsor Search */}
          <div className="sm:col-span-2 lg:col-span-8 xl:col-span-3 min-w-0">
            <label className="block text-[11.5px] font-bold text-slate-600 mb-1">
              Sponsor
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.sponsor}
                onChange={(e) =>
                  setDraftFilters((prev) => ({ ...prev, sponsor: e.target.value }))
                }
                placeholder="Search by User ID or name"
                className="w-full h-11 bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-8 pr-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all shadow-2xs"
              />
            </div>
          </div>

          {/* Apply & Reset Buttons */}
          <div className="sm:col-span-2 lg:col-span-4 xl:col-span-2 min-w-0 flex items-center gap-2">
            <button
              type="submit"
              disabled={loadingAnalytics}
              className="flex-1 min-w-0 h-11 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white text-[12px] font-bold shadow-sm shadow-indigo-600/20 hover:shadow-md hover:shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-60"
            >
              {loadingAnalytics ? '...' : 'Apply'}
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="flex-1 min-w-0 h-11 px-2.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-600 active:scale-98 text-slate-700 text-[12px] font-bold shadow-2xs transition-all cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      </form>

      {/* Row 2 & 3: 8 KPI Stat Cards */}
      <ReferralAnalyticsStats kpis={analytics.kpis} exceptionCount={totalExceptionsCount} />

      {/* Row 4: 3 Equal-Height Analytics Charts */}
      <ReferralAnalyticsCharts kpis={analytics.kpis} trend={analytics.trend} />

      {/* Row 5: Top Performing Sponsors + Referral Exceptions */}
      <ReferralAnalyticsTables
        sponsors={analytics.topSponsors}
        exceptions={analytics.exceptionSummary}
        onViewSponsor={(row) => setPreviewModal({ kind: 'sponsor', data: row })}
        onViewException={(row) => setPreviewModal({ kind: 'exception', data: row })}
      />

      {/* Preview Modal */}
      <ReferralAnalyticsPreviewModal
        previewModal={previewModal}
        onClose={() => setPreviewModal(null)}
        onNavigate={(target) => {
          if (previewModal?.kind === 'sponsor' && previewModal.data?.id) {
            navigate(`${target}?memberId=${encodeURIComponent(previewModal.data.id)}`);
          } else {
            navigate(target);
          }
        }}
      />
      <AdminToastPortal toast={toast} onClose={dismissToast} />
    </div>
  );
}
