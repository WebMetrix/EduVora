import React from 'react';
import { Crown, TrendingUp, Trophy, Gem } from 'lucide-react';

export const THEME_OPTIONS = [
  {
    id: 'purple',
    label: 'Royal Purple',
    tileGradient: 'from-violet-600 via-purple-600 to-indigo-700',
    iconColor: 'text-amber-300',
    Icon: Crown,
  },
  {
    id: 'blue',
    label: 'Ocean Blue',
    tileGradient: 'from-sky-600 via-blue-700 to-indigo-900',
    iconColor: 'text-sky-200',
    Icon: TrendingUp,
  },
  {
    id: 'amber',
    label: 'Classic Gold',
    tileGradient: 'from-amber-400 via-amber-600 to-stone-900',
    iconColor: 'text-amber-200',
    Icon: Trophy,
  },
  {
    id: 'dark',
    label: 'Executive Obsidian',
    tileGradient: 'from-slate-800 via-stone-900 to-amber-950',
    iconColor: 'text-amber-300',
    Icon: Gem,
  },
];

export const WIZARD_TABS = [
  { id: 'basic', label: 'Basic Details' },
  { id: 'products', label: 'Products & Content' },
  { id: 'pricing', label: 'Pricing & Offers' },
  { id: 'access', label: 'Access & Visibility' },
];

export const SUGGESTED_TAGS = [
  'AI',
  'Productivity',
  'Career Growth',
  'Finance',
  'Leadership',
  'Marketing',
  'Entrepreneurship',
];

export const CATALOG_EBOOKS = [
  'AI for Everyone',
  'Digital Productivity',
  'AI for Business',
  'Personal Finance',
  'Leadership Mastery',
  'Business Strategy',
  'Mindset & Success',
  'Career Growth Toolkit',
];

export const CATALOG_AUDIO = [
  'AI for Everyone (Audio)',
  'Productivity Mastery (Audio)',
  'Personal Finance Basics',
  'Mindfulness & Meditation',
  'Leadership Essentials',
  'Startup Fundamentals',
];

const resolveCoverUrl = (src) => {
  if (!src) return '';
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  const base = String(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
  return base ? `${base}${src.startsWith('/') ? '' : '/'}${src}` : src;
};

export function PackageBadgeTile({ pkg, size = 'md' }) {
  if (pkg.imagePreview) {
    const dims = size === 'lg' ? 'w-16 h-16 rounded-2xl' : 'w-14 h-14 rounded-2xl';
    return (
      <img
        src={resolveCoverUrl(pkg.imagePreview)}
        alt={pkg.name}
        className={`${dims} object-cover shrink-0 shadow-md border border-indigo-100`}
      />
    );
  }

  const theme = THEME_OPTIONS.find((t) => t.id === pkg.theme) || THEME_OPTIONS[0];
  const TileIcon = theme.Icon;
  const dims = size === 'lg' ? 'w-16 h-16 rounded-2xl p-1.5' : 'w-14 h-14 rounded-2xl p-1.5';
  const iconDims = size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <div
      className={`${dims} shrink-0 bg-linear-to-br ${theme.tileGradient} flex flex-col items-center justify-center text-center shadow-md border border-white/20 select-none`}
    >
      <TileIcon className={`${iconDims} ${theme.iconColor} drop-shadow-sm`} />
      <span className="text-[8.5px] font-black text-white leading-tight mt-0.5 line-clamp-2 tracking-tight">
        {pkg.shortLabel || pkg.name}
      </span>
    </div>
  );
}
