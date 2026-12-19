import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  FileText,
  HelpCircle,
  Megaphone,
  X,
  Search,
  Eye,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';
import { isDateWithinRange } from '../../utils/dateFilterUtils';

const TYPE_OPTIONS = [
  { label: 'All Types', value: 'all' },
  { label: 'Website Content', value: 'Website Content' },
  { label: 'Legal Document', value: 'Legal Document' },
  { label: 'FAQ', value: 'FAQ' },
  { label: 'Announcement', value: 'Announcement' },
];

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Published', value: 'Published' },
  { label: 'Draft', value: 'Draft' },
  { label: 'Pending Approval', value: 'Pending Approval' },
  { label: 'Archived', value: 'Archived' },
];

const TYPE_PILLS = {
  'Website Content': {
    cls: 'bg-violet-50 text-violet-700 border-violet-200/70',
    Icon: FileText,
  },
  'Legal Document': {
    cls: 'bg-sky-50 text-sky-700 border-sky-200/70',
    Icon: FileText,
  },
  FAQ: {
    cls: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Icon: HelpCircle,
  },
  Announcement: {
    cls: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    Icon: Megaphone,
  },
};

const STATUS_PILLS = {
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
  'Pending Approval': 'bg-amber-50 text-amber-700 border-amber-200/70',
  Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

export default function RecentContentUpdatesModal({
  isOpen,
  onClose,
  updates = [],
  onSelectUpdate,
  disableEsc = false,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRangeFilter, setDateRangeFilter] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    if (isOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.paddingRight = '';
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.paddingRight = '';
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || disableEsc) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, disableEsc, onClose]);

  const normalizedUpdates = useMemo(
    () =>
      updates.map((upd) => ({
        ...upd,
        resolvedCategory:
          upd.category || (upd.iconType === 'faq' ? 'FAQ' : 'Website Content'),
      })),
    [updates]
  );

  const filteredUpdates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return normalizedUpdates.filter((upd) => {
      if (q) {
        const hay = `${upd.title} ${upd.actor} ${upd.resolvedCategory}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (typeFilter !== 'all' && upd.resolvedCategory !== typeFilter) {
        return false;
      }
      if (statusFilter !== 'all' && upd.status !== statusFilter) {
        return false;
      }
      if (dateRangeFilter && !isDateWithinRange(upd.timestamp, dateRangeFilter)) {
        return false;
      }
      return true;
    });
  }, [normalizedUpdates, searchQuery, typeFilter, statusFilter, dateRangeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUpdates.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const currentRecords = filteredUpdates.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage
  );

  const visiblePages = (() => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, safePage - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  })();

  if (!isOpen || typeof document === 'undefined') return null;

  const renderTypeBadge = (category) => {
    const cfg = TYPE_PILLS[category] || TYPE_PILLS['Website Content'];
    const Icon = cfg.Icon;
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${cfg.cls}`}
      >
        <Icon className="w-3 h-3 shrink-0" />
        <span>{category}</span>
      </span>
    );
  };

  const renderStatusBadge = (status) => {
    const cls = STATUS_PILLS[status] || STATUS_PILLS.Published;
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${cls}`}
      >
        {status}
      </span>
    );
  };

  const startIndex = filteredUpdates.length === 0 ? 0 : (safePage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(safePage * itemsPerPage, filteredUpdates.length);

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="w-full h-[90vh] md:h-[620px] lg:h-[670px] md:max-h-[92vh] md:max-w-5xl bg-white rounded-t-3xl md:rounded-[24px] flex flex-col shadow-2xl relative mt-auto md:mt-0 overflow-hidden modal-slide-up md:modal-fade-in border border-slate-200/90 z-10">
        {/* Mobile Drag Handle */}
        <div
          onClick={onClose}
          className="w-full flex justify-center pt-3 pb-1 md:hidden bg-white shrink-0 cursor-pointer"
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* Compact Header */}
        <div className="flex items-center justify-between px-4 md:px-5 py-2 md:py-2.5 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100/80 flex items-center justify-center text-indigo-600 shrink-0">
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
            </div>
            <h2 className="text-[14.5px] md:text-[15px] font-bold text-slate-900 truncate">
              Recent Updates
            </h2>
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline truncate">
              • Complete timeline of website content, legal documents and FAQ changes.
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700 cursor-pointer shrink-0"
            title="Close"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 min-h-0 flex flex-col p-3 md:p-4 gap-2.5 sm:gap-3 bg-white overflow-hidden">
          {/* Filters Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 shrink-0">
            <div className="flex-1 min-w-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by title or updated by..."
                  className="w-full h-9.5 pl-8.5 pr-3 bg-white border border-slate-200 rounded-xl text-[12px] font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all shadow-2xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
              <div className="w-full sm:w-[148px]">
                <CustomSelect
                  options={TYPE_OPTIONS}
                  value={typeFilter}
                  onChange={(val) => {
                    setTypeFilter(val);
                    setCurrentPage(1);
                  }}
                  buttonClassName="w-full h-9.5 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
                  textClassName="text-[12px] font-bold text-slate-800"
                  iconClassName="w-3.5 h-3.5 text-slate-400"
                />
              </div>

              <div className="w-full sm:w-[142px]">
                <CustomSelect
                  options={STATUS_OPTIONS}
                  value={statusFilter}
                  onChange={(val) => {
                    setStatusFilter(val);
                    setCurrentPage(1);
                  }}
                  buttonClassName="w-full h-9.5 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
                  textClassName="text-[12px] font-bold text-slate-800"
                  iconClassName="w-3.5 h-3.5 text-slate-400"
                />
              </div>

              <div className="col-span-2 sm:w-[185px]">
                <DateRangePicker
                  variant="modal"
                  value={dateRangeFilter}
                  onChange={(val) => {
                    setDateRangeFilter(val);
                    setCurrentPage(1);
                  }}
                  placeholder="Select Date Range"
                  className="w-full [&>div]:h-9.5"
                />
              </div>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:flex flex-col flex-1 min-h-0 border border-slate-200/80 rounded-xl overflow-hidden shadow-2xs bg-white">
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse text-[12px] min-w-[780px]">
                <thead className="sticky top-0 z-10 bg-slate-50/95 border-b border-slate-200/80 backdrop-blur-xs">
                  <tr className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                    <th className="py-2.5 pl-4 pr-2 w-12 text-center">#</th>
                    <th className="py-2.5 px-3">Title</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Updated By</th>
                    <th className="py-2.5 px-3">Updated On</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 pl-2 pr-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-100/30">
                  {currentRecords.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-semibold">
                        No updates found matching your filters.
                      </td>
                    </tr>
                  ) : (
                    currentRecords.map((upd, idx) => (
                      <tr
                        key={upd.id}
                        onClick={() => onSelectUpdate?.(upd)}
                        className="group border-b border-indigo-100/30 hover:bg-indigo-50/30 hover:shadow-xs transition-all duration-200 cursor-pointer"
                      >
                        <td className="py-2.5 pl-4 pr-2 text-center font-bold text-slate-600 tabular-nums">
                          {(safePage - 1) * itemsPerPage + idx + 1}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                          {upd.title}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {renderTypeBadge(upd.resolvedCategory)}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap">
                          {upd.actor}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-600 whitespace-nowrap">
                          {upd.timestamp}
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          {renderStatusBadge(upd.status)}
                        </td>
                        <td
                          className="py-2.5 pl-2 pr-4 text-center whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectUpdate?.(upd)}
                            title="View details"
                            aria-label={`View ${upd.title}`}
                            className="p-1.5 rounded-lg text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 transition-all group-hover:scale-105 cursor-pointer inline-flex items-center justify-center"
                          >
                            <Eye className="w-4 h-4 stroke-[2]" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Stacked Cards (< md) */}
          <div className="md:hidden flex-1 min-h-0 overflow-y-auto custom-scrollbar flex flex-col gap-2.5 pr-0.5">
            {currentRecords.length === 0 ? (
              <div className="py-10 text-center text-[12.5px] font-semibold text-slate-400 bg-white rounded-xl border border-slate-200">
                No updates found matching your filters.
              </div>
            ) : (
              currentRecords.map((upd, idx) => (
                <div
                  key={upd.id}
                  onClick={() => onSelectUpdate?.(upd)}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs space-y-2.5 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10.5px] font-bold text-slate-400 block">
                        #{(safePage - 1) * itemsPerPage + idx + 1}
                      </span>
                      <h4 className="text-[13px] font-black text-slate-900 leading-snug">
                        {upd.title}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectUpdate?.(upd);
                      }}
                      className="p-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 text-indigo-600 shrink-0 cursor-pointer"
                      title="View details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    {renderTypeBadge(upd.resolvedCategory)}
                    {renderStatusBadge(upd.status)}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500 font-medium">
                    <span>{upd.actor}</span>
                    <span>{upd.timestamp}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer Pagination */}
        <div className="px-4 md:px-5 py-2.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white shrink-0">
          <span className="text-[11.5px] font-semibold text-slate-500 text-center sm:text-left">
            Showing {startIndex} to {endIndex} of {filteredUpdates.length} updates
          </span>

          <div className="flex items-center justify-center sm:justify-end gap-1 flex-wrap self-center sm:self-auto">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage(1)}
              className="w-7.5 h-7.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="First page"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-7.5 h-7.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {visiblePages.map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`w-7.5 h-7.5 rounded-lg text-[11.5px] font-bold flex items-center justify-center transition-all cursor-pointer ${
                  safePage === pageNum
                    ? 'bg-indigo-600 text-white shadow-2xs font-black'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="w-7.5 h-7.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(totalPages)}
              className="w-7.5 h-7.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="Last page"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
