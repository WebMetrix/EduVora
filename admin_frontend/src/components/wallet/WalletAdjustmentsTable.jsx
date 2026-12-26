import React from 'react';
import {
  Eye,
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  PlusCircle,
  SlidersHorizontal,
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

const SOURCE_PILLS = {
  Admin: 'bg-violet-50 text-violet-700 border-violet-200/70',
  Campaign: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  Support: 'bg-sky-50 text-sky-700 border-sky-200/70',
  'System Correction': 'bg-amber-50 text-amber-700 border-amber-200/70',
};

const STATUS_PILLS = {
  Completed: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dot: 'bg-emerald-500',
  },
  Pending: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80',
    dot: 'bg-amber-500',
  },
};

export default function WalletAdjustmentsTable({
  adjustments = [],
  totalRecords = 0,
  displayTotalCount = 0,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  onSelectAdjustment,
  onOpenCreate,
  pageSize = 10,
  onPageSizeChange,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  onExport,
  exporting = false,
}) {
  const allVisibleSelected =
    adjustments.length > 0 &&
    adjustments.every((a) => selectedIds.includes(a.adjustmentId));

  const visiblePages = (() => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  })();

  const renderTypePill = (type) => {
    const isCredit = type === 'Credit';
    const Icon = isCredit ? ArrowUp : ArrowDown;
    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${
          isCredit
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
            : 'bg-rose-50 text-rose-600 border-rose-200/70'
        }`}
      >
        <Icon className="w-3 h-3" />
        <span>{type}</span>
      </span>
    );
  };

  const renderSourcePill = (src) => {
    const cls = SOURCE_PILLS[src] || SOURCE_PILLS.Admin;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${cls}`}
      >
        {src}
      </span>
    );
  };

  const renderStatusPill = (status) => {
    const cfg = STATUS_PILLS[status] || STATUS_PILLS.Completed;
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
      <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span>Wallet Adjustments</span>
            <span className="text-[13.5px] sm:text-[15px] text-slate-500 font-bold">
              ({displayTotalCount.toLocaleString('en-IN')})
            </span>
          </h3>
          {selectedIds.length > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[11px] font-bold">
              {selectedIds.length} selected
            </span>
          )}
          {adjustments.length > 0 && (
            <button
              type="button"
              onClick={onToggleSelectAll}
              className="md:hidden px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 text-[11px] font-bold transition-colors cursor-pointer"
            >
              {allVisibleSelected ? 'Deselect all' : 'Select all'}
            </button>
          )}
        </div>

        <div className="flex flex-col sm:items-end gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={onOpenCreate}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[12px] shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Create Adjustment</span>
          </button>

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
      </div>

      {/* Empty State */}
      {adjustments.length === 0 ? (
        <div className="relative z-10 py-14 text-center flex flex-col items-center gap-2 text-slate-400">
          <SlidersHorizontal className="w-8 h-8 text-slate-300" />
          <p className="text-[13px] font-bold text-slate-600">
            No wallet adjustments matched your filters
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[1040px]">
              <thead>
                <tr className="border-b border-slate-100/90 bg-slate-50/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pl-5 pr-2 w-10">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={onToggleSelectAll}
                      aria-label="Select all visible wallet adjustments"
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                    />
                  </th>
                  <th className="py-3 px-2.5">Adjustment ID</th>
                  <th className="py-3 px-2.5">Member ID</th>
                  <th className="py-3 px-3">Member Name</th>
                  <th className="py-3 px-2.5">Adjustment Type</th>
                  <th className="py-3 px-2.5">Amount</th>
                  <th className="py-3 px-2.5">Wallet Source</th>
                  <th className="py-3 px-2.5">Reason / Remarks</th>
                  <th className="py-3 px-2.5">Adjusted By</th>
                  <th className="py-3 px-2.5">Adjusted On</th>
                  <th className="py-3 px-2.5 text-center">Status</th>
                  <th className="py-3 pl-2.5 pr-5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80 text-[12px]">
                {adjustments.map((adj) => {
                  const isChecked = selectedIds.includes(adj.adjustmentId);
                  const isCredit = adj.adjustmentType === 'Credit';
                  return (
                    <tr
                      key={adj.adjustmentId}
                      onClick={() => onSelectAdjustment?.(adj)}
                      className={`group/row border-b border-indigo-100/30 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer ${
                        isChecked ? 'bg-indigo-50/45' : ''
                      }`}
                    >
                      <td className="py-2.5 pl-5 pr-2" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSelect?.(adj.adjustmentId)}
                          aria-label={`Select ${adj.adjustmentId}`}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                        />
                      </td>
                      <td className="py-2.5 px-2.5 font-extrabold text-slate-800 whitespace-nowrap group-hover/row:text-indigo-600 transition-colors">
                        {adj.adjustmentId}
                      </td>
                      <td className="py-2.5 px-2.5 font-bold text-slate-700 whitespace-nowrap">
                        {adj.memberId}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-full border font-extrabold text-[10.5px] flex items-center justify-center shrink-0 group-hover/row:scale-105 transition-transform ${adj.avatarBg}`}
                          >
                            {adj.initials}
                          </div>
                          <span className="font-bold text-slate-900">{adj.memberName}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 whitespace-nowrap">
                        {renderTypePill(adj.adjustmentType)}
                      </td>
                      <td
                        className={`py-2.5 px-2.5 font-bold whitespace-nowrap tabular-nums ${
                          isCredit ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                      >
                        {isCredit ? '+ ' : '- '}
                        {formatINR(adj.amount)}
                      </td>
                      <td className="py-2.5 px-2.5 whitespace-nowrap">
                        {renderSourcePill(adj.walletSource)}
                      </td>
                      <td className="py-2.5 px-2.5 font-medium text-slate-700">
                        {adj.reason}
                      </td>
                      <td className="py-2.5 px-2.5 font-semibold text-slate-700 whitespace-nowrap">
                        {adj.adjustedBy}
                      </td>
                      <td className="py-2.5 px-2.5 font-medium text-slate-600 whitespace-nowrap">
                        {adj.adjustedOn}
                      </td>
                      <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                        {renderStatusPill(adj.status)}
                      </td>
                      <td
                        className="py-2.5 pl-2.5 pr-5 text-center whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectAdjustment?.(adj)}
                          className="p-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 shadow-2xs transition-all cursor-pointer inline-flex items-center justify-center"
                          title="View adjustment details"
                          aria-label={`View adjustment details for ${adj.adjustmentId}`}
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
            {adjustments.map((adj) => {
              const isChecked = selectedIds.includes(adj.adjustmentId);
              const isCredit = adj.adjustmentType === 'Credit';
              return (
                <div
                  key={adj.adjustmentId}
                  onClick={() => onSelectAdjustment?.(adj)}
                  className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer space-y-2.5 ${
                    isChecked
                      ? 'bg-indigo-50/70 border-indigo-300 shadow-xs'
                      : 'bg-white/90 border-slate-200/80 hover:border-indigo-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSelect?.(adj.adjustmentId)}
                          aria-label={`Select ${adj.adjustmentId}`}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 accent-indigo-600 cursor-pointer"
                        />
                      </div>
                      <div
                        className={`w-9 h-9 rounded-full border font-extrabold text-[11px] flex items-center justify-center shrink-0 ${adj.avatarBg}`}
                      >
                        {adj.initials}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-[13px] font-black text-slate-900 leading-tight truncate">
                          {adj.memberName}
                        </h4>
                        <p className="text-[11px] font-bold text-slate-400 mt-0.5">
                          {adj.adjustmentId} • {adj.memberId}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectAdjustment?.(adj);
                      }}
                      className="p-2 rounded-xl border border-indigo-200 bg-indigo-50/80 text-indigo-600 shrink-0 cursor-pointer"
                      title="View adjustment details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[12px] font-medium text-slate-700 leading-snug">
                    {adj.reason}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100/90 text-[12px] flex-wrap">
                    <div className="flex items-center gap-1.5">
                      {renderTypePill(adj.adjustmentType)}
                      {renderSourcePill(adj.walletSource)}
                    </div>
                    <span
                      className={`font-black tabular-nums ${
                        isCredit ? 'text-emerald-600' : 'text-rose-500'
                      }`}
                    >
                      {isCredit ? '+ ' : '- '}
                      {formatINR(adj.amount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100/90 text-[10.5px] text-slate-500 font-medium">
                    <span>
                      {adj.adjustedBy} • {adj.adjustedOn}
                    </span>
                    {renderStatusPill(adj.status)}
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
              className={`w-7.5 h-7.5 rounded-lg text-[11.5px] sm:text-[12px] font-bold flex items-center justify-center transition-all cursor-pointer ${
                currentPage === pageNum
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
