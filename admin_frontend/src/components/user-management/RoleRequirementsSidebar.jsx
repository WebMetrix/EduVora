import React from 'react';
import { Info, User, Headphones, ShieldCheck } from 'lucide-react';

const ROLE_CARD_RULES = {
  3: {
    icon: User,
    iconBox: 'bg-indigo-50 border-indigo-100 text-indigo-600',
    subtitle: 'End user who can purchase packages and refer others.',
    bullets: [
      'Requires package selection',
      'Requires referral ID',
      'Can access product content',
      'Can earn commissions',
    ],
  },
  2: {
    icon: Headphones,
    iconBox: 'bg-blue-50 border-blue-100 text-blue-600',
    subtitle: 'Internal support staff with platform access.',
    bullets: [
      'No package required',
      'No referral ID required',
      'Can handle support tickets & operations',
    ],
  },
  1: {
    icon: ShieldCheck,
    iconBox: 'bg-rose-50 border-rose-100 text-rose-600',
    subtitle: 'Administrator with full portal controls.',
    bullets: [
      'No package or referral required',
      'Full access to users, orders & payouts',
    ],
  },
};

export default function RoleRequirementsSidebar({
  roles = [],
  selectedRoleId = 3,
  onSelectRole,
}) {
  const roleList = roles.length
    ? roles
    : [
        { id: 3, name: 'User' },
        { id: 2, name: 'Support' },
      ];

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-slate-50/50 backdrop-blur-xl border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white shrink-0 shadow-xs">
            <Info className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <h4 className="text-[13.5px] font-extrabold text-slate-900 tracking-tight leading-tight">
              Field Requirements
            </h4>
            <p className="text-[11.5px] text-slate-500 font-medium mt-1">
              Fields marked with <span className="text-rose-500 font-bold">*</span> are mandatory.
            </p>
          </div>
        </div>
      </div>

      {roleList.map((role) => {
        const meta = ROLE_CARD_RULES[role.id] || ROLE_CARD_RULES[3];
        const Icon = meta.icon;
        const isSelected = Number(selectedRoleId) === Number(role.id);

        return (
          <div
            key={role.id}
            onClick={() => onSelectRole && onSelectRole(role.id)}
            className={`relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-slate-50/50 backdrop-blur-xl border p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] transition-all duration-300 cursor-pointer group ${
              isSelected
                ? 'border-indigo-300 ring-2 ring-indigo-500/10'
                : 'border-slate-200/80 hover:border-slate-300'
            }`}
          >
            <div className="flex items-start gap-3.5 mb-3.5">
              <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 shadow-2xs ${meta.iconBox}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-[14px] font-extrabold text-slate-900 tracking-tight">
                  {role.name}
                </h4>
                <p className="text-[11.5px] text-slate-500 font-medium mt-0.5 leading-snug">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <ul className="space-y-2 pt-2 border-t border-slate-100 text-[12px] text-slate-600 font-medium pl-1">
              {meta.bullets.map((b) => (
                <li key={b} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-700 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
