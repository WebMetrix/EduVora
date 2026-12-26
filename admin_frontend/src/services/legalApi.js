import { normalizeSlug } from '../utils/slug';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const legalApi = {
  listAdminDocuments(params = {}) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.documentType && params.documentType !== 'all') {
      qs.set('documentType', params.documentType);
    }
    if (params.status && params.status !== 'all') {
      qs.set('status', params.status);
    }
    if (params.isActive !== undefined && params.isActive !== 'all') {
      qs.set('isActive', String(params.isActive));
    }
    const query = qs.toString();
    return request(`/api/admin/legal${query ? `?${query}` : ''}`);
  },

  createDocument(payload) {
    const slug = normalizeSlug(payload.slug || payload.title);
    return request('/api/admin/legal', {
      method: 'POST',
      body: JSON.stringify({ ...payload, slug, urlPath: `/${slug}` }),
    });
  },

  updateDocument(id, payload) {
    const slug = normalizeSlug(payload.slug || payload.title);
    return request(`/api/admin/legal/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ ...payload, slug, urlPath: `/${slug}` }),
    });
  },

  setDocumentActive(id, isActive) {
    return request(`/api/admin/legal/${encodeURIComponent(id)}/active`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: Boolean(isActive) }),
    });
  },

  getPublicDocumentBySlug(rawSlug) {
    const slug = normalizeSlug(rawSlug);
    return request(`/api/legal/${encodeURIComponent(slug)}`);
  },
};