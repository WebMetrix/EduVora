import { translate } from '../i18n/I18nContext';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
)
  .trim()
  .replace(/\/$/, '');

export const SUPPORT_API_PREFIX = (
  import.meta.env.VITE_SUPPORT_API_PREFIX || '/support'
).trim();

export const SUPPORT_API_URL = `${API_BASE_URL}${SUPPORT_API_PREFIX}`;
export const SUPPORT_EMAIL = (import.meta.env.VITE_SUPPORT_EMAIL || '').trim();
export const SUPPORT_HOURS = (import.meta.env.VITE_SUPPORT_HOURS || '').trim();
export const MIN_WITHDRAWAL_AMOUNT = (
  import.meta.env.VITE_MIN_WITHDRAWAL_AMOUNT || '500'
).trim();
export const FALLBACK_AVATAR_BASE = (
  import.meta.env.VITE_FALLBACK_PROF_PICTURE || 'https://ui-avatars.com/api/?name='
).trim();

export const AGENT_PROFILE = {
  name: (import.meta.env.VITE_SUPPORT_AGENT_NAME || translate('brand.supportAgentAlt')).trim(),
  id: (import.meta.env.VITE_SUPPORT_AGENT_ID || 'EV-SUP-01').trim(),
  email: SUPPORT_EMAIL,
  role: translate('brand.agentRole'),
  initials: (import.meta.env.VITE_SUPPORT_AGENT_INITIALS || 'EV').trim(),
};

export const STATUS_KEYS = [
  'Open',
  'In Progress',
  'On Hold',
  'Escalated',
  'Resolved',
  'Closed',
];

export const QUEUE_FILTER_STATUS_KEYS = [
  'All',
  'Open',
  'In Progress',
  'Escalated',
  'Resolved',
];

export const PRIORITY_KEYS = ['Low', 'Medium', 'High'];

export const STATUS_STYLES = {
  Open: 'bg-blue-50 text-blue-700 border-blue-200',
  'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
  'On Hold': 'bg-slate-100 text-slate-700 border-slate-200',
  Escalated: 'bg-red-50 text-red-700 border-red-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Closed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export const PRIORITY_STYLES = {
  High: 'bg-red-50 text-red-600 border-red-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const USER_HELP_URL = (
  import.meta.env.VITE_USER_HELP_URL
).trim();

const toBool = (val, fallback = false) => {
  if (val === undefined || val === null || val === '') return fallback;
  return String(val).toLowerCase() === 'true';
};

const unescapeNewlines = (val = '') => String(val).replace(/\\n/g, '\n');

export const DEFAULT_AGENT_SETTINGS = {
  availability: import.meta.env.VITE_DEFAULT_AVAILABILITY || 'online',
  oooEnabled: false,
  oooMessage: unescapeNewlines(import.meta.env.VITE_DEFAULT_OOO_MESSAGE || ''),
  signature: unescapeNewlines(import.meta.env.VITE_DEFAULT_SIGNATURE || ''),
  enterToSend: toBool(import.meta.env.VITE_DEFAULT_ENTER_TO_SEND, false),
  autoAssignOnReply: toBool(import.meta.env.VITE_DEFAULT_AUTO_ASSIGN, true),
  includeSignatureByDefault: toBool(import.meta.env.VITE_DEFAULT_INCLUDE_SIGNATURE, true),
  defaultTab: import.meta.env.VITE_DEFAULT_START_TAB || 'tickets',
  ticketSort: import.meta.env.VITE_DEFAULT_TICKET_SORT || 'newest',
  autoRefreshSec: String(import.meta.env.VITE_DEFAULT_AUTO_REFRESH_SEC || '60'),
  compactQueue: toBool(import.meta.env.VITE_DEFAULT_COMPACT_QUEUE, false),
  language: import.meta.env.VITE_DEFAULT_LANGUAGE || 'en',
  notifications: {
    newTicket: { desktop: true, email: true, sound: true },
    customerReply: { desktop: true, email: false, sound: true },
    slaWarning: { desktop: true, email: true, sound: true },
    mentions: { desktop: true, email: false, sound: false },
  },
  macros: [],
};
