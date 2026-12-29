import React, { useState, useEffect } from 'react';
import {
  FileText,
  HelpCircle,
  Megaphone,
  Clock,
  Zap,
  Pencil,
  Copy,
  Eye,
  Globe,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react';
import ModalShell from '../common/ModalShell';

const STATUS_BADGES = {
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
  'Pending Approval': 'bg-amber-50 text-amber-700 border-amber-200/70',
  Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

const getCategoryIcon = (category) => {
  if (category === 'FAQ') return HelpCircle;
  if (category === 'Announcement') return Megaphone;
  return FileText;
};

const formatDateOnly = (dateTimeStr = '') => {
  const parts = String(dateTimeStr).split(',');
  return parts[0] || dateTimeStr;
};

export default function ContentUpdateDetailsModal({
  update,
  linkedItem,
  onClose,
  onEditContent,
  onCreateNewVersion,
  onActionBlocked,
  zIndexClass = 'z-[10015]',
}) {
  const [isWebsitePreviewOpen, setIsWebsitePreviewOpen] = useState(false);

  useEffect(() => {
    setIsWebsitePreviewOpen(false);
  }, [update?.id]);

  if (!update) return null;

  const category =
    update.resolvedCategory ||
    update.category ||
    linkedItem?.category ||
    (update.iconType === 'faq' ? 'FAQ' : 'Website Content');

  const CategoryIcon = getCategoryIcon(category);
  const status = update.status || linkedItem?.status || 'Published';
  const statusCls = STATUS_BADGES[status] || STATUS_BADGES.Published;
  const updatedBy = update.actor || linkedItem?.author || 'Admin User';
  const updatedOn = update.timestamp || linkedItem?.lastUpdated || '-';
  const version = update.version || linkedItem?.version || 'v1.0';
  const baseTitle = linkedItem?.title || update.title;
  const previewBody =
    linkedItem?.body ||
    linkedItem?.summary ||
    `${update.title}. This record was updated by ${updatedBy} on ${updatedOn}.`;
  const previewSlug = linkedItem?.slug || `/${category.toLowerCase().replace(/\s+/g, '-')}`;

  const timeline =
    Array.isArray(update.history) && update.history.length > 0
      ? update.history
      : [
          {
            label: status,
            timestamp: updatedOn,
            actor: updatedBy,
            active: true,
          },
          {
            label: 'Draft Updated',
            timestamp: updatedOn,
            actor: updatedBy,
          },
          {
            label: 'Draft Created',
            timestamp: formatDateOnly(updatedOn)
              ? `${formatDateOnly(updatedOn)}, 11:10 AM`
              : updatedOn,
            actor: updatedBy,
          },
        ];

  const paragraphs = String(previewBody)
    .split('\n\n')
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <ModalShell
      isOpen={Boolean(update)}
      onClose={isWebsitePreviewOpen ? () => setIsWebsitePreviewOpen(false) : onClose}
      title={isWebsitePreviewOpen ? 'Website Live Preview' : 'Update Details'}
      subtitle={
        isWebsitePreviewOpen
          ? previewSlug
          : `${update.id}${linkedItem?.id ? ` • ${linkedItem.id}` : ''}`
      }
      icon={isWebsitePreviewOpen ? Globe : FileText}
      size="large"
      zIndexClass={zIndexClass}
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          {isWebsitePreviewOpen && (
            <button
              type="button"
              onClick={() => setIsWebsitePreviewOpen(false)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold shadow-sm shadow-indigo-600/20 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Update Details</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-7 py-2 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-700 text-[12.5px] font-bold shadow-2xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      }
    >
      {isWebsitePreviewOpen ? (
        <div className="space-y-3.5">
          <div className="rounded-xl border border-slate-200 bg-slate-100/80 px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12px]">
            <div className="flex items-center gap-2 min-w-0">
              <Globe className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="font-mono font-semibold text-slate-600 truncate">
                https://eduvora.co.in{previewSlug}
              </span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </div>

          <div className="rounded-2xl border border-indigo-100/80 bg-white p-4 sm:p-6 space-y-3.5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  {category} • {version}
                </span>
                <h3 className="text-[18px] sm:text-[20px] font-black text-slate-900 mt-0.5">
                  {baseTitle}
                </h3>
                <p className="text-[11.5px] font-medium text-slate-400 mt-0.5">
                  Last Updated: {updatedOn}
                </p>
              </div>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-md text-[11px] font-bold border shrink-0 ${statusCls}`}
              >
                {status}
              </span>
            </div>

            <div className="space-y-3 text-[13px] text-slate-600 leading-relaxed">
              {paragraphs.map((block, idx) => {
                const lines = block.split('\n');
                const hasHeading = lines.length > 1 && /^\d+\./.test(lines[0]);
                if (hasHeading) {
                  return (
                    <div key={idx} className="space-y-1">
                      <p className="font-extrabold text-slate-900">{lines[0]}</p>
                      <p>{lines.slice(1).join(' ')}</p>
                    </div>
                  );
                }
                return <p key={idx}>{block}</p>;
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-8 flex flex-col gap-3.5">
            {/* Top Summary Header Card */}
            <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/40 border border-indigo-100/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:border-indigo-300 transition-all duration-300 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
                <CategoryIcon className="w-5 h-5 stroke-[2]" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-[14.5px] sm:text-[16px] font-black text-slate-900 leading-snug">
                    {update.title}
                  </h3>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10.5px] font-bold border whitespace-nowrap ${statusCls}`}
                  >
                    {status}
                  </span>
                </div>
                <p className="text-[11.5px] font-semibold text-slate-500 mt-0.5">
                  {category}
                </p>
              </div>
            </div>

            {/* Basic Information Card */}
            <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:border-indigo-200 transition-colors">
              <div className="px-4 py-2 bg-indigo-50/75 border-b border-indigo-100/70">
                <h4 className="text-[12px] sm:text-[12.5px] font-extrabold text-indigo-700 tracking-tight">
                  Basic Information
                </h4>
              </div>

              <div className="px-4 py-3 space-y-2 text-[12px]">
                <div className="grid grid-cols-12 gap-2 items-center">
                  <span className="col-span-5 sm:col-span-4 font-semibold text-slate-500">Title</span>
                  <span className="col-span-7 sm:col-span-8 font-bold text-slate-900">
                    <span className="text-slate-400 mr-2 hidden sm:inline">:</span>
                    {baseTitle}
                  </span>
                </div>

                <div className="grid grid-cols-12 gap-2 items-center">
                  <span className="col-span-5 sm:col-span-4 font-semibold text-slate-500">
                    Content Type
                  </span>
                  <span className="col-span-7 sm:col-span-8 font-semibold text-slate-800">
                    <span className="text-slate-400 mr-2 hidden sm:inline">:</span>
                    {category}
                  </span>
                </div>

                <div className="grid grid-cols-12 gap-2 items-center">
                  <span className="col-span-5 sm:col-span-4 font-semibold text-slate-500">Status</span>
                  <div className="col-span-7 sm:col-span-8 flex items-center">
                    <span className="text-slate-400 mr-2 hidden sm:inline font-bold">:</span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10.5px] font-bold border ${statusCls}`}
                    >
                      {status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-2 items-center">
                  <span className="col-span-5 sm:col-span-4 font-semibold text-slate-500">
                    Updated By
                  </span>
                  <span className="col-span-7 sm:col-span-8 font-semibold text-slate-800">
                    <span className="text-slate-400 mr-2 hidden sm:inline">:</span>
                    {updatedBy}
                  </span>
                </div>

                <div className="grid grid-cols-12 gap-2 items-center">
                  <span className="col-span-5 sm:col-span-4 font-semibold text-slate-500">
                    Updated On
                  </span>
                  <span className="col-span-7 sm:col-span-8 font-semibold text-slate-800">
                    <span className="text-slate-400 mr-2 hidden sm:inline">:</span>
                    {updatedOn}
                  </span>
                </div>

                <div className="grid grid-cols-12 gap-2 items-center">
                  <span className="col-span-5 sm:col-span-4 font-semibold text-slate-500">Version</span>
                  <span className="col-span-7 sm:col-span-8 font-bold text-slate-900">
                    <span className="text-slate-400 mr-2 hidden sm:inline">:</span>
                    {version}
                  </span>
                </div>
              </div>
            </div>

            {/* Content Preview Card */}
            <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:border-indigo-200 transition-colors flex-1 flex flex-col">
              <div className="px-4 py-2 bg-indigo-50/75 border-b border-indigo-100/70 shrink-0">
                <h4 className="text-[12px] sm:text-[12.5px] font-extrabold text-indigo-700 tracking-tight">
                  Content Preview
                </h4>
              </div>

              <div className="p-4 max-h-[190px] overflow-y-auto custom-scrollbar space-y-2.5 text-[12px]">
                <div>
                  <h5 className="text-[14.5px] sm:text-[15.5px] font-black text-slate-900">
                    {baseTitle}
                  </h5>
                  <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                    Last Updated: {formatDateOnly(updatedOn)}
                  </p>
                </div>

                {paragraphs.map((block, idx) => {
                  const lines = block.split('\n');
                  const hasHeading = lines.length > 1 && /^\d+\./.test(lines[0]);
                  if (hasHeading) {
                    return (
                      <div key={idx} className="space-y-1">
                        <p className="font-extrabold text-slate-900">{lines[0]}</p>
                        <p className="text-slate-600 font-medium leading-relaxed">
                          {lines.slice(1).join(' ')}
                        </p>
                      </div>
                    );
                  }
                  return (
                    <p key={idx} className="text-slate-600 font-medium leading-relaxed">
                      {block}
                    </p>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-4 flex flex-col gap-3.5">
            {/* Update History Timeline */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:border-indigo-200 transition-colors">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <Clock className="w-4 h-4 text-indigo-600 stroke-[2.2]" />
                <h4 className="text-[13px] sm:text-[13.5px] font-black text-indigo-950 tracking-tight">
                  Update History
                </h4>
              </div>

              <div className="relative pl-5 pt-3.5 space-y-4">
                {/* Vertical connector rail */}
                <div className="absolute left-[7px] top-5 bottom-3 w-0.5 bg-indigo-100" />

                {timeline.map((step, idx) => {
                  const isFirst = idx === 0 || step.active;
                  return (
                    <div key={idx} className="relative">
                      <span
                        className={`absolute -left-5 top-1 w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                          isFirst
                            ? 'bg-indigo-600 ring-4 ring-indigo-100'
                            : 'bg-indigo-200/90 border-2 border-white'
                        }`}
                      />
                      <p className="text-[12px] font-extrabold text-slate-900 leading-tight">
                        {step.label}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                        {step.timestamp}
                      </p>
                      <p className="text-[11px] font-medium text-slate-400">
                        by {step.actor}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:border-indigo-200 transition-colors">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
                <Zap className="w-4 h-4 text-indigo-600 stroke-[2.2]" />
                <h4 className="text-[13px] sm:text-[13.5px] font-black text-indigo-950 tracking-tight">
                  Quick Actions
                </h4>
              </div>

              <div className="pt-3 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    if (linkedItem) {
                      onClose?.();
                      onEditContent?.(linkedItem);
                    } else {
                      onActionBlocked?.('Original content item could not be found.');
                    }
                  }}
                  className="w-full h-9.5 px-3 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/70 hover:border-indigo-300 text-indigo-700 font-bold text-[12px] flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer active:scale-98"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Content</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (linkedItem) {
                      onCreateNewVersion?.(linkedItem);
                    } else {
                      onActionBlocked?.('Original content item could not be found.');
                    }
                  }}
                  className="w-full h-9.5 px-3 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/70 hover:border-indigo-300 text-indigo-700 font-bold text-[12px] flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer active:scale-98"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Create New Version</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsWebsitePreviewOpen(true)}
                  className="w-full h-9.5 px-3 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/70 hover:border-indigo-300 text-indigo-700 font-bold text-[12px] flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer active:scale-98"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview on Website</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </ModalShell>
  );
}
