import React from 'react';
import {
  Globe,
  FileText,
  HelpCircle,
  Megaphone,
  Eye,
  Pencil,
  Copy,
  Trash2,
  BookOpen,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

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

const CATEGORY_PILLS = {
  'Website Content': 'bg-violet-50 text-violet-700 border-violet-200/70',
  'Legal Document': 'bg-sky-50 text-sky-700 border-sky-200/70',
  FAQ: 'bg-amber-50 text-amber-700 border-amber-200/70',
  Announcement: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
};

const STATUS_PILLS = {
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
  'Pending Approval': 'bg-amber-50 text-amber-700 border-amber-200/70',
  Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

const getTypeIcon = (item) => {
  if (item.iconType === 'globe') return Globe;
  if (item.iconType === 'faq' || item.category === 'FAQ') return HelpCircle;
  if (item.iconType === 'announcement' || item.category === 'Announcement') return Megaphone;
  return FileText;
};

export default function ContentSummaryTable({
  items = [],
  typeFilter = 'all',
  statusFilter = 'all',
  onTypeFilterChange,
  onStatusFilterChange,
  onView,
  onEdit,
  onDuplicate,
  onDelete,
}) {
  const renderCategoryPill = (category) => {
    const cls = CATEGORY_PILLS[category] || CATEGORY_PILLS['Website Content'];
    return (
      <span
        className={`inline-flex items-center px-3 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${cls}`}
      >
        {category}
      </span>
    );
  };

  const renderStatusPill = (status) => {
    const cls = STATUS_PILLS[status] || STATUS_PILLS.Published;
    return (
      <span
        className={`inline-flex items-center px-3 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${cls}`}
      >
        {status}
      </span>
    );
  };

  return (
    <div
      id="content-summary-table"
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group"
    >
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header Bar */}
      <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <BookOpen className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[15.5px] sm:text-[17px] font-black text-slate-900 tracking-tight">
            Content &amp; Legal Summary
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 w-full sm:w-auto">
          <div className="w-full sm:w-[150px]">
            <CustomSelect
              options={TYPE_OPTIONS}
              value={typeFilter}
              onChange={onTypeFilterChange}
              buttonClassName="w-full h-9.5 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div className="w-full sm:w-[140px]">
            <CustomSelect
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={onStatusFilterChange}
              buttonClassName="w-full h-9.5 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12px] font-bold text-slate-800"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Empty State */}
      {items.length === 0 ? (
        <div className="relative z-10 py-14 text-center flex flex-col items-center gap-2 text-slate-400">
          <FileText className="w-8 h-8 text-slate-300" />
          <p className="text-[13px] font-bold text-slate-600">
            No content or legal records matched your selected filters
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-slate-100/90 bg-slate-50/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pl-5 pr-2.5 w-14">Type</th>
                  <th className="py-3 px-3">Title</th>
                  <th className="py-3 px-3 text-center">Category</th>
                  <th className="py-3 px-3">Last Updated</th>
                  <th className="py-3 px-3 text-center">Status</th>
                  <th className="py-3 pl-3 pr-5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80 text-[12.5px]">
                {items.map((item) => {
                  const Icon = getTypeIcon(item);
                  return (
                    <tr
                      key={item.id}
                      onClick={() => onView?.(item)}
                      className="group/row border-b border-indigo-100/30 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer"
                    >
                      <td className="py-3 pl-5 pr-2.5 whitespace-nowrap">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100/80 flex items-center justify-center group-hover/row:scale-105 transition-transform">
                          <Icon className="w-4 h-4 stroke-[2]" />
                        </div>
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900 group-hover/row:text-indigo-700 transition-colors">
                        {item.title}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {renderCategoryPill(item.category)}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-600 whitespace-nowrap">
                        {item.lastUpdated}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {renderStatusPill(item.status)}
                      </td>
                      <td
                        className="py-3 pl-3 pr-5 text-center whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onView?.(item)}
                            title="View details"
                            aria-label={`View ${item.title}`}
                            className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4 stroke-[2]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit?.(item)}
                            title="Edit item"
                            aria-label={`Edit ${item.title}`}
                            className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4 stroke-[2]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicate?.(item)}
                            title="Duplicate item"
                            aria-label={`Duplicate ${item.title}`}
                            className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                          >
                            <Copy className="w-4 h-4 stroke-[2]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete?.(item)}
                            title="Delete item"
                            aria-label={`Delete ${item.title}`}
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
            {items.map((item) => {
              const Icon = getTypeIcon(item);
              return (
                <div
                  key={item.id}
                  onClick={() => onView?.(item)}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white/95 shadow-2xs space-y-2.5 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-[13px] font-black text-slate-900 leading-snug line-clamp-2">
                          {item.title}
                        </h4>
                        <p className="text-[11px] font-medium text-slate-400 mt-0.5 truncate">
                          {item.lastUpdated}
                        </p>
                      </div>
                    </div>

                    {renderStatusPill(item.status)}
                  </div>

                  <div
                    className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100/90 flex-wrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {renderCategoryPill(item.category)}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onView?.(item)}
                        className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
                        title="View details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit?.(item)}
                        className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
                        title="Edit item"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate?.(item)}
                        className="p-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 text-indigo-600 cursor-pointer"
                        title="Duplicate item"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete?.(item)}
                        className="p-1.5 rounded-lg border border-rose-100 bg-rose-50/70 text-rose-500 cursor-pointer"
                        title="Delete item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
