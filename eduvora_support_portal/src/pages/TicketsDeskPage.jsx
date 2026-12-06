import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  Send,
  Lock,
  Globe,
  ArrowLeft,
  Info,
  X,
  Plus,
  Sparkles,
  CheckCircle2,
  Mail,
  Clock,
  Tag,
  Flag,
  Loader2,
  AlertCircle,
  FileSignature,
  UserCheck,
} from 'lucide-react';
import {
  STATUS_KEYS,
  QUEUE_FILTER_STATUS_KEYS,
  PRIORITY_KEYS,
  STATUS_STYLES,
  PRIORITY_STYLES,
} from '../config/env';
import { buildAvatarUrl } from '../utils/formatters';
import {
  escapeHtml,
  isHtmlString,
  sanitizeSignatureHtml,
} from '../utils/signatureTemplate';
import { useI18n } from '../i18n/I18nContext';

const PRIORITY_WEIGHT = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
};

const getTicketTime = (ticket, preferCreated = false) => {
  const raw = preferCreated
    ? ticket?.createdTime || ticket?.createdAt || ticket?.modifiedTime || ticket?.updatedAt
    : ticket?.modifiedTime || ticket?.updatedAt || ticket?.createdTime || ticket?.createdAt;
  const ts = new Date(raw || 0).getTime();
  return Number.isNaN(ts) ? 0 : ts;
};

export default function TicketsDeskPage({
  tickets = [],
  categories = [],
  agents = [],
  selectedTicketId,
  isLoading,
  isLoadingMessages,
  isSendingReply,
  isUpdatingTicket,
  actionError,
  onSelectTicket,
  onSendReply,
  onUpdateTicket,
  onOpenNewTicket,
  customerFilter,
  onClearCustomerFilter,
  ticketSort = 'newest',
  compactQueue = false,
  agentSettings = {},
}) {
  const { t, tRaw } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [replyMode, setReplyMode] = useState('public');
  const [replyText, setReplyText] = useState('');
  const [showCanned, setShowCanned] = useState(false);
  const [attachSignature, setAttachSignature] = useState(
    Boolean(agentSettings.includeSignatureByDefault ?? true)
  );
  const [mobileDetailOpen, setMobileDetailOpen] = useState(Boolean(selectedTicketId));
  const [mobileInfoOpen, setMobileInfoOpen] = useState(false);

  const messagesContainerRef = useRef(null);
  const lastActiveTicketRef = useRef(null);
  const prevTicketIdRef = useRef(null);

  useEffect(() => {
    setAttachSignature(Boolean(agentSettings.includeSignatureByDefault ?? true));
  }, [agentSettings.includeSignatureByDefault]);

  const savedMacros = Array.isArray(agentSettings.macros) ? agentSettings.macros : [];
  const fallbackCanned = tRaw('ticketsDesk.cannedResponses') || [];

  const macroOptions = useMemo(() => {
    if (savedMacros.length > 0) {
      return savedMacros.map((m) => ({
        id: m.id,
        shortcut: m.shortcut || '',
        label: m.title,
        text: m.body,
      }));
    }
    return fallbackCanned.map((c, idx) => ({
      id: `canned_${idx}`,
      shortcut: '',
      label: c.label,
      text: c.text,
    }));
  }, [savedMacros, fallbackCanned]);

  const slashMatches = useMemo(() => {
    const trimmed = replyText.trim();
    if (!trimmed.startsWith('/') || trimmed.includes(' ') || savedMacros.length === 0) {
      return [];
    }
    const query = trimmed.toLowerCase();
    return savedMacros.filter(
      (m) =>
        String(m.shortcut || '').toLowerCase().startsWith(query) ||
        String(m.title || '').toLowerCase().includes(query.slice(1))
    );
  }, [replyText, savedMacros]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((tk) => {
      if (customerFilter && tk.customerEmail !== customerFilter) return false;
      if (statusFilter !== 'All' && tk.status !== statusFilter) return false;
      if (assigneeFilter === 'mine' && tk.assigneeId !== agentSettings?.agentId) return false;
      if (assigneeFilter === 'unassigned' && tk.assigneeId) return false;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        String(tk.displayId || '').toLowerCase().includes(q) ||
        String(tk.subject || '').toLowerCase().includes(q) ||
        String(tk.customerName || '').toLowerCase().includes(q) ||
        String(tk.customerEmail || '').toLowerCase().includes(q) ||
        String(tk.category || '').toLowerCase().includes(q) ||
        String(tk.assignee || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, searchQuery, statusFilter, assigneeFilter, customerFilter, agentSettings?.agentId]);

  const sortedTickets = useMemo(() => {
    const list = [...filteredTickets];

    if (ticketSort === 'oldest') {
      return list.sort((a, b) => getTicketTime(a, true) - getTicketTime(b, true));
    }

    if (ticketSort === 'priority') {
      return list.sort((a, b) => {
        const diff =
          (PRIORITY_WEIGHT[String(b.priority || '').toLowerCase()] || 0) -
          (PRIORITY_WEIGHT[String(a.priority || '').toLowerCase()] || 0);
        return diff !== 0 ? diff : getTicketTime(b) - getTicketTime(a);
      });
    }

    return list.sort((a, b) => getTicketTime(b) - getTicketTime(a));
  }, [filteredTickets, ticketSort]);

  // Only match the explicitly selected ticket; never auto-fallback to sortedTickets[0].
  // During a refresh (isLoading), keep showing the last open ticket so it doesn't close.
  const matchedTicket = useMemo(() => {
    if (!selectedTicketId) return null;
    return tickets.find((tk) => tk.id === selectedTicketId) || null;
  }, [tickets, selectedTicketId]);

  if (matchedTicket) {
    lastActiveTicketRef.current = matchedTicket;
  } else if (!selectedTicketId) {
    lastActiveTicketRef.current = null;
  }

  const activeTicket =
    matchedTicket || (isLoading && selectedTicketId ? lastActiveTicketRef.current : null);

  // Scroll to the latest message whenever a ticket opens or new messages load
  const messageCount = activeTicket?.messages?.length || 0;
  useEffect(() => {
    if (!activeTicket || isLoadingMessages) return;
    const el = messagesContainerRef.current;
    if (!el) return;

    const switchedTicket = prevTicketIdRef.current !== activeTicket.id;
    prevTicketIdRef.current = activeTicket.id;

    requestAnimationFrame(() => {
      if (switchedTicket) {
        el.scrollTop = el.scrollHeight;
      } else {
        el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
      }
    });
  }, [activeTicket?.id, messageCount, isLoadingMessages]);

  const handlePickTicket = (ticket) => {
    onSelectTicket(ticket);
    setMobileDetailOpen(true);
  };

  const hasSignature = Boolean(String(agentSettings.signature || '').trim());

  const currentAgentId = String(agentSettings?.agentId || '').trim();
  const assignedAgentId = String(activeTicket?.assigneeId || '').trim();
  const isAssignedToMe = Boolean(
    currentAgentId && assignedAgentId && assignedAgentId === currentAgentId
  );
  const canReply = isAssignedToMe;

  const handleSubmitReply = async (e) => {
    e?.preventDefault();
    const cleanBody = replyText.trim();
    if (!cleanBody || !activeTicket || isSendingReply || !canReply) return;

    const isInternal = replyMode === 'internal';
    const sig = String(agentSettings.signature || '').trim();
    const shouldAppendSig =
      !isInternal && attachSignature && sig && !cleanBody.endsWith(sig);

    let finalContent = cleanBody;
    if (shouldAppendSig) {
      if (isHtmlString(sig)) {
        const bodyHtml = escapeHtml(cleanBody).replace(/\r?\n/g, '<br />');
        finalContent = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#0f172a;line-height:1.6;">${bodyHtml}</div><br />${sig}`;
      } else {
        finalContent = `${cleanBody}\n\n${sig}`;
      }
    }

    try {
      await onSendReply(
        activeTicket.id,
        finalContent,
        isInternal,
        activeTicket.customerEmail,
        {
          agentId: agentSettings.agentId || '',
          agentName: agentSettings.displayName || '',
          agentRole: agentSettings.roleTitle || '',
        }
      );

      setReplyText('');
      setShowCanned(false);
    } catch {
      // Error surfaced via actionError banner
    }
  };

  const handleComposerKeyDown = (e) => {
    if (!canReply || e.key !== 'Enter') return;

    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      handleSubmitReply();
      return;
    }

    if (agentSettings.enterToSend && !e.shiftKey) {
      e.preventDefault();
      handleSubmitReply();
    }
  };

  const selectableCategories = categories.filter(
    (c) => c !== 'All' && c !== t('common.all')
  );

  const renderPropertiesPanel = () => {
    if (!activeTicket) return null;

    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[#ECEAF6] bg-[#FCFBFF] p-3.5 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <img
              src={buildAvatarUrl(activeTicket.customerName, '5D1CF5')}
              alt={activeTicket.customerName}
              className="w-10 h-10 rounded-full object-cover border border-purple-200"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {activeTicket.customerName}
              </p>
              <p className="text-[11px] text-slate-500">
                {t('ticketsDesk.channelPrefix', { channel: activeTicket.channel })}
              </p>
            </div>
          </div>
          {activeTicket.customerEmail && (
            <div className="text-xs text-slate-600 flex items-center gap-2 truncate">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{activeTicket.customerEmail}</span>
            </div>
          )}
          <div className="text-xs text-slate-600 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{t('ticketsDesk.slaPrefix', { sla: activeTicket.slaDue })}</span>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                <UserCheck className="w-3.5 h-3.5" /> {t('ticketsDesk.assigneeLabel')}
              </label>
              {currentAgentId &&
                (isAssignedToMe ? (
                  <button
                    type="button"
                    disabled={isUpdatingTicket}
                    onClick={() =>
                      onUpdateTicket(activeTicket.id, {
                        assigneeId: null,
                        assigneeName: null,
                      })
                    }
                    className="text-[11px] font-semibold text-rose-600 hover:underline disabled:opacity-50"
                  >
                    {t('ticketsDesk.unassign')}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isUpdatingTicket}
                    onClick={() =>
                      onUpdateTicket(activeTicket.id, {
                        assigneeId: currentAgentId,
                        assigneeName: agentSettings.displayName || '',
                      })
                    }
                    className="text-[11px] font-semibold text-[#5D1CF5] hover:underline disabled:opacity-50"
                  >
                    {t('ticketsDesk.assignToMe')}
                  </button>
                ))}
            </div>
            <select
              disabled={isUpdatingTicket}
              value={activeTicket.assigneeId || ''}
              onChange={(e) => {
                const selectedId = e.target.value || null;
                const picked = agents.find((a) => a.agentId === selectedId);
                onUpdateTicket(activeTicket.id, {
                  assigneeId: selectedId,
                  assigneeName: picked?.displayName || null,
                });
              }}
              className="w-full px-3 py-2 rounded-xl border border-[#ECEAF6] bg-white text-xs font-medium text-slate-800 focus:outline-none focus:border-[#5D1CF5] disabled:opacity-60"
            >
              <option value="">{t('common.unassigned')}</option>
              {agents.map((ag) => (
                <option key={ag.agentId} value={ag.agentId}>
                  {ag.displayName}
                  {ag.oooEnabled ? ` (${t('ticketsDesk.oooShort')})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {t('ticketsDesk.statusLabel')}
            </label>
            <select
              disabled={isUpdatingTicket}
              value={activeTicket.status}
              onChange={(e) => onUpdateTicket(activeTicket.id, { status: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#ECEAF6] bg-white text-xs font-medium text-slate-800 focus:outline-none focus:border-[#5D1CF5] disabled:opacity-60"
            >
              {STATUS_KEYS.map((st) => (
                <option key={st} value={st}>
                  {t(`statuses.${st}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
              <Flag className="w-3.5 h-3.5" /> {t('ticketsDesk.priorityLabel')}
            </label>
            <select
              disabled={isUpdatingTicket}
              value={activeTicket.priority}
              onChange={(e) => onUpdateTicket(activeTicket.id, { priority: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#ECEAF6] bg-white text-xs font-medium text-slate-800 focus:outline-none focus:border-[#5D1CF5] disabled:opacity-60"
            >
              {PRIORITY_KEYS.map((pr) => (
                <option key={pr} value={pr}>
                  {t(`priorities.${pr}`)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
              <Tag className="w-3.5 h-3.5" /> {t('ticketsDesk.categoryLabel')}
            </label>
            <select
              disabled={isUpdatingTicket}
              value={activeTicket.category}
              onChange={(e) => onUpdateTicket(activeTicket.id, { category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#ECEAF6] bg-white text-xs font-medium text-slate-800 focus:outline-none focus:border-[#5D1CF5] disabled:opacity-60"
            >
              {(selectableCategories.length ? selectableCategories : [activeTicket.category]).map(
                (cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                )
              )}
            </select>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`bg-white rounded-2xl border border-[#ECEAF6] shadow-xs overflow-hidden flex flex-col h-[calc(100vh-148px)] lg:h-[calc(100vh-124px)] min-h-[480px] ${
        activeTicket
          ? 'lg:grid lg:grid-cols-[310px_minmax(0,1fr)_270px]'
          : 'lg:grid lg:grid-cols-[320px_minmax(0,1fr)]'
      }`}
    >
      {/* PANE 1: Ticket Queue */}
      <div
        className={`flex-col border-r border-[#ECEAF6] bg-white h-full overflow-hidden ${
          mobileDetailOpen ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="p-3.5 border-b border-[#ECEAF6] space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              {t('ticketsDesk.queueTitle', { count: sortedTickets.length })}
            </h2>
            <button
              type="button"
              onClick={onOpenNewTicket}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#5D1CF5] text-white text-[11px] font-semibold hover:bg-[#4B14CC]"
            >
              <Plus className="w-3.5 h-3.5" /> {t('common.new')}
            </button>
          </div>

          {customerFilter && (
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#F3EEFF] text-[#5D1CF5] text-[11px] font-medium">
              <span className="truncate">
                {t('ticketsDesk.filteredPrefix', { email: customerFilter })}
              </span>
              <button type="button" onClick={onClearCustomerFilter} className="ml-2">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              data-shortcut-search="true"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('ticketsDesk.searchPlaceholder')}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#ECEAF6] bg-[#F8F7FC] text-xs focus:outline-none focus:border-[#5D1CF5] focus:bg-white"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {QUEUE_FILTER_STATUS_KEYS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                  statusFilter === st
                    ? 'bg-[#5D1CF5] text-white'
                    : 'bg-[#F3EEFF] text-[#5D1CF5] hover:bg-purple-100'
                }`}
              >
                {st === 'All' ? t('common.all') : t(`statuses.${st}`)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-[#F8F7FC] border border-[#ECEAF6]">
            {[
              { id: 'all', label: t('ticketsDesk.filterAllAgents') },
              { id: 'mine', label: t('ticketsDesk.filterAssignedToMe') },
              { id: 'unassigned', label: t('ticketsDesk.filterUnassigned') },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAssigneeFilter(tab.id)}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors truncate ${
                  assigneeFilter === tab.id
                    ? 'bg-white text-[#5D1CF5] shadow-2xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {isLoading && sortedTickets.length === 0 ? (
            <div className="p-8 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
              <span>{t('ticketsDesk.loadingQueue')}</span>
            </div>
          ) : sortedTickets.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              {t('ticketsDesk.emptyQueue')}
            </div>
          ) : (
            sortedTickets.map((ticket) => {
              const isSelected = activeTicket?.id === ticket.id;
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => handlePickTicket(ticket)}
                  className={`w-full text-left transition-colors ${
                    compactQueue ? 'px-3 py-2' : 'p-3.5'
                  } ${
                    isSelected
                      ? 'bg-[#F3EEFF]/70 border-l-4 border-l-[#5D1CF5]'
                      : 'hover:bg-[#F8F7FC]'
                  }`}
                >
                  <div
                    className={`flex items-center justify-between gap-2 ${
                      compactQueue ? 'mb-0.5' : 'mb-1'
                    }`}
                  >
                    <span
                      className={`font-bold text-[#5D1CF5] ${
                        compactQueue ? 'text-[11px]' : 'text-xs'
                      }`}
                    >
                      {ticket.displayId}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        STATUS_STYLES[ticket.status] || STATUS_STYLES.Open
                      }`}
                    >
                      {t(`statuses.${ticket.status}`) || ticket.status}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 line-clamp-1">
                    {ticket.subject}
                  </p>
                  <div
                    className={`flex items-center justify-between text-slate-500 ${
                      compactQueue ? 'mt-0.5 text-[10px]' : 'mt-1 text-[11px]'
                    }`}
                  >
                    <span className="truncate">{ticket.customerName}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${
                        PRIORITY_STYLES[ticket.priority] || PRIORITY_STYLES.Medium
                      }`}
                    >
                      {t(`priorities.${ticket.priority}`) || ticket.priority}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                    <UserCheck className="w-3 h-3 shrink-0" />
                    <span className="truncate">
                      {ticket.assigneeId ? ticket.assignee : t('common.unassigned')}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* PANE 2: Conversation Thread */}
      <div
        className={`flex-col h-full overflow-hidden bg-[#F8F7FC]/60 ${
          mobileDetailOpen ? 'flex' : 'hidden lg:flex'
        }`}
      >
        {!activeTicket ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#F3EEFF] text-[#5D1CF5] flex items-center justify-center mb-3">
              <Mail className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              {t('ticketsDesk.selectPrompt')}
            </p>
          </div>
        ) : (
          <>
            <div className="px-4 py-3 bg-white border-b border-[#ECEAF6] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileDetailOpen(false)}
                  className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                  aria-label={t('ticketsDesk.backAria')}
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#5D1CF5]">
                      {activeTicket.displayId}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        STATUS_STYLES[activeTicket.status] || STATUS_STYLES.Open
                      }`}
                    >
                      {t(`statuses.${activeTicket.status}`) || activeTicket.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                    {activeTicket.subject}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMobileInfoOpen(true)}
                className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#ECEAF6] text-xs font-medium text-slate-700 hover:bg-[#F3EEFF]"
              >
                <Info className="w-3.5 h-3.5 text-[#5D1CF5]" />
                {t('ticketsDesk.infoButton')}
              </button>
            </div>

            {actionError && (
              <div className="mx-4 mt-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <div
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-4"
            >
              {isLoadingMessages ? (
                <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
                  <span>{t('ticketsDesk.loadingMessages')}</span>
                </div>
              ) : (activeTicket.messages || []).length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  {t('ticketsDesk.emptyMessages')}
                </div>
              ) : (
                activeTicket.messages.map((msg) => {
                  const isSupport = msg.sender === 'support';
                  const customerAvatar = buildAvatarUrl(activeTicket.customerName, '5D1CF5');
                  const supportAvatar = '/Eduvora.png';
                  const msgIsHtml = isHtmlString(msg.text);

                  if (msg.isInternal) {
                    return (
                      <div key={msg.id} className="flex flex-col items-end">
                        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs sm:text-sm text-amber-950">
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 mb-1">
                            <Lock className="w-3 h-3" />
                            <span>
                              {t('ticketsDesk.internalNoteBadge')}
                              {msg.agentName ? ` · ${msg.agentName}` : ''}
                            </span>
                          </div>
                          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        </div>
                        <span className="text-[11px] text-slate-400 mt-1 pr-1">{msg.time}</span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isSupport ? 'items-end' : 'items-start'}`}
                    >
                      {isSupport && (
                        <span className="text-[11px] font-semibold text-slate-500 mb-1 pr-11">
                          {msg.agentName || t('brand.supportAgentAlt')}
                        </span>
                      )}
                      <div
                        className={`flex items-end gap-2.5 max-w-[85%] ${
                          isSupport ? 'flex-row-reverse' : 'flex-row'
                        }`}
                      >
                        <img
                          src={isSupport ? supportAvatar : customerAvatar}
                          alt={
                            isSupport
                              ? msg.agentName || t('brand.supportAgentAlt')
                              : activeTicket.customerName
                          }
                          className={`w-8 h-8 rounded-full shrink-0 border border-slate-200 bg-white shadow-xs ${
                            isSupport ? 'object-contain p-0.5' : 'object-cover'
                          }`}
                        />
                        {msgIsHtml ? (
                          <div
                            className={`px-4 py-3 rounded-2xl text-xs sm:text-sm overflow-x-auto break-words ${
                              isSupport
                                ? 'bg-white border border-purple-200 text-slate-800 rounded-br-sm shadow-2xs'
                                : 'bg-white border border-[#ECEAF6] text-slate-800 rounded-bl-sm'
                            }`}
                            dangerouslySetInnerHTML={{
                              __html: sanitizeSignatureHtml(msg.text),
                            }}
                          />
                        ) : (
                          <div
                            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm whitespace-pre-wrap break-words ${
                              isSupport
                                ? 'bg-[#5D1CF5] text-white rounded-br-sm'
                                : 'bg-white border border-[#ECEAF6] text-slate-800 rounded-bl-sm'
                            }`}
                          >
                            {msg.text}
                          </div>
                        )}
                      </div>
                      <span
                        className={`text-[11px] text-slate-400 mt-1 ${
                          isSupport ? 'pr-11' : 'pl-11'
                        }`}
                      >
                        {msg.time}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <div className="bg-white border-t border-[#ECEAF6] p-3.5 space-y-2.5">
              {!canReply && (
                <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>
                      {assignedAgentId
                        ? t('ticketsDesk.replyBlockedOtherAgent', {
                            name: activeTicket.assignee,
                          })
                        : t('ticketsDesk.replyBlockedUnassigned')}
                    </span>
                  </div>
                  {currentAgentId && (
                    <button
                      type="button"
                      disabled={isUpdatingTicket}
                      onClick={() =>
                        onUpdateTicket(activeTicket.id, {
                          assigneeId: currentAgentId,
                          assigneeName: agentSettings.displayName || '',
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#5D1CF5] hover:bg-[#4B14CC] text-white text-[11px] font-semibold transition-colors disabled:opacity-50 shrink-0"
                    >
                      {assignedAgentId
                        ? t('ticketsDesk.takeOver')
                        : t('ticketsDesk.assignToMe')}
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-[#F8F7FC] p-0.5 border border-[#ECEAF6]">
                  <button
                    type="button"
                    disabled={!canReply}
                    onClick={() => setReplyMode('public')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                      replyMode === 'public'
                        ? 'bg-[#5D1CF5] text-white'
                        : 'text-slate-600 hover:text-[#5D1CF5]'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" /> {t('ticketsDesk.publicReply')}
                  </button>
                  <button
                    type="button"
                    disabled={!canReply}
                    onClick={() => setReplyMode('internal')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                      replyMode === 'internal'
                        ? 'bg-amber-500 text-white'
                        : 'text-slate-600 hover:text-amber-700'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" /> {t('ticketsDesk.internalNote')}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {replyMode === 'public' && hasSignature && (
                    <button
                      type="button"
                      disabled={!canReply}
                      onClick={() => setAttachSignature((prev) => !prev)}
                      title={t('ticketsDesk.signaturePreviewTitle')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                        attachSignature
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-white text-slate-500 border-[#ECEAF6] hover:text-slate-700'
                      }`}
                    >
                      <FileSignature className="w-3.5 h-3.5" />
                      {t('ticketsDesk.attachSignature')}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={!canReply}
                    onClick={() => setShowCanned((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#5D1CF5] bg-[#F3EEFF] hover:bg-purple-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> {t('ticketsDesk.cannedButton')}
                  </button>
                </div>
              </div>

              {canReply && showCanned && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2 rounded-xl bg-[#F8F7FC] border border-[#ECEAF6] max-h-40 overflow-y-auto">
                  {macroOptions.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setReplyText(m.text);
                        setShowCanned(false);
                      }}
                      className="text-left px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#5D1CF5] text-[11px] font-medium text-slate-700 flex items-center gap-1.5 min-w-0"
                    >
                      {m.shortcut && (
                        <code className="px-1.5 py-0.5 rounded bg-[#F3EEFF] text-[#5D1CF5] text-[10px] font-bold shrink-0">
                          {m.shortcut}
                        </code>
                      )}
                      <span className="truncate">{m.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {canReply && !showCanned && slashMatches.length > 0 && (
                <div className="p-2 rounded-xl bg-[#FCFBFF] border border-purple-200 space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 px-1">
                    {t('ticketsDesk.slashMacrosHint')}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {slashMatches.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setReplyText(m.body)}
                        className="text-left px-2.5 py-1.5 rounded-lg bg-white border border-purple-100 hover:border-[#5D1CF5] text-[11px] font-medium text-slate-700 flex items-center gap-1.5 min-w-0"
                      >
                        <code className="px-1.5 py-0.5 rounded bg-[#F3EEFF] text-[#5D1CF5] text-[10px] font-bold shrink-0">
                          {m.shortcut}
                        </code>
                        <span className="truncate">{m.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmitReply} className="space-y-1.5">
                <div className="flex items-end gap-2">
                  <textarea
                    rows={2}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    disabled={!activeTicket || isSendingReply || !canReply}
                    placeholder={
                      replyMode === 'internal'
                        ? t('ticketsDesk.placeholderInternal')
                        : t('ticketsDesk.placeholderPublic')
                    }
                    className={`flex-1 px-3.5 py-2 rounded-xl border text-xs sm:text-sm focus:outline-none resize-none disabled:opacity-50 disabled:cursor-not-allowed ${
                      replyMode === 'internal'
                        ? 'border-amber-200 bg-amber-50/40 focus:border-amber-400'
                        : 'border-[#ECEAF6] bg-[#F8F7FC] focus:bg-white focus:border-[#5D1CF5]'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={!activeTicket || isSendingReply || !canReply || !replyText.trim()}
                    className={`p-2.5 rounded-xl text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0 ${
                      replyMode === 'internal'
                        ? 'bg-amber-500 hover:bg-amber-600'
                        : 'bg-[#5D1CF5] hover:bg-[#4B14CC]'
                    }`}
                    aria-label={t('ticketsDesk.sendAria')}
                  >
                    {isSendingReply ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 px-1">
                  {agentSettings.enterToSend
                    ? t('ticketsDesk.enterToSendHint')
                    : t('ticketsDesk.ctrlEnterToSendHint')}
                </p>
              </form>
            </div>
          </>
        )}
      </div>

      {/* PANE 3: Ticket Properties (Desktop) */}
      {activeTicket && (
        <div className="hidden lg:block border-l border-[#ECEAF6] bg-white p-4 overflow-y-auto">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-3">
            {t('ticketsDesk.propertiesTitle')}
          </h3>
          {renderPropertiesPanel()}
        </div>
      )}

      {/* Mobile Slide-Up Properties Sheet */}
      {mobileInfoOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileInfoOpen(false)}
          />
          <div className="relative w-full bg-white rounded-t-3xl p-5 max-h-[80vh] overflow-y-auto z-10 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">
                {t('ticketsDesk.propertiesTitle')}
              </h3>
              <button
                type="button"
                onClick={() => setMobileInfoOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderPropertiesPanel()}
          </div>
        </div>
      )}
    </div>
  );
}