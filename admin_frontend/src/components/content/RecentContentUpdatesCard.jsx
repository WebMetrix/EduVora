import React from 'react';
import { FileText, HelpCircle, ArrowRight, History } from 'lucide-react';

const STATUS_BADGES = {
  Published: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Draft: 'bg-sky-50 text-sky-700 border-sky-200/70',
  'Pending Approval': 'bg-amber-50 text-amber-700 border-amber-200/70',
  Archived: 'bg-rose-50 text-rose-700 border-rose-200/70',
};

export default function RecentContentUpdatesCard({
  updates = [],
  onViewAll,
  onSelectUpdate,
}) {
  const visibleUpdates = updates.slice(0, 4);

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between w-full h-full">
      <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-3 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <History className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
            Recent Updates
          </h3>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-[12px] sm:text-[12.5px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer transition-colors shrink-0"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Updates List */}
      <div className="relative z-10 flex-1 flex flex-col justify-between divide-y divide-slate-100/90 pt-1">
        {visibleUpdates.length > 0 ? (
          visibleUpdates.map((upd) => {
            const Icon = upd.iconType === 'faq' ? HelpCircle : FileText;
            const statusCls = STATUS_BADGES[upd.status] || STATUS_BADGES.Published;
            return (
              <div
                key={upd.id}
                onClick={() => onSelectUpdate?.(upd)}
                className="group/row flex items-start sm:items-center justify-between gap-2.5 sm:gap-3 py-3 px-2 -mx-2 rounded-xl hover:bg-indigo-50/35 transition-all duration-200 cursor-pointer"
              >
                <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-50/90 border border-indigo-100/70 text-indigo-600 flex items-center justify-center shrink-0 group-hover/row:scale-105 group-hover/row:bg-indigo-600 group-hover/row:text-white transition-all">
                    <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[12.5px] sm:text-[13px] font-extrabold text-slate-900 line-clamp-2 sm:truncate group-hover/row:text-indigo-700 transition-colors leading-snug">
                      {upd.title}
                    </p>
                    <p className="text-[10.5px] sm:text-[11px] font-medium text-slate-500 mt-0.5 truncate">
                      by {upd.actor} <span className="mx-1 text-slate-300">•</span> {upd.timestamp}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap shrink-0 ${statusCls}`}
                >
                  {upd.status}
                </span>
              </div>
            );
          })
        ) : (
          <div className="py-10 text-center text-[12px] font-semibold text-slate-400">
            No recent updates recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}
