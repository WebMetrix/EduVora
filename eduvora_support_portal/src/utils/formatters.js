import { FALLBACK_AVATAR_BASE } from '../config/env';
import { translate } from '../i18n/I18nContext';

export function formatDateTime(isoString) {
  if (!isoString) return translate('common.justNow');
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function stripHtml(html) {
  if (!html) return '';
  if (typeof DOMParser === 'undefined') return String(html).replace(/<[^>]+>/g, '').trim();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent || '').trim();
}

export function buildAvatarUrl(name, bg = '5D1CF5') {
  const safeName = name || translate('common.customer');
  return `${FALLBACK_AVATAR_BASE}${encodeURIComponent(safeName)}&background=${bg}&color=fff&bold=true`;
}
