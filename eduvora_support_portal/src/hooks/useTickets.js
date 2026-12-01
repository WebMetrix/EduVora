import { useState, useEffect, useCallback } from 'react';
import {
  getTickets,
  createTicket,
  getTicketConversations,
  sendAgentReply,
  updateTicket,
} from '../services/supportApi';
import { useI18n } from '../i18n/I18nContext';

export function useTickets() {
  const { t } = useI18n();
  const [tickets, setTickets] = useState([]);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [isUpdatingTicket, setIsUpdatingTicket] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const refreshTickets = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const list = await getTickets();
      setTickets(list);
      setSelectedTicketId((prev) => prev || list[0]?.id || null);
    } catch (err) {
      setError(err.message || t('errors.loadTickets'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    refreshTickets();
  }, [refreshTickets]);

  const loadConversations = useCallback(
    async (ticketId, fallbackTicket = null) => {
      if (!ticketId) return;
      setSelectedTicketId(ticketId);
      setIsLoadingMessages(true);
      setActionError('');
      try {
        const messages = await getTicketConversations(ticketId);
        setTickets((prev) =>
          prev.map((ticket) => {
            if (ticket.id !== ticketId) return ticket;
            const resolvedMessages =
              messages.length > 0
                ? messages
                : fallbackTicket?.description || ticket.description
                ? [
                    {
                      id: `desc-${ticket.id}`,
                      sender: 'user',
                      isInternal: false,
                      text: fallbackTicket?.description || ticket.description,
                      time: ticket.createdAt,
                    },
                  ]
                : [];
            return { ...ticket, messages: resolvedMessages, messagesLoaded: true };
          })
        );
      } catch (err) {
        setActionError(err.message || t('errors.loadConversations'));
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [t]
  );

  const submitNewTicket = useCallback(async (payload) => {
    setActionError('');
    const created = await createTicket(payload);
    const hydrated = {
      ...created,
      messages: created.description
        ? [
            {
              id: `desc-${created.id}`,
              sender: 'user',
              isInternal: false,
              text: created.description,
              time: created.createdAt,
            },
          ]
        : [],
      messagesLoaded: true,
    };
    setTickets((prev) => [hydrated, ...prev]);
    setSelectedTicketId(hydrated.id);
    return hydrated;
  }, []);

  const submitReply = useCallback(
    async (ticketId, content, isInternal, toEmail) => {
      if (!content.trim()) return;
      setIsSendingReply(true);
      setActionError('');
      try {
        await sendAgentReply(ticketId, { content, isInternal, toEmail });
        const newMsg = {
          id: `local-${Date.now()}`,
          sender: 'support',
          isInternal,
          text: content.trim(),
          time: t('common.justNow'),
        };
        setTickets((prev) =>
          prev.map((ticket) =>
            ticket.id === ticketId
              ? {
                  ...ticket,
                  updatedAt: t('common.justNow'),
                  messages: [...ticket.messages, newMsg],
                }
              : ticket
          )
        );
      } catch (err) {
        setActionError(err.message || t('errors.sendReply'));
        throw err;
      } finally {
        setIsSendingReply(false);
      }
    },
    [t]
  );

  const patchTicket = useCallback(
    async (ticketId, patch) => {
      setIsUpdatingTicket(true);
      setActionError('');
      try {
        await updateTicket(ticketId, patch);
        setTickets((prev) =>
          prev.map((ticket) =>
            ticket.id === ticketId
              ? { ...ticket, ...patch, updatedAt: t('common.justNow') }
              : ticket
          )
        );
      } catch (err) {
        setActionError(err.message || t('errors.updateTicket'));
      } finally {
        setIsUpdatingTicket(false);
      }
    },
    [t]
  );

  return {
    tickets,
    selectedTicketId,
    setSelectedTicketId,
    isLoading,
    isLoadingMessages,
    isSendingReply,
    isUpdatingTicket,
    error,
    actionError,
    setActionError,
    refreshTickets,
    loadConversations,
    submitNewTicket,
    submitReply,
    patchTicket,
  };
}
