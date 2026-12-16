import React from 'react';
import {
  Eye,
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Wallet,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

const PAGE_SIZE_OPTIONS = [
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '50', value: '50' },
];

const formatINR = (num) =>
  `₹ ${Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const STATUS_BADGES = {
  Active: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dot: 'bg-emerald-500',
  },
  Restricted: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dot: 'bg-amber-500',
  },
  Inactive: {
    pill: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dot: 'bg-rose-500',
  },
};

export default function UserWalletsTable({
  wallets = [],
  totalRecords = 0,
  displayTotalCount = 12480,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  onSelectWallet,
  sortDir,
  onToggleSortName,
  pageSize = 10,
  onPageSizeChange,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  onExport,
  exporting = false,
}) {
  const allVisibleSelected =
    wallets.length > 0 && wallets.every((w) => selectedIds.includes(w.memberId));

  const visiblePages = (() => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  })();

  const renderStatusPill = (status) => {
    const cfg = STATUS_BADGES[status] || STATUS_BADGES.Active;
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${cfg.pill}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
        <span>{status}</span>
      </span>
    );
  };

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header Bar */}
      <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>User Wallets</span>
            <span className="text-[13.5px] sm:text-[15px] text-slate-500 font-bold">
              ({displayTotalCount.toLocaleString('en-IN')})
            </span>
          </h3>
          {selectedIds.length > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[11px] font-bold">
              {selectedIds.length} selected
            </span>
          )}
          {wallets.length > 0 && (
            <button
              type="button"
              onClick={onToggleSelectAll}
              className="md:hidden px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 text-[11px] font-bold transition-colors cursor-pointer"
            >
              {allVisibleSelected ? 'Deselect all' : 'Select all'}
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto flex-wrap">
          <div className="flex items-center gap-1.5 shrink-0">
            <CustomSelect
              options={PAGE_SIZE_OPTIONS}
              value={String(pageSize)}
              onChange={(val) => onPageSizeChange?.(Number(val))}
              buttonClassName="h-8.5 flex items-center justify-between gap-1.5 px-2.5 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs"
              textClassName="text-[12px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
            <span className="text-[11.5px] text-slate-500 font-medium">per page</span>
          </div>

          <button
            type="button"
            onClick={onExport}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-700 font-bold text-[12px] shadow-2xs transition-all cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exporting ? 'Exporting...' : 'Export'}</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {wallets.length === 0 ? (
        <div className="relative z-10 py-14 text-center flex flex-col items-center gap-2 text-slate-400">
          <Wallet className="w-8 h-8 text-slate-300" />
          <p className="text-[13px] font-bold text-slate-600">
            No member wallets matched your filters
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[980px]">
              <thead>
                <tr className="border-b border-slate-100/90 bg-slate-50/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pl-5 pr-2 w-10">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={onToggleSelectAll}
                      aria-label="Select all visible user wallets"
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                    />
                  </th>
                  <th className="py-3 px-2.5">Member ID</th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={onToggleSortName}
                      className="inline-flex items-center gap-1 uppercase tracking-wider text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer font-extrabold"
                    >
                      <span>Name</span>
                      <ArrowUpDown
                        className={`w-3 h-3 ${sortDir ? 'text-indigo-600' : 'text-slate-400'}`}
                      />
                    </button>
                  </th>
                  <th className="py-3 px-2.5">Package</th>
                  <th className="py-3 px-2.5">Total Earned</th>
                  <th className="py-3 px-2.5">Available Balance</th>
                  <th className="py-3 px-2.5">On Hold Balance</th>
                  <th className="py-3 px-2.5">Total Balance</th>
                  <th className="py-3 px-2.5 text-center">Wallet Status</th>
                  <th className="py-3 px-2.5">Last Transaction</th>
                  <th className="py-3 pl-2.5 pr-5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80 text-[12px]">
                {wallets.map((w) => {
                  const isChecked = selectedIds.includes(w.memberId);
                  return (
                    <tr
                      key={w.id}
                      onClick={() => onSelectWallet?.(w)}
                      className={`group/row border-b border-indigo-100/30 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer ${isChecked ? 'bg-indigo-50/45' : ''
                        }`}
                    >
                      <td className="py-2.5 pl-5 pr-2" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSelect?.(w.memberId)}
                          aria-label={`Select ${w.name}`}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                        />
                      </td>
                      <td className="py-2.5 px-2.5 font-bold text-slate-800 whitespace-nowrap group-hover/row:text-indigo-600 transition-colors">
                        {w.memberId}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-full border font-extrabold text-[10.5px] flex items-center justify-center shrink-0 group-hover/row:scale-105 transition-transform ${w.avatarBg}`}
                          >
                            {w.initials}
                          </div>
                          <span className="font-bold text-slate-900">{w.name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 font-semibold text-slate-700 whitespace-nowrap">
                        {w.packageName}
                      </td>
                      <td className="py-2.5 px-2.5 font-bold text-slate-800 whitespace-nowrap tabular-nums">
                        {formatINR(w.totalEarned)}
                      </td>
                      <td className="py-2.5 px-2.5 font-bold text-slate-800 whitespace-nowrap tabular-nums">
                        {formatINR(w.availableBalance)}
                      </td>
                      <td className="py-2.5 px-2.5 font-semibold text-slate-700 whitespace-nowrap tabular-nums">
                        {formatINR(w.onHoldBalance)}
                      </td>
                      <td className="py-2.5 px-2.5 font-black text-slate-900 whitespace-nowrap tabular-nums">
                        {formatINR(w.totalBalance)}
                      </td>
                      <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                        {renderStatusPill(w.walletStatus)}
                      </td>
                      <td className="py-2.5 px-2.5 font-medium text-slate-600 whitespace-nowrap">
                        {w.lastTransaction}
                      </td>
                      <td
                        className="py-2.5 pl-2.5 pr-5 text-center whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectWallet?.(w)}
                          className="p-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 shadow-2xs transition-all cursor-pointer inline-flex items-center justify-center"
                          title="View wallet details"
                          aria-label={`View wallet details for ${w.name}`}
                        >
                          <Eye className="w-4 h-4 stroke-[2]" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card View (< md) */}
          <div className="relative z-10 md:hidden p-3 space-y-2.5">
            {wallets.map((w) => {
              const isChecked = selectedIds.includes(w.memberId);
              return (
                <div
                  key={w.id}
                  onClick={() => onSelectWallet?.(w)}
                  className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer space-y-2.5 ${isChecked
                      ? 'bg-indigo-50/70 border-indigo-300 shadow-xs'
                      : 'bg-white/90 border-slate-200/80 hover:border-indigo-300 hover:shadow-md'
                    }`}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSelect?.(w.memberId)}
                          aria-label={`Select ${w.name}`}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 accent-indigo-600 cursor-pointer"
                        />
                      </div>
                      <div
                        className={`w-9 h-9 rounded-full border font-extrabold text-[11px] flex items-center justify-center shrink-0 ${w.avatarBg}`}
                      >
                        {w.initials}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-[13px] font-black text-slate-900 leading-tight truncate">
                          {w.name}
                        </h4>
                        <p className="text-[11px] font-bold text-slate-400 mt-0.5">
                          {w.memberId} • {w.packageName}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectWallet?.(w);
                      }}
                      className="p-2 rounded-xl border border-indigo-200 bg-indigo-50/80 text-indigo-600 shrink-0 cursor-pointer"
                      title="View wallet details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100/90 text-[11.5px]">
                    <div>
                      <span className="text-slate-400 font-medium block">Total Earned</span>
                      <span className="font-bold text-slate-800 tabular-nums">
                        {formatINR(w.totalEarned)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium block">Available Balance</span>
                      <span className="font-bold text-emerald-700 tabular-nums">
                        {formatINR(w.availableBalance)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium block">On Hold Balance</span>
                      <span className="font-semibold text-amber-600 tabular-nums">
                        {formatINR(w.onHoldBalance)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium block">Total Balance</span>
                      <span className="font-black text-slate-900 tabular-nums">
                        {formatINR(w.totalBalance)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100/90">
                    {renderStatusPill(w.walletStatus)}
                    <span className="text-[10.5px] font-medium text-slate-400">
                      {w.lastTransaction}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Footer Pagination */}
      <div className="relative z-10 px-4 sm:px-5 py-3 sm:py-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-slate-50/40">
        <div className="flex items-center gap-2 text-[11.5px] sm:text-[12px] text-slate-500 font-medium">
          <span>Show</span>
          <CustomSelect
            options={PAGE_SIZE_OPTIONS}
            value={String(pageSize)}
            onChange={(val) => onPageSizeChange?.(Number(val))}
            buttonClassName="h-8 flex items-center justify-between gap-1.5 px-2.5 bg-white border border-slate-200 rounded-xl shadow-2xs"
            textClassName="text-[11.5px] font-bold text-slate-700"
            iconClassName="w-3 h-3 text-slate-400"
          />
          <span>entries</span>
          <span className="hidden sm:inline text-slate-400 ml-1">
            ({totalRecords.toLocaleString('en-IN')} matching)
          </span>
        </div>

        <div className="flex items-center gap-1 self-center sm:self-auto flex-wrap justify-center">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange?.(currentPage - 1)}
            className="w-7.5 h-7.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {visiblePages.map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange?.(pageNum)}
              className={`w-7.5 h-7.5 rounded-lg text-[11.5px] sm:text-[12px] font-bold flex items-center justify-center transition-all cursor-pointer ${currentPage === pageNum
                  ? 'bg-indigo-600 text-white shadow-2xs font-black'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange?.(currentPage + 1)}
            className="w-7.5 h-7.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
