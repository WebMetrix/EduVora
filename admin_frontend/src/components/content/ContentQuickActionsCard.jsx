import React from 'react';
import { FileText, ShieldCheck, HelpCircle, Megaphone, Zap } from 'lucide-react';

export default function ContentQuickActionsCard({ onQuickCreate }) {
  const actions = [
    {
      id: 'website',
      label: 'Add Website Content',
      category: 'Website Content',
      icon: FileText,
    },
    {
      id: 'legal',
      label: 'Add Legal Document',
      category: 'Legal Document',
      icon: ShieldCheck,
    },
    {
      id: 'faq',
      label: 'Add FAQ',
      category: 'FAQ',
      icon: HelpCircle,
    },
    {
      id: 'announcement',
      label: 'Create Announcement',
      category: 'Announcement',
      icon: Megaphone,
    },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group w-full">
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      <div className="relative z-10 flex items-center gap-2.5 mb-3">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
          <Zap className="w-4 h-4 stroke-[2.2]" />
        </div>
        <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
          Quick Actions
        </h3>
      </div>

      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              type="button"
              onClick={() => onQuickCreate?.(act.category)}
              className="group/btn flex flex-col items-center justify-center text-center gap-2 px-2.5 py-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/40 hover:bg-indigo-50/50 hover:border-indigo-300 hover:-translate-y-0.5 hover:shadow-sm active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-white border border-indigo-100/80 text-indigo-600 flex items-center justify-center shadow-2xs group-hover/btn:scale-110 group-hover/btn:bg-indigo-600 group-hover/btn:text-white transition-all duration-200">
                <Icon className="w-4.5 h-4.5 stroke-[2]" />
              </div>
              <span className="text-[11.5px] sm:text-[12px] font-bold text-slate-800 group-hover/btn:text-indigo-700 transition-colors leading-snug">
                {act.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
