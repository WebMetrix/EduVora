import { formatDateTime, stripHtml } from './formatters';
import { translate } from '../i18n/I18nContext';

const HTML_TAG_REGEX = /<[a-z][\s\S]*>/i;

export function cleanZohoMessage(rawText) {
  if (!rawText) return '';
  return rawText
    .split(/\s*-{2,}\s*on\s+.+?\s+wrote\s*-{2,}/i)[0]
    .split(/\s*How would you rate our customer service\?/i)[0]
    .split(/\nOn\s+.+?wrote:\s*/i)[0]
    .trim();
}

export function isBounceMessage(item, text) {
  const from = (item.fromEmailAddress || item.author?.email || '').toLowerCase();
  if (from.includes('mailer-daemon') || from.includes('postmaster')) return true;
  return /this message was created automatically by mail delivery software|undelivered mail returned to sender|delivery status notification/i.test(
    text
  );
}

export function formatDisplayId(ticketNumber, fallbackId) {
  if (!ticketNumber) return String(fallbackId);
  const str = String(ticketNumber);
  return str.startsWith('#') ? str : `#${str}`;
}

export function mapZohoTicket(t) {
  const contactFullName = [t.contact?.firstName, t.contact?.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();

  return {
    id: String(t.id),
    displayId: formatDisplayId(t.ticketNumber, t.id),
    subject: t.subject || translate('common.untitledTicket'),
    category: (t.category || translate('common.general')).replace(/\s+and\s+/gi, ' & '),
    status: t.status || 'Open',
    priority: t.priority || 'Medium',
    channel: t.channel || translate('common.web'),
    customerName: contactFullName || t.contactName || translate('common.customer'),
    customerEmail: t.email || t.contact?.email || '',
    assigneeId: t.portalAssigneeId || null,
    assignee: t.portalAssigneeName || translate('common.unassigned'),
    slaDue: t.dueDate ? formatDateTime(t.dueDate) : translate('common.noSla'),
    updatedAt: formatDateTime(t.modifiedTime || t.createdTime),
    createdAt: formatDateTime(t.createdTime),
    rawUpdatedAt: t.modifiedTime || t.createdTime || null,
    description: stripHtml(t.description || ''),
    messages: [],
    messagesLoaded: false,
  };
}

export function mapZohoConversations(items = []) {
  return items
    .filter((item) => {
      const plainCheck = stripHtml(item.content || item.summary || '');
      return !isBounceMessage(item, plainCheck);
    })
    .map((item, idx) => {
      const rawSource = String(item.content || item.summary || '').trim();
      const isHtml =
        String(item.contentType || '').toLowerCase() === 'html' ||
        HTML_TAG_REGEX.test(rawSource);

      const text = isHtml
        ? cleanZohoMessage(rawSource)
        : cleanZohoMessage(stripHtml(rawSource));

      const isInternal = item.type === 'comment' && item.isPublic === false;
      const isSupport =
        item.direction === 'out' ||
        (item.type === 'comment' && item.commenter?.type === 'AGENT') ||
        isInternal;

      return {
        id: String(item.id || `msg-${idx}`),
        sender: isSupport ? 'support' : 'user',
        isInternal,
        agentId: item.agentId || null,
        agentName: item.agentName || '',
        agentRole: item.agentRole || '',
        text,
        time: formatDateTime(item.createdTime || item.commentedTime),
      };
    })
    .filter((m) => m.text)
    .reverse();
}