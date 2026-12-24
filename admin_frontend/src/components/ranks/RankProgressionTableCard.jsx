import React from 'react';
import { Award, ArrowRight, Eye, Crown, Medal, Gem, Shield } from 'lucide-react';

export const RANK_BADGE_MAP = {
  Bronze: {
    pill: 'bg-orange-50 text-orange-700 border-orange-200/80',
    Icon: Medal,
  },
  Silver: {
    pill: 'bg-slate-100 text-slate-700 border-slate-300/70',
    Icon: Shield,
  },
  Gold: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80',
    Icon: Crown,
  },
  Platinum: {
    pill: 'bg-violet-50 text-violet-700 border-violet-200/80',
    Icon: Award,
  },
  Diamond: {
    pill: 'bg-sky-50 text-sky-700 border-sky-200/80',
    Icon: Gem,
  },
};

export function RankBadge({ rank }) {
  const cfg = RANK_BADGE_MAP[rank] || RANK_BADGE_MAP.Bronze;
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap ${cfg.pill}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{rank}</span>
    </span>
  );
}

export default function RankProgressionTableCard({
  rows = [],
  onViewAllRanks,
  onSelectMember,
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col w-full h-full">
      <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <Crown className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
            Rank Progression (Recent)
          </h3>
        </div>

        <button
          type="button"
          onClick={onViewAllRanks}
          className="inline-flex items-center gap-1 text-[12px] sm:text-[12.5px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer transition-colors shrink-0"
        >
          <span>View All Ranks</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Desktop Table */}
      <div className="relative z-10 hidden md:block overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-3 pl-5 pr-2 whitespace-nowrap">#</th>
              <th className="py-3 px-2.5 whitespace-nowrap">Member ID</th>
              <th className="py-3 px-2.5 whitespace-nowrap">Member Name</th>
              <th className="py-3 px-2.5 whitespace-nowrap">Current Rank</th>
              <th className="py-3 px-2.5 whitespace-nowrap">Next Rank</th>
              <th className="py-3 px-2.5 whitespace-nowrap">Progress</th>
              <th className="py-3 pl-2.5 pr-5 text-center whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-indigo-100/35 text-[12.5px]">
            {rows.length > 0 ? (
              rows.map((row, idx) => (
                <tr
                  key={row.id || row.memberId}
                  onClick={() => onSelectMember?.(row)}
                  className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer"
                >
                  <td className="py-3 pl-5 pr-2 font-bold text-slate-400 tabular-nums">
                    {idx + 1}
                  </td>

                  <td className="py-3 px-2.5 font-extrabold text-indigo-600 group-hover/row:text-indigo-800 whitespace-nowrap tabular-nums">
                    {row.memberId}
                  </td>

                  <td className="py-3 px-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={row.avatar}
                        alt={row.memberName}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            row.memberName || 'Member'
                          )}&background=eef2ff&color=4f46e5`;
                        }}
                        className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-200/90 shadow-2xs transition-transform duration-300 group-hover/row:scale-110"
                      />
                      <span className="font-bold text-slate-900 group-hover/row:text-indigo-950 truncate">
                        {row.memberName}
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-2.5">
                    <RankBadge rank={row.currentRank} />
                  </td>

                  <td className="py-3 px-2.5">
                    <RankBadge rank={row.nextRank} />
                  </td>

                  <td className="py-3 px-2.5 min-w-[145px]">
                    <div className="flex items-center gap-2.5">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-linear-to-r from-indigo-600 to-violet-500 transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(0, Number(row.progress || 0)))}%` }}
                        />
                      </div>
                      <span className="font-extrabold text-slate-800 text-[12px] w-8 text-right tabular-nums">
                        {row.progress}%
                      </span>
                    </div>
                  </td>

                  <td className="py-3 pl-2.5 pr-5 text-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectMember?.(row);
                      }}
                      className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                      title="View Member Rank Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-400 font-semibold">
                  No recent rank progression records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
        {rows.length > 0 ? (
          rows.map((row) => (
            <div
              key={row.id || row.memberId}
              onClick={() => onSelectMember?.(row)}
              className="p-3.5 rounded-2xl border border-slate-200/80 bg-white hover:border-indigo-300 hover:shadow-md transition-all space-y-2.5 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={row.avatar}
                    alt={row.memberName}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        row.memberName || 'Member'
                      )}&background=eef2ff&color=4f46e5`;
                    }}
                    className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200"
                  />
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold text-slate-900 truncate">
                      {row.memberName}
                    </p>
                    <p className="text-[10.5px] font-bold text-indigo-600">{row.memberId}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectMember?.(row);
                  }}
                  className="w-7 h-7 rounded-lg border border-indigo-200 bg-indigo-50/50 text-indigo-600 inline-flex items-center justify-center shrink-0"
                  aria-label={`View ${row.memberName}`}
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                <RankBadge rank={row.currentRank} />
                <span className="text-[11px] font-bold text-slate-400">→</span>
                <RankBadge rank={row.nextRank} />
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-indigo-600 to-violet-500"
                    style={{ width: `${Math.min(100, Math.max(0, Number(row.progress || 0)))}%` }}
                  />
                </div>
                <span className="text-[11.5px] font-extrabold text-slate-800 tabular-nums">
                  {row.progress}%
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
            No recent rank progression records found.
          </div>
        )}
      </div>
    </div>
  );
}
