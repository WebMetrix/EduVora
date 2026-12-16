import React from 'react';
import { Search } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';

const ACTION_TYPE_OPTIONS = [
  { label: 'All Types', value: 'all' },
  { label: 'Credit', value: 'Credit' },
  { label: 'Debit', value: 'Debit' },
];

export default function WalletAuditFiltersCard({
  filters,
  sourceOptions = [],
  actorOptions = [],
  onChange,
  onApply,
  onClear,
}) {
  return (
    <form
      onSubmit={onApply}
      className="relative z-20 rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 lg:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.10)] hover:border-indigo-300 transition-all duration-300"
    >
      <div className="space-y-3">
        {/* Row 1: Search, Action Type, Wallet Source, Performed By */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3.5">
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => onChange('search', e.target.value)}
                placeholder="Search by Member ID, Name, Adjustment ID or Remarks"
                className="w-full h-10 bg-white/85 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-9 pr-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all duration-200 shadow-2xs"
              />
            </div>
          </div>

          <div className="lg:col-span-3">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Action Type
            </label>
            <CustomSelect
              options={ACTION_TYPE_OPTIONS}
              value={filters.actionType || 'all'}
              onChange={(val) => onChange('actionType', val)}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Wallet Source
            </label>
            <CustomSelect
              options={sourceOptions}
              value={filters.walletSource || 'all'}
              onChange={(val) => onChange('walletSource', val)}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Performed By
            </label>
            <CustomSelect
              options={actorOptions}
              value={filters.performedBy || 'all'}
              onChange={(val) => onChange('performedBy', val)}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>
        </div>

        {/* Row 2: Date Range, Amount Range (₹) & Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3.5 items-end pt-2 border-t border-slate-100/80">
          <div className="lg:col-span-4">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Date Range
            </label>
            <DateRangePicker
              variant="modal"
              value={filters.dateRange}
              onChange={(val) => onChange('dateRange', val)}
              placeholder="From date → To date"
              className="w-full [&>div]:h-10"
            />
          </div>

          <div className="lg:col-span-4">
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Amount Range (₹)
            </label>
            <div className="h-10 flex items-center bg-white/85 hover:bg-white focus-within:bg-white border border-slate-200/90 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 rounded-xl px-2.5 shadow-2xs transition-all">
              <input
                type="number"
                min="0"
                step="0.01"
                value={filters.minAmount}
                onChange={(e) => onChange('minAmount', e.target.value)}
                placeholder="Min amount"
                aria-label="Minimum amount"
                className="w-full min-w-0 bg-transparent text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none text-center sm:text-left"
              />
              <span className="text-slate-400 font-bold text-[12px] px-1.5 shrink-0">→</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={filters.maxAmount}
                onChange={(e) => onChange('maxAmount', e.target.value)}
                placeholder="Max amount"
                aria-label="Maximum amount"
                className="w-full min-w-0 bg-transparent text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none text-center sm:text-left"
              />
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-4 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2 w-full">
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[12px] shadow-sm shadow-indigo-600/20 transition-all inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
            >
              Apply Filters
            </button>
            <button
              type="button"
              onClick={onClear}
              className="h-10 px-3.5 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 active:scale-95 text-slate-600 hover:text-indigo-600 font-bold text-[12px] shadow-2xs transition-all inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
