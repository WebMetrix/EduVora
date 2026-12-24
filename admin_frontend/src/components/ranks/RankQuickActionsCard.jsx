import React from 'react';
import { Trophy, Award, Sliders, Settings, Zap } from 'lucide-react';

export default function RankQuickActionsCard({ onNavigate }) {
  const actions = [
    {
      id: 'ranks',
      title: 'Manage Ranks',
      desc: 'Create, edit or deactivate ranks',
      path: '/ranks/management',
      icon: Trophy,
    },
    {
      id: 'achievements',
      title: 'Manage Achievements',
      desc: 'Create and manage achievements',
      path: '/ranks/achievements',
      icon: Award,
    },
    {
      id: 'rank-rules',
      title: 'Rank Rules',
      desc: 'Set rank qualification rules',
      path: '/ranks/rank-rules',
      icon: Sliders,
    },
    {
      id: 'achievement-rules',
      title: 'Achievement Rules',
      desc: 'Define achievement criteria',
      path: '/ranks/achievement-rules',
      icon: Settings,
    },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/95 to-indigo-50/40 border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col w-full h-full">
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/10 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      <div className="relative z-10 flex items-center gap-2.5 mb-3.5 shrink-0">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
          <Zap className="w-4 h-4 stroke-[2.2]" />
        </div>
        <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
          Quick Actions
        </h3>
      </div>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 flex-1">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              type="button"
              onClick={() => onNavigate?.(act.path)}
              className="group/btn flex flex-col items-center justify-center text-center gap-2 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 bg-white/90 hover:bg-indigo-50/50 hover:border-indigo-300 hover:-translate-y-0.5 hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer h-full"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50/90 border border-indigo-100/80 text-indigo-600 flex items-center justify-center shadow-2xs group-hover/btn:scale-110 group-hover/btn:bg-indigo-600 group-hover/btn:text-white transition-all duration-200">
                <Icon className="w-5 h-5 stroke-[2]" />
              </div>
              <div className="space-y-0.5">
                <p className="text-[12.5px] sm:text-[13px] font-extrabold text-slate-900 group-hover/btn:text-indigo-700 transition-colors leading-snug">
                  {act.title}
                </p>
                <p className="text-[11px] font-medium text-slate-500 leading-snug">
                  {act.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
