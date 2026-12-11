import React, { useMemo } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';

export default function KycFiltersCard({
  filters,
  kycStatuses = [],
  identityTypes = [],
  onChange,
  onApply,
  onReset,
}) {
  const statusOptions = useMemo(
    () => [
      { label: 'All Status', value: 'all' },
      ...(kycStatuses.length
        ? kycStatuses.map((s) => ({
            label: s.name === 'Verified' ? 'Approved' : s.name,
            value: String(s.id),
          }))
        : [
            { label: 'Pending', value: '1' },
            { label: 'Approved', value: '2' },
            { label: 'Rejected', value: '3' },
          ]),
    ],
    [kycStatuses]
  );

  const proofTypeOptions = useMemo(
    () => [
      { label: 'All Types', value: 'all' },
      ...identityTypes.map((t) => ({
        label: t.name,
        value: String(t.id),
      })),
    ],
    [identityTypes]
  );

  return (
    <form
      onSubmit={onApply}
      className="relative rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 lg:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.10)] hover:border-indigo-300 transition-all duration-300"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        {/* Search */}
        <div className="sm:col-span-2 lg:col-span-3">
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Search
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onChange('search', e.target.value)}
              placeholder="Name, email, user ID, app ID..."
              className="w-full h-10 bg-white/85 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-9 pr-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all shadow-2xs"
            />
          </div>
        </div>

        {/* KYC Status */}
        <div className="lg:col-span-2">
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            KYC Status
          </label>
          <CustomSelect
            options={statusOptions}
            value={String(filters.statusId || 'all')}
            onChange={(val) => onChange('statusId', val)}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-800"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        {/* Identity Proof Type */}
        <div className="lg:col-span-2">
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Identity Proof Type
          </label>
          <CustomSelect
            options={proofTypeOptions}
            value={String(filters.proofTypeId || 'all')}
            onChange={(val) => onChange('proofTypeId', val)}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-800"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        {/* Date Range */}
        <div className="lg:col-span-3">
          <label className="block text-[11px] font-bold text-slate-700 mb-1">
            Submission Date
          </label>
          <DateRangePicker
            variant="modal"
            value={filters.dateRange}
            onChange={(val) => onChange('dateRange', val)}
            placeholder="All Time"
            className="w-full"
          />
        </div>

        {/* Action Buttons */}
        <div className="sm:col-span-2 lg:col-span-2 flex items-center gap-2">
          <button
            type="submit"
            className="flex-1 h-10 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[12px] shadow-sm shadow-indigo-600/20 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="flex-1 h-10 px-3 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 active:scale-95 text-slate-600 hover:text-indigo-600 font-bold text-[12px] shadow-2xs transition-all inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </form>
  );
}
