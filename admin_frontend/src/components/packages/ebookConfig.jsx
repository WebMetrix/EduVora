import React from 'react';
import { Cpu, TrendingUp, Coins, UserCheck, Briefcase } from 'lucide-react';

export const EBOOK_COVER_THEMES = [
  {
    id: 'tech',
    label: 'AI Midnight Blue',
    gradient: 'from-slate-900 via-blue-900 to-indigo-700',
    accent: 'text-sky-300',
    Icon: Cpu,
  },
  {
    id: 'growth',
    label: 'Sunrise Amber',
    gradient: 'from-amber-950 via-amber-700 to-orange-500',
    accent: 'text-amber-200',
    Icon: TrendingUp,
  },
  {
    id: 'finance',
    label: 'Wealth Emerald',
    gradient: 'from-emerald-950 via-emerald-800 to-teal-700',
    accent: 'text-emerald-200',
    Icon: Coins,
  },
  {
    id: 'mindset',
    label: 'Horizon Gold',
    gradient: 'from-slate-900 via-slate-700 to-amber-600',
    accent: 'text-amber-200',
    Icon: UserCheck,
  },
  {
    id: 'career',
    label: 'Executive Navy',
    gradient: 'from-slate-950 via-indigo-950 to-slate-800',
    accent: 'text-amber-300',
    Icon: Briefcase,
  },
];

export const CATEGORY_META = {
  Technology: {
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    Icon: Cpu,
  },
  'Personal Growth': {
    pill: 'bg-sky-50 text-sky-700 border-sky-200/70',
    Icon: TrendingUp,
  },
  Finance: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Icon: Coins,
  },
  'Self Development': {
    pill: 'bg-violet-50 text-violet-700 border-violet-200/70',
    Icon: UserCheck,
  },
  'Career Growth': {
    pill: 'bg-blue-50 text-blue-700 border-blue-200/70',
    Icon: Briefcase,
  },
};

export function EbookCoverTile({ book, size = 'md' }) {
  const theme =
    EBOOK_COVER_THEMES.find((t) => t.id === book.coverTheme) || EBOOK_COVER_THEMES[0];
  const CoverIcon = theme.Icon;
  const dims = size === 'lg' ? 'w-20 h-24 rounded-xl p-2' : 'w-12 h-14 rounded-xl p-1.5';
  const iconDims = size === 'lg' ? 'w-6 h-6' : 'w-4 h-4';
  const coverLabel = String(book.title || '').replace(/_/g, ' ').trim();

  return (
    <div
      className={`${dims} shrink-0 bg-linear-to-br ${theme.gradient} flex flex-col items-center justify-between text-center shadow-md border border-white/20 select-none overflow-hidden`}
    >
      <span className="w-full text-[8px] font-black text-white leading-[1.1] line-clamp-2 [overflow-wrap:anywhere] mt-0.5 tracking-tight">
        {coverLabel}
      </span>
      <CoverIcon className={`${iconDims} ${theme.accent} drop-shadow-sm mb-0.5 shrink-0`} />
    </div>
  );
}
