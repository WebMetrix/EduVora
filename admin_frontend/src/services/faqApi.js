const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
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

export const faqApi = {
  listAdminFaqs(params = {}) {
    const qs = new URLSearchParams();
    if (params.search) qs.set('search', params.search);
    if (params.category && params.category !== 'all') {
      qs.set('category', params.category);
    }
    if (params.status && params.status !== 'all') {
      qs.set('status', params.status);
    }
    if (params.isActive !== undefined && params.isActive !== 'all') {
      qs.set('isActive', String(params.isActive));
    }
    const query = qs.toString();
    return request(`/api/admin/faqs${query ? `?${query}` : ''}`);
  },

  createFaq(payload) {
    return request('/api/admin/faqs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateFaq(id, payload) {
    return request(`/api/admin/faqs/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  setFaqActive(id, isActive) {
    return request(`/api/admin/faqs/${encodeURIComponent(id)}/active`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: Boolean(isActive) }),
    });
  },

  getPublicFaqs(category = 'all') {
    const qs = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
    return request(`/api/faqs${qs}`);
  },
};
