import React from 'react';
import {
  TrendingUp,
  Cpu,
  Coins,
  Sun,
  Crown,
  Target,
  Mic,
  Rocket,
} from 'lucide-react';

export const AUDIO_COVER_THEMES = [
  {
    id: 'amber',
    label: 'Warm Amber',
    gradient: 'from-amber-950 via-amber-700 to-orange-500',
    accent: 'text-amber-200',
    Icon: TrendingUp,
  },
  {
    id: 'tech',
    label: 'Neural Blue',
    gradient: 'from-slate-950 via-blue-800 to-cyan-600',
    accent: 'text-cyan-200',
    Icon: Cpu,
  },
  {
    id: 'emerald',
    label: 'Wealth Emerald',
    gradient: 'from-emerald-950 via-emerald-800 to-teal-600',
    accent: 'text-emerald-200',
    Icon: Coins,
  },
  {
    id: 'calm',
    label: 'Sunrise Calm',
    gradient: 'from-amber-900 via-orange-500 to-amber-300',
    accent: 'text-amber-100',
    Icon: Sun,
  },
  {
    id: 'chess',
    label: 'Executive Gold',
    gradient: 'from-stone-950 via-amber-900 to-amber-600',
    accent: 'text-amber-200',
    Icon: Crown,
  },
  {
    id: 'target',
    label: 'Focus Crimson',
    gradient: 'from-rose-950 via-red-800 to-amber-600',
    accent: 'text-rose-100',
    Icon: Target,
  },
  {
    id: 'studio',
    label: 'Studio Indigo',
    gradient: 'from-slate-900 via-indigo-900 to-sky-700',
    accent: 'text-sky-200',
    Icon: Mic,
  },
  {
    id: 'rocket',
    label: 'Startup Violet',
    gradient: 'from-indigo-950 via-violet-800 to-fuchsia-600',
    accent: 'text-amber-200',
    Icon: Rocket,
  },
];

export const AUDIO_CATEGORIES = [
  'Productivity',
  'AI & Technology',
  'Finance',
  'Health & Wellness',
  'Leadership',
  'Self Improvement',
  'Soft Skills',
  'Entrepreneurship',
];

export function AudioBookCoverTile({ book, size = 'md' }) {
  const theme =
    AUDIO_COVER_THEMES.find((t) => t.id === book.coverTheme) || AUDIO_COVER_THEMES[0];
  const CoverIcon = theme.Icon;
  const dims = size === 'lg' ? 'w-20 h-20 rounded-2xl p-2' : 'w-12 h-12 rounded-xl p-1.5';
  const iconDims = size === 'lg' ? 'w-7 h-7' : 'w-5 h-5';

  return (
    <div
      className={`${dims} shrink-0 bg-linear-to-br ${theme.gradient} flex items-center justify-center shadow-sm border border-white/20 select-none overflow-hidden relative`}
    >
      <div className="absolute inset-0 bg-black/10 pointer-events-none" />
      <CoverIcon className={`${iconDims} ${theme.accent} drop-shadow-sm relative z-10`} />
    </div>
  );
}
