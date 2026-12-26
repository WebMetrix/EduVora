import React from 'react';
import {
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  FileText,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

const PAGE_SIZE_OPTIONS = [
  { label: '10', value: '10' },
  { label: '20', value: '20' },
  { label: '50', value: '50' },
];

const formatDecimal = (num) =>
  Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const SOURCE_PILLS = {
  Admin: 'bg-violet-50 text-violet-700 border-violet-200/70',
  Campaign: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  Support: 'bg-sky-50 text-sky-700 border-sky-200/70',
  'System Correction': 'bg-amber-50 text-amber-700 border-amber-200/70',
  'Commission Engine': 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  'Payout System': 'bg-rose-50 text-rose-700 border-rose-200/70',
  'System Engine': 'bg-slate-100 text-slate-700 border-slate-200/80',
};

export default function WalletAuditTable({
  logs = [],
  totalRecords = 0,
  displayTotalCount = 0,
  onSelectLog,
  pageSize = 10,
  onPageSizeChange,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  onExport,
  exporting = false,
}) {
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

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header Bar */}
      <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-2.5 flex-wrap">
        <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span>Audit History</span>
          <span className="text-[13.5px] sm:text-[15px] text-slate-500 font-bold">
            ({displayTotalCount.toLocaleString('en-IN')})
          </span>
        </h3>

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

      {/* Empty State */}
      {logs.length === 0 ? (
        <div className="relative z-10 py-14 text-center flex flex-col items-center gap-2 text-slate-400">
          <FileText className="w-8 h-8 text-slate-300" />
          <p className="text-[13px] font-bold text-slate-600">
            No wallet audit logs matched your filters
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[1060px]">
              <thead>
                <tr className="border-b border-slate-100/90 bg-slate-50/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pl-5 pr-2.5">Log ID</th>
                  <th className="py-3 px-2.5">Date &amp; Time</th>
                  <th className="py-3 px-2.5">Member ID</th>
                  <th className="py-3 px-3">Member Name</th>
                  <th className="py-3 px-2.5">Action Type</th>
                  <th className="py-3 px-2.5">Wallet Source</th>
                  <th className="py-3 px-2.5 text-right">Amount (₹)</th>
                  <th className="py-3 px-2.5 text-right">Balance Before (₹)</th>
                  <th className="py-3 px-2.5 text-right">Balance After (₹)</th>
                  <th className="py-3 px-2.5">Remarks</th>
                  <th className="py-3 pl-2.5 pr-5">Performed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80 text-[12px]">
                {logs.map((log) => {
                  const isCredit = log.actionType === 'Credit';
                  return (
                    <tr
                      key={log.logId}
                      onClick={() => onSelectLog?.(log)}
                      className="group/row border-b border-indigo-100/30 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer"
                    >
                      <td className="py-3 pl-5 pr-2.5 font-extrabold text-slate-800 whitespace-nowrap group-hover/row:text-indigo-600 transition-colors">
                        {log.logId}
                      </td>
                      <td className="py-3 px-2.5 font-medium text-slate-600 whitespace-nowrap">
                        {log.dateTime}
                      </td>
                      <td className="py-3 px-2.5 font-bold text-slate-700 whitespace-nowrap">
                        {log.memberId}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-full border font-extrabold text-[10.5px] flex items-center justify-center shrink-0 group-hover/row:scale-105 transition-transform ${log.avatarBg}`}
                          >
                            {log.initials}
                          </div>
                          <span className="font-bold text-slate-900">{log.memberName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        {renderTypePill(log.actionType)}
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        {renderSourcePill(log.walletSource)}
                      </td>
                      <td
                        className={`py-3 px-2.5 font-bold text-right whitespace-nowrap tabular-nums ${
                          isCredit ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                      >
                        {isCredit ? '+ ' : '- '}
                        {formatDecimal(log.amount)}
                      </td>
                      <td className="py-3 px-2.5 font-semibold text-slate-700 text-right whitespace-nowrap tabular-nums">
                        {formatDecimal(log.balanceBefore)}
                      </td>
                      <td className="py-3 px-2.5 font-bold text-slate-900 text-right whitespace-nowrap tabular-nums">
                        {formatDecimal(log.balanceAfter)}
                      </td>
                      <td className="py-3 px-2.5 font-medium text-slate-700 max-w-[200px]">
                        <span className="line-clamp-2">{log.remarks}</span>
                      </td>
                      <td className="py-3 pl-2.5 pr-5 font-semibold text-slate-700 whitespace-nowrap">
                        {log.performedBy}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card View (< md) */}
          <div className="relative z-10 md:hidden p-3 space-y-2.5">
            {logs.map((log) => {
              const isCredit = log.actionType === 'Credit';
              return (
                <div
                  key={log.logId}
                  onClick={() => onSelectLog?.(log)}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white/90 shadow-2xs space-y-2.5 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full border font-extrabold text-[11px] flex items-center justify-center shrink-0 ${log.avatarBg}`}
                      >
                        {log.initials}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-[13px] font-black text-slate-900 leading-tight truncate">
                          {log.memberName}
                        </h4>
                        <p className="text-[11px] font-bold text-slate-400 mt-0.5 truncate">
                          {log.logId} • {log.memberId}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {renderTypePill(log.actionType)}
                      {renderSourcePill(log.walletSource)}
                    </div>
                  </div>

                  <p className="text-[12px] font-medium text-slate-700 leading-snug">
                    {log.remarks}
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100/90 text-[11.5px]">
                    <div>
                      <span className="text-slate-400 font-medium block">Balance Before</span>
                      <span className="font-bold text-slate-700 tabular-nums">
                        ₹ {formatDecimal(log.balanceBefore)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 font-medium block">Balance After</span>
                      <span className="font-black text-slate-900 tabular-nums">
                        ₹ {formatDecimal(log.balanceAfter)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100/90 text-[11px]">
                    <span
                      className={`text-[12.5px] font-black tabular-nums ${
                        isCredit ? 'text-emerald-600' : 'text-rose-500'
                      }`}
                    >
                      {isCredit ? '+ ₹ ' : '- ₹ '}
                      {formatDecimal(log.amount)}
                    </span>
                    <span className="text-[10.5px] text-slate-500 font-medium text-right truncate">
                      {log.performedBy} • {log.dateTime}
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
