import { Crown, TrendingUp, Trophy, Gem } from 'lucide-react';

export const PACKAGE_PILL_STYLES = {
  'Starter Package': 'bg-indigo-100/80 text-indigo-700 border-indigo-200/70',
  'Pro Package': 'bg-sky-100/80 text-sky-700 border-sky-200/70',
  'Premium Package': 'bg-emerald-100/80 text-emerald-700 border-emerald-200/70',
  'Elite Package': 'bg-amber-100/80 text-amber-800 border-amber-200/80',
};

export const PACKAGE_CATALOG = [
  {
    name: 'Starter Package',
    code: 'PKG001',
    subtitle: 'Foundation bundle for new learners',
    badgeClass: 'from-violet-600 via-purple-600 to-indigo-700',
    iconColor: 'text-amber-300',
    Icon: Crown,
  },
  {
    name: 'Pro Package',
    code: 'PKG002',
    subtitle: 'Practical & intermediate skill bundle',
    badgeClass: 'from-sky-600 via-blue-700 to-indigo-900',
    iconColor: 'text-sky-200',
    Icon: TrendingUp,
  },
  {
    name: 'Premium Package',
    code: 'PKG003',
    subtitle: 'Advanced productivity & strategy',
    badgeClass: 'from-emerald-500 via-teal-600 to-cyan-800',
    iconColor: 'text-emerald-100',
    Icon: Trophy,
  },
  {
    name: 'Elite Package',
    code: 'PKG004',
    subtitle: 'Complete executive & mastery suite',
    badgeClass: 'from-amber-500 via-amber-600 to-stone-900',
    iconColor: 'text-amber-200',
    Icon: Gem,
  },
];

export const PACKAGE_NAMES = PACKAGE_CATALOG.map((p) => p.name);

export const ACCESS_TYPES = ['Full Access', 'Limited Access'];

export const PAIRED_PRODUCTS = [
  {
    id: 'pair-ai-beginners',
    ebookTitle: 'AI for Beginners',
    audioTitle: 'AI for Beginners (Audio)',
    ebookMeta: 'PDF • 5.2 MB',
    audioMeta: '3:05:10 • 176.2 MB',
    shortBadge: 'AI',
    coverGradient: 'from-blue-600 via-indigo-700 to-slate-900',
  },
  {
    id: 'pair-advanced-ai',
    ebookTitle: 'Advanced AI Tools',
    audioTitle: 'Advanced AI Tools (Audio)',
    ebookMeta: 'PDF • 8.4 MB',
    audioMeta: '2:44:15 • 154.0 MB',
    shortBadge: 'TOOLS',
    coverGradient: 'from-violet-600 via-purple-700 to-indigo-950',
  },
  {
    id: 'pair-productivity-ai',
    ebookTitle: 'Productivity with AI',
    audioTitle: 'Productivity with AI (Audio)',
    ebookMeta: 'PDF • 4.1 MB',
    audioMeta: '2:17:09 • 132.8 MB',
    shortBadge: 'PROD',
    coverGradient: 'from-sky-500 via-cyan-600 to-blue-900',
  },
  {
    id: 'pair-ai-business',
    ebookTitle: 'AI for Business Growth',
    audioTitle: 'AI for Business Growth (Audio)',
    ebookMeta: 'PDF • 6.8 MB',
    audioMeta: '3:20:45 • 189.7 MB',
    shortBadge: 'BIZ',
    coverGradient: 'from-emerald-600 via-teal-700 to-slate-900',
  },
  {
    id: 'pair-leadership-playbook',
    ebookTitle: 'Leadership & Team Playbook',
    audioTitle: 'Leadership & Team Playbook (Audio)',
    ebookMeta: 'PDF • 5.9 MB',
    audioMeta: '2:55:08 • 164.7 MB',
    shortBadge: 'LEAD',
    coverGradient: 'from-amber-500 via-orange-600 to-stone-900',
  },
  {
    id: 'pair-scaleup-masterclass',
    ebookTitle: 'ScaleUp Masterclass',
    audioTitle: 'ScaleUp Audio Masterclass',
    ebookMeta: 'PDF • 6.3 MB',
    audioMeta: '3:10:22 • 182.9 MB',
    shortBadge: 'SCALE',
    coverGradient: 'from-rose-600 via-pink-700 to-indigo-950',
  },
  {
    id: 'pair-personal-finance',
    ebookTitle: 'Personal Finance Basics',
    audioTitle: 'Personal Finance Basics (Audio)',
    ebookMeta: 'PDF • 7.4 MB',
    audioMeta: '2:02:31 • 112.6 MB',
    shortBadge: 'FIN',
    coverGradient: 'from-teal-600 via-emerald-700 to-slate-900',
  },
  {
    id: 'pair-mindfulness-focus',
    ebookTitle: 'Mindfulness & Focus',
    audioTitle: 'Mindfulness & Focus (Audio)',
    ebookMeta: 'PDF • 3.8 MB',
    audioMeta: '1:46:20 • 98.3 MB',
    shortBadge: 'MIND',
    coverGradient: 'from-indigo-500 via-blue-600 to-slate-900',
  },
];

export function getMappedPairIdsForPackage(packageName, allMappings = []) {
  const pkgMappings = allMappings.filter((m) => m.packageName === packageName);
  const matchedIds = new Set();

  PAIRED_PRODUCTS.forEach((pair) => {
    const hasPair = pkgMappings.some(
      (m) =>
        m.productTitle.toLowerCase() === pair.ebookTitle.toLowerCase() ||
        m.productTitle.toLowerCase() === pair.audioTitle.toLowerCase()
    );
    if (hasPair) matchedIds.add(pair.id);
  });

  return Array.from(matchedIds);
}

export function getPackageAccessType(packageName, allMappings = [], fallback = 'Full Access') {
  const match = allMappings.find((m) => m.packageName === packageName);
  if (!match) return fallback;
  return ACCESS_TYPES.includes(match.accessType) ? match.accessType : 'Full Access';
}

export function getMappedPairsDetailsForPackage(packageName, allMappings = []) {
  const pkgMappings = allMappings.filter((m) => m.packageName === packageName);
  const results = [];
  const usedTitles = new Set();

  PAIRED_PRODUCTS.forEach((pair) => {
    const matchedEbook = pkgMappings.find(
      (m) => m.productTitle.toLowerCase() === pair.ebookTitle.toLowerCase()
    );
    const matchedAudio = pkgMappings.find(
      (m) => m.productTitle.toLowerCase() === pair.audioTitle.toLowerCase()
    );

    if (matchedEbook || matchedAudio) {
      if (matchedEbook) usedTitles.add(matchedEbook.productTitle.toLowerCase());
      if (matchedAudio) usedTitles.add(matchedAudio.productTitle.toLowerCase());
      results.push({
        ...pair,
        accessType: matchedEbook?.accessType || matchedAudio?.accessType || 'Full Access',
        active: matchedEbook ? matchedEbook.active : Boolean(matchedAudio?.active),
      });
    }
  });

  pkgMappings.forEach((m, idx) => {
    if (usedTitles.has(m.productTitle.toLowerCase())) return;
    const baseTitle = m.productTitle.replace(/\s*\(Audio\)$/i, '').trim();
    const audioTitle = `${baseTitle} (Audio)`;
    usedTitles.add(baseTitle.toLowerCase());
    usedTitles.add(audioTitle.toLowerCase());

    results.push({
      id: `custom-${m.id || idx}`,
      ebookTitle: baseTitle,
      audioTitle,
      ebookMeta: 'PDF • 5.0 MB',
      audioMeta: '2:15:00 • 140.0 MB',
      shortBadge: baseTitle.slice(0, 4).toUpperCase(),
      coverGradient: 'from-indigo-600 via-violet-600 to-slate-900',
      accessType: m.accessType || 'Full Access',
      active: Boolean(m.active),
    });
  });

  return results;
}
