import React, { useMemo } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Active', value: '1' },
  { label: 'Inactive', value: '0' },
];

export default function UserFiltersCard({
  filters,
  roles = [],
  packages = [],
  onChange,
  onApply,
  onReset,
}) {
  const roleOptions = useMemo(
    () => [
      { label: 'All Roles', value: 'all' },
      ...roles.map((r) => ({ label: r.name, value: String(r.id) })),
    ],
    [roles]
  );

  const packageOptions = useMemo(
    () => [
      { label: 'All Packages', value: 'all' },
      { label: 'No Package', value: '-1' },
      ...packages.map((p) => ({ label: p.name, value: String(p.id) })),
    ],
    [packages]
  );

  return (
    <form
      onSubmit={onApply}
      className="relative rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 lg:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.10)] hover:border-indigo-300 transition-all duration-300"
    >
      <div className="space-y-3">
        {/* Row 1: Search, Role, Status, Package */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => onChange('search', e.target.value)}
                placeholder="Search name, email, user ID..."
                className="w-full h-10 bg-white/85 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-9 pr-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all duration-200 shadow-2xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              User Role
            </label>
            <CustomSelect
              options={roleOptions}
              value={String(filters.roleId || 'all')}
              onChange={(val) => onChange('roleId', val)}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Account Status
            </label>
            <CustomSelect
              options={STATUS_OPTIONS}
              value={String(filters.statusCode ?? 'all')}
              onChange={(val) => onChange('statusCode', val)}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Package
            </label>
            <CustomSelect
              options={packageOptions}
              value={String(filters.packageId || 'all')}
              onChange={(val) => onChange('packageId', val)}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>
        </div>

        {/* Row 2: Registration Date Range & Search / Reset */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3 items-end pt-1.5 border-t border-slate-100/80">
          <div className="sm:col-span-6 lg:col-span-5">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Registration Date
            </label>
            <DateRangePicker
              variant="modal"
              value={filters.dateRange}
              onChange={(val) => onChange('dateRange', val)}
              placeholder="All Time"
              className="w-full"
            />
          </div>

          <div className="sm:col-span-6 lg:col-span-7 flex items-center justify-end gap-2">
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[12px] shadow-sm shadow-indigo-600/20 transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 active:scale-95 text-slate-600 hover:text-indigo-600 font-bold text-[12px] shadow-2xs transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
