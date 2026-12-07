import { SUPPORT_API_URL, MIN_WITHDRAWAL_AMOUNT } from '../config/env';
import { mapZohoTicket, mapZohoConversations } from '../utils/zohoCleaner';
import { translate } from '../i18n/I18nContext';
import { getStoredJwtToken, clearSupportSession } from '../utils/sessionProfile';

async function apiRequest(path, options = {}) {
  const token = getStoredJwtToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${SUPPORT_API_URL}${path}`, {
    credentials: 'include',
    ...options,
    headers,
  });

  if (res.status === 401) {
    clearSupportSession();
    window.dispatchEvent(new Event('eduvora:unauthorized'));
  }

  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text || res.statusText };
  }

  if (!res.ok) {
    throw new Error(
      data.error ||
        data.message ||
        translate('errors.requestFailed', { status: res.status })
    );
  }
  return data;
}

export async function getTickets(email = '') {
  const query = email ? `?email=${encodeURIComponent(email)}` : '';
  const data = await apiRequest(`/tickets${query}`);
  return (data.tickets || []).map(mapZohoTicket);
}

export async function createTicket({ subject, category, priority, description, email, name }) {
  const created = await apiRequest('/tickets', {
    method: 'POST',
    body: JSON.stringify({
      subject: subject.trim(),
      category,
      priority,
      description: description.trim(),
      email: email.trim(),
      name: name.trim(),
    }),
  });
  return mapZohoTicket(created);
}

export async function getTicketConversations(ticketId) {
  const data = await apiRequest(`/tickets/${ticketId}/conversations`);
  return mapZohoConversations(data.messages || []);
}

export async function sendAgentReply(
  ticketId,
  { content, isInternal = false, toEmail = '', agentId = '', agentName = '', agentRole = '' }
) {
  return apiRequest(`/tickets/${ticketId}/agent-reply`, {
    method: 'POST',
    body: JSON.stringify({
      content: content.trim(),
      isInternal,
      toEmail,
      agentId,
      agentName,
      agentRole,
    }),
  });
}

export async function updateTicket(ticketId, patch) {
  return apiRequest(`/tickets/${ticketId}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
}

export async function getSupportAgents() {
  const data = await apiRequest('/agents');
  return Array.isArray(data.agents) ? data.agents : [];
}

export async function getFaqs() {
  const data = await apiRequest('/faqs');
  return {
    categories: Array.isArray(data.categories) ? data.categories : [],
    quickTopics: Array.isArray(data.quickTopics) ? data.quickTopics : [],
    faqs: (Array.isArray(data.faqs) ? data.faqs : []).map((f) => ({
      ...f,
      answer: (f.answer || '').replace(
        /\{\{MIN_WITHDRAWAL_AMOUNT\}\}/g,
        MIN_WITHDRAWAL_AMOUNT
      ),
    })),
  };
}

export async function saveFaqs({ categories, quickTopics, faqs }) {
  return apiRequest('/faqs', {
    method: 'PUT',
    body: JSON.stringify({ categories, quickTopics, faqs }),
  });
}

export async function deleteFaqApi(faqId) {
  return apiRequest(`/faqs/${faqId}`, {
    method: 'DELETE',
  });
}

export async function addCategoryApi(name) {
  return apiRequest('/categories', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

export async function editCategoryApi(oldName, newName) {
  return apiRequest('/categories', {
    method: 'PUT',
    body: JSON.stringify({ oldName, newName }),
  });
}

export async function deleteCategoryApi(name) {
  return apiRequest(`/categories/${encodeURIComponent(name)}`, {
    method: 'DELETE',
  });
}

export async function getAgentSettingsApi(agentId) {
  const qs = agentId ? `?agentId=${encodeURIComponent(agentId)}` : '';
  return apiRequest(`/settings${qs}`);
}

export async function saveAgentSettingsApi(payload) {
  return apiRequest('/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}