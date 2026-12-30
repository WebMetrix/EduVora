import React from 'react';
import { Crown, Star, Gem } from 'lucide-react';

export const ACCESS_PACKAGE_META = {
  'Starter Package': {
    Icon: Crown,
    badgeClass: 'bg-indigo-50 text-indigo-600 border-indigo-200/70',
    sampleEbooks: ['AI for Everyone', 'Digital Productivity', 'Smart Time Systems'],
    sampleAudio: ['AI for Everyone (Audio)', 'Deep Work Audio', 'Morning Focus'],
  },
  'Growth Package': {
    Icon: Star,
    badgeClass: 'bg-sky-50 text-sky-600 border-sky-200/70',
    sampleEbooks: ['AI for Business', 'Personal Finance', 'Habit Engineering'],
    sampleAudio: ['Business AI (Audio)', 'Cashflow Habits', 'Growth Blueprint'],
  },
  'Pro Package': {
    Icon: Gem,
    badgeClass: 'bg-amber-50 text-amber-500 border-amber-200/70',
    sampleEbooks: ['Leadership Mastery', 'Business Strategy', 'Team Scaling'],
    sampleAudio: ['Strategic Negotiation', 'Executive Mindset', 'Scale Systems'],
  },
  'Elite Package': {
    Icon: Crown,
    badgeClass: 'bg-rose-50 text-rose-500 border-rose-200/70',
    sampleEbooks: ['AI Mastery', 'Entrepreneur Mindset', 'Global Venture Playbook'],
    sampleAudio: ['Founder Keynote Series', 'Wealth Architecture', 'VIP Mentorship Audio'],
  },
};

export function AccessPackageIcon({ packageName = '' }) {
  const lower = String(packageName).toLowerCase();
  const key = ACCESS_PACKAGE_META[packageName]
    ? packageName
    : lower.includes('silver')
      ? 'Growth Package'
      : lower.includes('gold')
        ? 'Pro Package'
        : lower.includes('diamond')
          ? 'Elite Package'
          : 'Starter Package';
  const meta = ACCESS_PACKAGE_META[key] || ACCESS_PACKAGE_META['Starter Package'];
  const Icon = meta.Icon;
  return (
    <span
      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${meta.badgeClass}`}
    >
      <Icon className="w-4 h-4" />
    </span>
  );
}
