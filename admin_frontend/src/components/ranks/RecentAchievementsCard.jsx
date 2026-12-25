import React from 'react';
import { Star, Users, Trophy, ArrowRight, Sparkles } from 'lucide-react';

const ICON_CFG = {
  star: {
    Icon: Star,
    bg: 'bg-amber-50 border-amber-100/80 text-amber-500',
  },
  users: {
    Icon: Users,
    bg: 'bg-emerald-50 border-emerald-100/80 text-emerald-600',
  },
  trophy: {
    Icon: Trophy,
    bg: 'bg-indigo-50 border-indigo-100/80 text-indigo-600',
  },
};

export default function RecentAchievementsCard({
  achievements = [],
  onViewAll,
  onSelectAchievement,
}) {
  const visibleItems = achievements.slice(0, 4);

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between w-full h-full">
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
            Recent Achievements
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

      {/* Achievements Feed */}
      <div className="relative z-10 flex-1 flex flex-col justify-between divide-y divide-slate-100/90 pt-1">
        {visibleItems.length > 0 ? (
          visibleItems.map((ach) => {
            const cfg = ICON_CFG[ach.iconType] || ICON_CFG.star;
            const Icon = cfg.Icon;
            return (
              <div
                key={ach.id}
                onClick={() => onSelectAchievement?.(ach)}
                className="group/row flex items-center gap-3 py-2.5 px-2 -mx-2 rounded-xl hover:bg-indigo-50/35 transition-all duration-200 cursor-pointer"
              >
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 group-hover/row:scale-105 transition-transform ${cfg.bg}`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] sm:text-[13px] font-extrabold text-slate-900 truncate group-hover/row:text-indigo-700 transition-colors leading-snug">
                    {ach.title}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 mt-0.5 truncate">
                    {ach.memberName} ({ach.memberId}) <span className="mx-1 text-slate-300">•</span>{' '}
                    {ach.timeAgo}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-10 text-center text-[12px] font-semibold text-slate-400">
            No recent achievements recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}
