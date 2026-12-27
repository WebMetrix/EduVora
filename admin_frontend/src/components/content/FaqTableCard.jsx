import React from 'react';
import {
  Search,
  RotateCw,
  Plus,
  Eye,
  Pencil,
  Copy,
  Trash2,
  User,
  Layers,
  CreditCard,
  GitFork,
  Coins,
  FileText,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  BookOpen,
  Wallet,
  Users,
  ShieldCheck,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

const DEFAULT_CATEGORIES = [
  'Courses',
  'Wallet & Payouts',
  'Network & Referrals',
  'Account & KYC',
];

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Published', value: 'Published' },
  { label: 'Draft', value: 'Draft' },
  { label: 'Archived', value: 'Archived' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10 / page', value: '10' },
  { label: '20 / page', value: '20' },
  { label: '50 / page', value: '50' },
];

const CATEGORY_BADGES = {
  Courses: {
    cls: 'bg-sky-50 text-sky-700 border-sky-200/70',
    Icon: BookOpen,
  },
  'Wallet & Payouts': {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Icon: Wallet,
  },
  'Network & Referrals': {
    cls: 'bg-violet-50 text-violet-700 border-violet-200/70',
    Icon: Users,
  },
  'Account & KYC': {
    cls: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    Icon: ShieldCheck,
  },
  Account: {
    cls: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    Icon: User,
  },
  Packages: {
    cls: 'bg-sky-50 text-sky-700 border-sky-200/70',
    Icon: Layers,
  },
  Payments: {
    cls: 'bg-amber-50 text-amber-700 border-amber-200/70',
    Icon: CreditCard,
  },
  Referrals: {
    cls: 'bg-violet-50 text-violet-700 border-violet-200/70',
    Icon: GitFork,
  },
  Wallet: {
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Icon: Coins,
  },
  Others: {
    cls: 'bg-slate-100 text-slate-700 border-slate-200/80',
    Icon: FileText,
  },
};

const STATUS_BADGES = {
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
  Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

function formatFaqDate(value) {
  if (!value || value === '-') return '—';
  const raw = String(value).trim();
  if (!/^\d{4}-\d{2}-\d{2}(?:[T\s]\d{2}:\d{2})/.test(raw)) return raw;
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return raw;
  return dt.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export default function FaqTableCard({
  faqs = [],
  categories = [],
  totalRecords = 0,
  searchQuery = '',
  categoryFilter = 'all',
  statusFilter = 'all',
  selectedIds = [],
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onReset,
  onOpenCreate,
  onToggleSelect,
  onToggleSelectAll,
  onView,
  onEdit,
  onDuplicate,
  onDelete,
  pageSize = 10,
  onPageSizeChange,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
}) {
  const categoryList = categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  const categoryOptions = [
    { label: 'All Categories', value: 'all' },
    ...categoryList.map((c) => ({ label: c, value: c })),
  ];

  const allVisibleSelected =
    faqs.length > 0 && faqs.every((f) => selectedIds.includes(f.id));

  const visiblePages = (() => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  })();

  const renderCategoryBadge = (category) => {
    const cfg = CATEGORY_BADGES[category] || CATEGORY_BADGES.Others;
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
    const cls = STATUS_BADGES[status] || STATUS_BADGES.Published;
    return (
      <span
        className={`inline-flex items-center justify-center px-3 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${cls}`}
      >
        {status}
      </span>
    );
  };

  const startIndex = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, totalRecords);

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Toolbar Row */}
      <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex-1 min-w-0 lg:max-w-md">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search by question or keyword..."
              className="w-full h-10 bg-white/90 hover:bg-white focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-9 pr-3 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all duration-200 shadow-2xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-nowrap items-center gap-2 shrink-0">
          <div className="w-full sm:w-[148px]">
            <CustomSelect
              options={categoryOptions}
              value={categoryFilter}
              onChange={onCategoryChange}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div className="w-full sm:w-[132px]">
            <CustomSelect
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={onStatusChange}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <button
            type="button"
            onClick={onReset}
            className="h-10 px-3.5 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/60 active:scale-95 text-indigo-700 font-bold text-[12px] shadow-2xs transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onOpenCreate}
            className="h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-bold text-[12px] shadow-sm shadow-indigo-600/20 transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add FAQ</span>
          </button>
        </div>
      </div>

      {/* Mobile Selection Strip */}
      {faqs.length > 0 && (
        <div className="relative z-10 md:hidden px-4 pt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleSelectAll}
            className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 text-[11px] font-bold transition-colors cursor-pointer"
          >
            {allVisibleSelected ? 'Deselect all' : 'Select all'}
          </button>
          {selectedIds.length > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[11px] font-bold">
              {selectedIds.length} selected
            </span>
          )}
        </div>
      )}

      {/* Empty State */}
      {faqs.length === 0 ? (
        <div className="relative z-10 py-14 text-center flex flex-col items-center gap-2 text-slate-400">
          <HelpCircle className="w-8 h-8 text-slate-300" />
          <p className="text-[13px] font-bold text-slate-600">
            No FAQs matched your search or selected filters
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[880px]">
              <thead>
                <tr className="border-b border-slate-100/90 bg-slate-50/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pl-5 pr-2 w-10">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={onToggleSelectAll}
                      aria-label="Select all visible FAQs"
                      className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                    />
                  </th>
                  <th className="py-3 px-2 w-12 text-center">#</th>
                  <th className="py-3 px-3">Question (FAQ)</th>
                  <th className="py-3 px-3 text-center">Category</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 px-3">Last Updated</th>
                  <th className="py-3 pl-3 pr-5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80 text-[12.5px]">
                {faqs.map((faq, idx) => {
                  const isChecked = selectedIds.includes(faq.id);
                  const rowNum = (currentPage - 1) * pageSize + idx + 1;
                  return (
                    <tr
                      key={faq.id}
                      onClick={() => onView?.(faq)}
                      className={`group/row border-b border-indigo-100/30 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer ${
                        isChecked ? 'bg-indigo-50/45' : ''
                      }`}
                    >
                      <td className="py-3 pl-5 pr-2" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSelect?.(faq.id)}
                          aria-label={`Select FAQ ${faq.question}`}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                        />
                      </td>
                      <td className="py-3 px-2 text-center font-bold text-slate-600 tabular-nums">
                        {rowNum}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900 group-hover/row:text-indigo-700 transition-colors">
                        {faq.question}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {renderCategoryBadge(faq.category)}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {renderStatusBadge(faq.status)}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-600 whitespace-nowrap">
                        {formatFaqDate(faq.lastUpdated)}
                      </td>
                      <td
                        className="py-3 pl-3 pr-5 text-center whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onView?.(faq)}
                            title="View FAQ"
                            aria-label={`View ${faq.question}`}
                            className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4 stroke-[2]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit?.(faq)}
                            title="Edit FAQ"
                            aria-label={`Edit ${faq.question}`}
                            className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4 stroke-[2]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicate?.(faq)}
                            title="Duplicate FAQ"
                            aria-label={`Duplicate ${faq.question}`}
                            className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                          >
                            <Copy className="w-4 h-4 stroke-[2]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete?.(faq)}
                            title="Delete FAQ"
                            aria-label={`Delete ${faq.question}`}
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 hover:text-rose-700 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4 stroke-[2]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card View (< md) */}
          <div className="relative z-10 md:hidden p-3 space-y-2.5">
            {faqs.map((faq, idx) => {
              const isChecked = selectedIds.includes(faq.id);
              const rowNum = (currentPage - 1) * pageSize + idx + 1;
              return (
                <div
                  key={faq.id}
                  onClick={() => onView?.(faq)}
                  className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer space-y-2.5 ${
                    isChecked
                      ? 'bg-indigo-50/70 border-indigo-300 shadow-xs'
                      : 'bg-white/95 border-slate-200/80 hover:border-indigo-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="pt-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSelect?.(faq.id)}
                          aria-label={`Select FAQ ${faq.question}`}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 accent-indigo-600 cursor-pointer"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10.5px] font-bold text-slate-400 block">
                          #{rowNum} • {faq.id}
                        </span>
                        <h4 className="text-[13px] font-black text-slate-900 leading-snug">
                          {faq.question}
                        </h4>
                      </div>
                    </div>

                    {renderStatusBadge(faq.status)}
                  </div>

                  <div
                    className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100/90 flex-wrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {renderCategoryBadge(faq.category)}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onView?.(faq)}
                        className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
                        title="View FAQ"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit?.(faq)}
                        className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
                        title="Edit FAQ"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate?.(faq)}
                        className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
                        title="Duplicate FAQ"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete?.(faq)}
                        className="p-1.5 rounded-lg border border-rose-100 bg-rose-50/70 text-rose-500 cursor-pointer"
                        title="Delete FAQ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[10.5px] text-slate-400 font-medium">
                    Last Updated: {formatFaqDate(faq.lastUpdated)}
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Footer Pagination */}
      <div className="relative z-10 px-4 sm:px-5 py-3 sm:py-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-slate-50/40">
        <span className="text-[11.5px] sm:text-[12px] text-slate-500 font-semibold">
          Showing {startIndex} – {endIndex} of {totalRecords.toLocaleString('en-IN')} FAQs
        </span>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto flex-wrap">
          <div className="flex items-center gap-1">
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

          <CustomSelect
            options={PAGE_SIZE_OPTIONS}
            value={String(pageSize)}
            onChange={(val) => onPageSizeChange?.(Number(val))}
            buttonClassName="h-8 flex items-center justify-between gap-1.5 px-2.5 bg-white border border-slate-200 rounded-xl shadow-2xs"
            textClassName="text-[11.5px] font-bold text-slate-700"
            iconClassName="w-3 h-3 text-slate-400"
          />
        </div>
      </div>
    </div>
  );
}
