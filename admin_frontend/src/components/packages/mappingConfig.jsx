import { Crown, TrendingUp, Trophy, Gem } from 'lucide-react';

export const PACKAGE_PILL_STYLES = {
  'Starter Package': 'bg-indigo-100/80 text-indigo-700 border-indigo-200/70',
  'Bronze Package': 'bg-amber-100/80 text-amber-800 border-amber-200/80',
  'Silver Package': 'bg-slate-100 text-slate-700 border-slate-200/80',
  'Growth Package': 'bg-sky-100/80 text-sky-700 border-sky-200/70',
  'Pro Package': 'bg-sky-100/80 text-sky-700 border-sky-200/70',
  'Gold Package': 'bg-amber-100/80 text-amber-800 border-amber-200/80',
  'Premium Package': 'bg-emerald-100/80 text-emerald-700 border-emerald-200/70',
  'Diamond Package': 'bg-indigo-100/80 text-indigo-700 border-indigo-200/70',
  'Elite Package': 'bg-amber-100/80 text-amber-800 border-amber-200/80',
};

const THEME_VISUALS = {
  purple: { badgeClass: 'from-violet-600 via-purple-600 to-indigo-700', iconColor: 'text-amber-300', Icon: Crown },
  blue: { badgeClass: 'from-sky-600 via-blue-700 to-indigo-900', iconColor: 'text-sky-200', Icon: TrendingUp },
  amber: { badgeClass: 'from-amber-500 via-amber-600 to-stone-900', iconColor: 'text-amber-200', Icon: Trophy },
  dark: { badgeClass: 'from-slate-800 via-stone-900 to-amber-950', iconColor: 'text-amber-300', Icon: Gem },
};

const COVER_GRADIENTS = {
  tech: 'from-blue-600 via-indigo-700 to-slate-900',
  growth: 'from-amber-500 via-orange-600 to-stone-900',
  finance: 'from-emerald-600 via-teal-700 to-slate-900',
  mindset: 'from-violet-600 via-purple-700 to-indigo-950',
  career: 'from-sky-500 via-cyan-600 to-blue-900',
};

export const ACCESS_TYPES = ['Full Access', 'Limited Access'];

export function getPackagePillStyle(packageName = '') {
  if (PACKAGE_PILL_STYLES[packageName]) return PACKAGE_PILL_STYLES[packageName];
  const lower = String(packageName).toLowerCase();
  if (lower.includes('silver') || lower.includes('growth') || lower.includes('pro')) {
    return 'bg-sky-100/80 text-sky-700 border-sky-200/70';
  }
  if (lower.includes('gold') || lower.includes('bronze')) {
    return 'bg-amber-100/80 text-amber-800 border-amber-200/80';
  }
  if (lower.includes('diamond') || lower.includes('premium')) {
    return 'bg-emerald-100/80 text-emerald-700 border-emerald-200/70';
  }
  return 'bg-indigo-100/80 text-indigo-700 border-indigo-200/70';
}

export function getPackageVisual(pkg = {}) {
  const vis = THEME_VISUALS[pkg.theme] || THEME_VISUALS.purple;
  return {
    ...pkg,
    badgeClass: vis.badgeClass,
    iconColor: vis.iconColor,
    Icon: vis.Icon,
  };
}

export function getPairCoverGradient(coverTheme = 'tech') {
  return COVER_GRADIENTS[coverTheme] || COVER_GRADIENTS.tech;
}

export function getMappedPairIdsForPackage(packageId, allMappings = [], pairedProducts = []) {
  const pkgMappings = allMappings.filter((m) => Number(m.packageId) === Number(packageId));
  const matchedIds = new Set();

  pairedProducts.forEach((pair) => {
    const hasPair = pkgMappings.some(
      (m) =>
        (pair.ebookId && Number(m.ebookId) === Number(pair.ebookId)) ||
        (pair.chapterId && Number(m.chapterId) === Number(pair.chapterId))
    );
    if (hasPair) matchedIds.add(pair.id);
  });

  return Array.from(matchedIds);
}

export function getPackageAccessType(packageId, allMappings = [], fallback = 'Full Access') {
  const match = allMappings.find((m) => Number(m.packageId) === Number(packageId));
  if (!match) return fallback;
  return ACCESS_TYPES.includes(match.accessType) ? match.accessType : 'Full Access';
}

export function getMappedPairsDetailsForPackage(packageId, allMappings = [], pairedProducts = []) {
  const pkgMappings = allMappings.filter((m) => Number(m.packageId) === Number(packageId));
  const results = [];
  const usedIds = new Set();

  pairedProducts.forEach((pair) => {
    const matchedEbook = pkgMappings.find((m) => m.productType === 'eBook' && Number(m.ebookId) === Number(pair.ebookId));
    const matchedAudio = pkgMappings.find((m) => m.productType === 'Audio Book' && Number(m.chapterId) === Number(pair.chapterId));
    if (matchedEbook || matchedAudio) {
      if (matchedEbook) usedIds.add(`eb-${matchedEbook.ebookId}`);
      if (matchedAudio) usedIds.add(`ch-${matchedAudio.chapterId}`);
      results.push({
        ...pair,
        coverGradient: getPairCoverGradient(pair.coverTheme),
        accessType: matchedEbook?.accessType || matchedAudio?.accessType || 'Full Access',
        active: matchedEbook ? matchedEbook.active : Boolean(matchedAudio?.active),
      });
    }
  });

  pkgMappings.forEach((m, idx) => {
    const key = m.productType === 'eBook' ? `eb-${m.ebookId}` : `ch-${m.chapterId}`;
    if (usedIds.has(key)) return;
    usedIds.add(key);
    results.push({
      id: `custom-${m.id || idx}`,
      ebookTitle: m.productTitle,
      audioTitle: m.productType === 'Audio Book' ? m.productTitle : `${m.productTitle} (Audio)`,
      ebookMeta: 'PDF',
      audioMeta: 'Audio',
      shortBadge: String(m.productTitle || 'BK').slice(0, 4).toUpperCase(),
      coverGradient: getPairCoverGradient('tech'),
      accessType: m.accessType || 'Full Access',
      active: Boolean(m.active),
    });
  });

  return results;
}
