import React from 'react';
import { Flame, PartyPopper, Feather, Users } from 'lucide-react';

export const OFFER_THEMES = [
  { id: 'diwali', label: 'Festive Amber', Icon: Flame, bg: 'bg-amber-50 text-amber-600 border-amber-200/70' },
  { id: 'newyear', label: 'Celebration Pink', Icon: PartyPopper, bg: 'bg-rose-50 text-rose-600 border-rose-200/70' },
  { id: 'earlybird', label: 'Sky Teal', Icon: Feather, bg: 'bg-sky-50 text-sky-600 border-sky-200/70' },
  { id: 'referral', label: 'Network Violet', Icon: Users, bg: 'bg-indigo-50 text-indigo-600 border-indigo-200/70' },
];

export function OfferIconTile({ themeId }) {
  const theme = OFFER_THEMES.find((t) => t.id === themeId) || OFFER_THEMES[0];
  const Icon = theme.Icon;
  return (
    <span
      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${theme.bg}`}
    >
      <Icon className="w-4 h-4" />
    </span>
  );
}
