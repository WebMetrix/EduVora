import React from 'react';
import { Star, Users, Trophy, Sparkles } from 'lucide-react';
import ModalShell from '../common/ModalShell';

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

export default function RecentAchievementsModal({ isOpen, onClose, achievements = [] }) {
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Recent Achievements"
      subtitle="Latest rank unlocks and milestone rewards earned by members"
      icon={Sparkles}
      size="medium"
      footer={
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-700 cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="space-y-2.5">
        {achievements.map((ach) => {
          const cfg = ICON_CFG[ach.iconType] || ICON_CFG.star;
          const Icon = cfg.Icon;
          return (
            <div
              key={ach.id}
              className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-200 hover:shadow-xs transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${cfg.bg}`}
                >
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-extrabold text-slate-900 truncate">{ach.title}</p>
                  <p className="text-[11.5px] font-medium text-slate-500 mt-0.5 truncate">
                    {ach.memberName} ({ach.memberId}) <span className="mx-1 text-slate-300">•</span>{' '}
                    {ach.timeAgo}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/70 text-[11px] font-bold text-slate-600 hidden sm:inline-flex">
                  {ach.category}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-[11px] font-extrabold text-indigo-700 tabular-nums">
                  +{ach.points} pts
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
}
