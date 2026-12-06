import { useState, useEffect, useCallback, useRef } from 'react';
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

  const selectedTicketIdRef = useRef(null);
  useEffect(() => {
    selectedTicketIdRef.current = selectedTicketId;
  }, [selectedTicketId]);

  const loadConversations = useCallback(
    async (ticketId, fallbackTicket = null, { silent = false } = {}) => {
      if (!ticketId) return;
      if (!silent) {
        setSelectedTicketId(ticketId);
        setIsLoadingMessages(true);
        setActionError('');
      }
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
        if (!silent) {
          setActionError(err.message || t('errors.loadConversations'));
        }
      } finally {
        if (!silent) {
          setIsLoadingMessages(false);
        }
      }
    },
    [t]
  );

  const refreshTickets = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const list = await getTickets();

      setTickets((prevTickets) => {
        const prevById = new Map(prevTickets.map((tk) => [tk.id, tk]));
        return list.map((tk) => {
          const existing = prevById.get(tk.id);
          return {
            ...tk,
            messages:
              Array.isArray(tk.messages) && tk.messages.length > 0
                ? tk.messages
                : existing?.messages || [],
            messagesLoaded: Boolean(existing?.messagesLoaded || tk.messagesLoaded),
          };
        });
      });

      const currentOpenId = selectedTicketIdRef.current;
      const openTicket = currentOpenId
        ? list.find((tk) => tk.id === currentOpenId) || null
        : null;

      // Never auto-select list[0]; only clear if the open ticket no longer exists
      setSelectedTicketId(openTicket ? openTicket.id : null);

      // Silently refresh the open ticket's messages in the background
      if (openTicket) {
        loadConversations(openTicket.id, openTicket, { silent: true });
      }
    } catch (err) {
      setError(err.message || t('errors.loadTickets'));
    } finally {
      setIsLoading(false);
    }
  }, [t, loadConversations]);

  useEffect(() => {
    refreshTickets();
  }, [refreshTickets]);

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
    async (ticketId, content, isInternal, toEmail, agentMeta = {}) => {
      if (!content.trim()) return;
      setIsSendingReply(true);
      setActionError('');
      try {
        const created = await sendAgentReply(ticketId, {
          content,
          isInternal,
          toEmail,
          agentId: agentMeta.agentId || '',
          agentName: agentMeta.agentName || '',
          agentRole: agentMeta.agentRole || '',
        });

        const newMsg = {
          id: String(created?.id || `local-${Date.now()}`),
          sender: 'support',
          isInternal,
          agentId: created?.agentId || agentMeta.agentId || null,
          agentName: created?.agentName || agentMeta.agentName || '',
          agentRole: created?.agentRole || agentMeta.agentRole || '',
          text: content.trim(),
          time: t('common.justNow'),
        };

        setTickets((prev) =>
          prev.map((ticket) =>
            ticket.id === ticketId
              ? {
                  ...ticket,
                  updatedAt: t('common.justNow'),
                  messages: [...(ticket.messages || []), newMsg],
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
        const updated = await updateTicket(ticketId, patch);
        const hasAssignmentChange = Object.prototype.hasOwnProperty.call(
          patch || {},
          'assigneeId'
        );
        const { assigneeName, ...restPatch } = patch || {};

        setTickets((prev) =>
          prev.map((ticket) => {
            if (ticket.id !== ticketId) return ticket;
            return {
              ...ticket,
              ...restPatch,
              ...(hasAssignmentChange
                ? {
                    assigneeId:
                      updated?.portalAssigneeId ?? patch.assigneeId ?? null,
                    assignee:
                      updated?.portalAssigneeName ||
                      assigneeName ||
                      t('common.unassigned'),
                  }
                : {}),
              updatedAt: t('common.justNow'),
            };
          })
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