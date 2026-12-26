export const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'auth',
  'checkout',
  'dashboard',
  'faq',
  'legal',
  'login',
  'logout',
  'profile',
  'register',
  'settings',
  'signup',
  'wallet',
]);

export function normalizeSlug(value = '') {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function toSlugPath(slug = '', prefix = '') {
  const clean = normalizeSlug(slug);
  if (!clean) return '/';
  const cleanPrefix = normalizeSlug(prefix);
  return cleanPrefix ? `/${cleanPrefix}/${clean}` : `/${clean}`;
}