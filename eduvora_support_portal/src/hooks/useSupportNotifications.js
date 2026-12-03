import { useEffect, useRef } from 'react';
import { triggerSupportAlert } from '../utils/alerts';
import { useI18n } from '../i18n/I18nContext';

export function useSupportNotifications({
  tickets = [],
  isLoading = false,
  settings,
  onSelectTicket,
  onNavigateTickets,
}) {
  const { t } = useI18n();
  const prevMapRef = useRef(null);
  const alertedSlaRef = useRef(new Set());

  useEffect(() => {
    if (isLoading) return;

    const currentMap = new Map(
      tickets.map((tk) => [
        tk.id,
        {
          modified: tk.modifiedTime || tk.updatedAt || '',
          msgCount: Array.isArray(tk.messages) ? tk.messages.length : 0,
          status: tk.status,
        },
      ])
    );

    // First load: store baseline snapshot without firing alerts
    if (prevMapRef.current === null) {
      prevMapRef.current = currentMap;
      return;
    }

    const prevMap = prevMapRef.current;

    const openTicket = (ticket) => {
      onNavigateTickets?.();
      onSelectTicket?.(ticket);
    };

    for (const tk of tickets) {
      const prev = prevMap.get(tk.id);

      // 1. New Ticket Assigned / Arrived
      if (!prev) {
        triggerSupportAlert({
          eventKey: 'newTicket',
          title: t('settings.notifications.live.newTicketTitle', {
            id: tk.displayId || tk.id,
          }),
          body: t('settings.notifications.live.newTicketBody', {
            customer: tk.customerName || tk.customerEmail || '',
            subject: tk.subject || '',
          }),
          tag: `new-ticket-${tk.id}`,
          settings,
          onClick: () => openTicket(tk),
        });
        continue;
      }

      // 2. Customer Reply / Ticket Activity
      const currModified = tk.modifiedTime || tk.updatedAt || '';
      const currMsgCount = Array.isArray(tk.messages) ? tk.messages.length : 0;
      const latestMsg =
        Array.isArray(tk.messages) && tk.messages.length > 0
          ? tk.messages[tk.messages.length - 1]
          : null;
      const isCustomerUpdate =
        (currMsgCount > prev.msgCount && latestMsg?.sender !== 'support') ||
        (currModified && prev.modified && currModified !== prev.modified);

      if (isCustomerUpdate) {
        triggerSupportAlert({
          eventKey: 'customerReply',
          title: t('settings.notifications.live.customerReplyTitle', {
            id: tk.displayId || tk.id,
          }),
          body: t('settings.notifications.live.customerReplyBody', {
            subject: tk.subject || '',
          }),
          tag: `reply-${tk.id}`,
          settings,
          onClick: () => openTicket(tk),
        });
      }

      // 3. SLA Breach / Overdue Warning (fires once per ticket per session)
      const isClosed = ['Closed', 'Resolved'].includes(tk.status);
      const slaText = String(tk.slaDue || '').toLowerCase();
      const isSlaCritical =
        !isClosed && (slaText.includes('overdue') || slaText.includes('breach'));

      if (isSlaCritical && !alertedSlaRef.current.has(tk.id)) {
        alertedSlaRef.current.add(tk.id);
        triggerSupportAlert({
          eventKey: 'slaWarning',
          title: t('settings.notifications.live.slaWarningTitle', {
            id: tk.displayId || tk.id,
          }),
          body: t('settings.notifications.live.slaWarningBody', {
            subject: tk.subject || '',
          }),
          tag: `sla-${tk.id}`,
          settings,
          onClick: () => openTicket(tk),
        });
      }
    }

    prevMapRef.current = currentMap;
  }, [tickets, isLoading, settings, onSelectTicket, onNavigateTickets, t]);
}