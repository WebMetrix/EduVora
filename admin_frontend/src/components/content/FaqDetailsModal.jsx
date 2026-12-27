import React from 'react';
import { HelpCircle, Calendar, User, Tag, FileText, Pencil, Copy, Zap } from 'lucide-react';
import ModalShell from '../common/ModalShell';

const STATUS_BADGES = {
  Published: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  Draft: 'bg-sky-50 border-sky-200 text-sky-700',
  Archived: 'bg-rose-50 border-rose-200 text-rose-700',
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

export default function FaqDetailsModal({ faq, onClose, onEdit, onDuplicate }) {
  if (!faq) return null;

  const statusCls = STATUS_BADGES[faq.status] || STATUS_BADGES.Published;

  return (
    <ModalShell
      isOpen={Boolean(faq)}
      onClose={onClose}
      title="FAQ Details"
      subtitle={`${faq.id} • ${faq.category}`}
      icon={HelpCircle}
      size="large"
      zIndexClass="z-[10015]"
      footer={
        <div className="flex justify-end">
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
        {/* Left Column */}
        <div className="lg:col-span-8 flex flex-col gap-3.5">
          <div className="rounded-2xl border border-indigo-100/80 bg-linear-to-br from-white/95 to-indigo-50/40 p-4 flex flex-wrap items-start justify-between gap-3 shadow-2xs">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="w-11 h-11 rounded-full bg-indigo-50 border border-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                  <Tag className="w-3 h-3" />
                  {faq.category}
                </span>
                <h3 className="text-[15.5px] sm:text-[16.5px] font-black text-slate-900 mt-0.5 leading-snug">
                  {faq.question}
                </h3>
              </div>
            </div>

            <span
              className={`inline-flex items-center px-3 py-0.5 rounded-md text-[10.5px] font-bold border shadow-2xs shrink-0 ${statusCls}`}
            >
              {faq.status}
            </span>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-2xs flex-1 flex flex-col">
            <div className="px-4 py-2 bg-indigo-50/75 border-b border-indigo-100/70">
              <h4 className="text-[12px] sm:text-[12.5px] font-extrabold text-indigo-700 tracking-tight flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Answer</span>
              </h4>
            </div>
            <div className="p-4 flex-1">
              <p className="text-[13px] font-medium text-slate-700 leading-relaxed whitespace-pre-line">
                {faq.answer || 'No answer text added yet.'}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 space-y-3 shadow-2xs">
            <div className="pb-2 border-b border-slate-100">
              <span className="text-[12px] font-black text-indigo-950">Metadata</span>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5" />
                <span>Last Updated</span>
              </div>
              <p className="text-[12.5px] font-bold text-slate-800 mt-1">{formatFaqDate(faq.lastUpdated)}</p>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400 uppercase tracking-wider">
                <User className="w-3.5 h-3.5" />
                <span>Updated By</span>
              </div>
              <p className="text-[12.5px] font-bold text-slate-800 mt-1">
                {faq.author || 'Admin User'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
              <Zap className="w-4 h-4 text-indigo-600 stroke-[2.2]" />
              <h4 className="text-[13px] font-black text-indigo-950">Quick Actions</h4>
            </div>
            <div className="pt-3 space-y-2">
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onEdit?.(faq);
                }}
                className="w-full h-9.5 px-3 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/70 text-indigo-700 font-bold text-[12px] flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit FAQ</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onDuplicate?.(faq);
                  onClose?.();
                }}
                className="w-full h-9.5 px-3 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/70 text-indigo-700 font-bold text-[12px] flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Duplicate FAQ</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
