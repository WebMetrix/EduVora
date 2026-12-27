import React from 'react';
import { Trophy, ArrowRight, TrendingUp } from 'lucide-react';

export default function RankProgressOverviewCard({
  progressOverview = {},
  onViewDetails,
}) {
  const membersNearNextRank = Number(progressOverview.membersNearNextRank ?? 0);
  const transitions = progressOverview.transitions || [];

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between w-full h-full">
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-2.5 mb-3 shrink-0">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
          <TrendingUp className="w-4 h-4 stroke-[2.2]" />
        </div>
        <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
          Rank Progress Overview
        </h3>
      </div>

      {/* Highlight Summary Banner */}
      <div className="relative z-10 flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-linear-to-br from-indigo-50/70 to-violet-50/60 border border-indigo-100/80 mb-3.5 group/banner hover:border-indigo-200 transition-colors">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover/banner:scale-105 transition-transform">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-slate-500 truncate">
              Members Near Next Rank
            </p>
            <p className="text-[18px] sm:text-[20px] font-black text-slate-900 leading-tight tabular-nums">
              {membersNearNextRank.toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onViewDetails}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-indigo-50 border border-indigo-200/80 text-indigo-600 hover:text-indigo-700 text-[11.5px] font-bold shadow-2xs hover:shadow-xs transition-all cursor-pointer shrink-0 active:scale-95"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Transition Progress Bars */}
      <div className="relative z-10 space-y-2.5 my-auto">
        {transitions.length > 0 ? (
          transitions.map((row) => (
            <div
              key={row.id}
              className="flex items-center gap-2.5 sm:gap-3 px-2 py-1 -mx-2 rounded-xl hover:bg-indigo-50/35 transition-colors group/row"
            >
              <span className="text-[11px] sm:text-[12px] font-semibold text-slate-700 w-[104px] sm:w-[132px] shrink-0 truncate group-hover/row:text-indigo-700 transition-colors">
                {row.label}
              </span>

              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-linear-to-r from-indigo-600 to-violet-500 transition-all duration-500 group-hover/row:from-indigo-500 group-hover/row:to-purple-500"
                  style={{ width: `${Math.min(100, Math.max(0, Number(row.progress || 0)))}%` }}
                />
              </div>

              <span className="text-[11.5px] sm:text-[12px] font-extrabold text-slate-800 w-9 text-right shrink-0 tabular-nums">
                {row.progress}%
              </span>
            </div>
          ))
        ) : (
          <div className="py-6 text-center text-[12px] font-semibold text-slate-400">
            No rank progression transitions configured.
          </div>
        )}
      </div>
    </div>
  );
}
