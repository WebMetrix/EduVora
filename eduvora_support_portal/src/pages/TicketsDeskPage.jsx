import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import {
  STATUS_KEYS,
  QUEUE_FILTER_STATUS_KEYS,
  PRIORITY_KEYS,
  STATUS_STYLES,
  PRIORITY_STYLES,
} from '../config/env';
import { buildAvatarUrl } from '../utils/formatters';
import { useI18n } from '../i18n/I18nContext';

export default function TicketsDeskPage({
  tickets,
  categories,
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
}) {
  const { t, tRaw } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [replyMode, setReplyMode] = useState('public');
  const [replyText, setReplyText] = useState('');
  const [showCanned, setShowCanned] = useState(false);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(Boolean(selectedTicketId));
  const [mobileInfoOpen, setMobileInfoOpen] = useState(false);

  const cannedResponses = tRaw('ticketsDesk.cannedResponses') || [];

  const filteredTickets = useMemo(() => {
    return tickets.filter((tk) => {
      if (customerFilter && tk.customerEmail !== customerFilter) return false;
      if (statusFilter !== 'All' && tk.status !== statusFilter) return false;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        tk.displayId.toLowerCase().includes(q) ||
        tk.subject.toLowerCase().includes(q) ||
        tk.customerName.toLowerCase().includes(q) ||
        tk.customerEmail.toLowerCase().includes(q) ||
        tk.category.toLowerCase().includes(q)
      );
    });
  }, [tickets, searchQuery, statusFilter, customerFilter]);

  const activeTicket =
    tickets.find((tk) => tk.id === selectedTicketId) || filteredTickets[0] || null;

  const handlePickTicket = (ticket) => {
    onSelectTicket(ticket);
    setMobileDetailOpen(true);
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeTicket || isSendingReply) return;
    try {
      await onSendReply(
        activeTicket.id,
        replyText.trim(),
        replyMode === 'internal',
        activeTicket.customerEmail
      );
      setReplyText('');
      setShowCanned(false);
    } catch {
      // Error surfaced via actionError banner
    }
  };

  const selectableCategories = categories.filter((c) => c !== 'All' && c !== t('common.all'));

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
    <div className="bg-white rounded-2xl border border-[#ECEAF6] shadow-xs overflow-hidden flex flex-col lg:grid lg:grid-cols-[310px_minmax(0,1fr)_270px] h-[calc(100vh-148px)] lg:h-[calc(100vh-116px)] min-h-[540px]">
      {/* PANE 1: Ticket Queue */}
      <div
        className={`flex-col border-r border-[#ECEAF6] bg-white h-full overflow-hidden ${
          mobileDetailOpen ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="p-3.5 border-b border-[#ECEAF6] space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              {t('ticketsDesk.queueTitle', { count: filteredTickets.length })}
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('ticketsDesk.searchPlaceholder')}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#ECEAF6] bg-[#F8F7FC] text-xs focus:outline-none focus:border-[#5D1CF5] focus:bg-white"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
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
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {isLoading ? (
            <div className="p-8 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
              <span>{t('ticketsDesk.loadingQueue')}</span>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              {t('ticketsDesk.emptyQueue')}
            </div>
          ) : (
            filteredTickets.map((ticket) => {
              const isSelected = activeTicket?.id === ticket.id;
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => handlePickTicket(ticket)}
                  className={`w-full text-left p-3.5 transition-colors ${
                    isSelected
                      ? 'bg-[#F3EEFF]/70 border-l-4 border-l-[#5D1CF5]'
                      : 'hover:bg-[#F8F7FC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-[#5D1CF5]">{ticket.displayId}</span>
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
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="truncate">{ticket.customerName}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${
                        PRIORITY_STYLES[ticket.priority] || PRIORITY_STYLES.Medium
                      }`}
                    >
                      {t(`priorities.${ticket.priority}`) || ticket.priority}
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
          <div className="flex-1 flex items-center justify-center text-sm text-slate-400 p-6 text-center">
            {t('ticketsDesk.selectPrompt')}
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

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {isLoadingMessages ? (
                <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
                  <span>{t('ticketsDesk.loadingMessages')}</span>
                </div>
              ) : activeTicket.messages.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  {t('ticketsDesk.emptyMessages')}
                </div>
              ) : (
                activeTicket.messages.map((msg) => {
                  const isSupport = msg.sender === 'support';
                  const customerAvatar = buildAvatarUrl(activeTicket.customerName, '5D1CF5');
                  const supportAvatar = '/Eduvora.png';

                  if (msg.isInternal) {
                    return (
                      <div key={msg.id} className="flex flex-col items-end">
                        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs sm:text-sm text-amber-950">
                          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 mb-1">
                            <Lock className="w-3 h-3" /> {t('ticketsDesk.internalNoteBadge')}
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
                      <div
                        className={`flex items-end gap-2.5 max-w-[85%] ${
                          isSupport ? 'flex-row-reverse' : 'flex-row'
                        }`}
                      >
                        <img
                          src={isSupport ? supportAvatar : customerAvatar}
                          alt={isSupport ? t('brand.supportAgentAlt') : activeTicket.customerName}
                          className={`w-8 h-8 rounded-full shrink-0 border border-slate-200 bg-white shadow-xs ${
                            isSupport ? 'object-contain p-0.5' : 'object-cover'
                          }`}
                        />
                        <div
                          className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm whitespace-pre-wrap break-words ${
                            isSupport
                              ? 'bg-[#5D1CF5] text-white rounded-br-sm'
                              : 'bg-white border border-[#ECEAF6] text-slate-800 rounded-bl-sm'
                          }`}
                        >
                          {msg.text}
                        </div>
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-[#F8F7FC] p-0.5 border border-[#ECEAF6]">
                  <button
                    type="button"
                    onClick={() => setReplyMode('public')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      replyMode === 'public'
                        ? 'bg-[#5D1CF5] text-white'
                        : 'text-slate-600 hover:text-[#5D1CF5]'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" /> {t('ticketsDesk.publicReply')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyMode('internal')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      replyMode === 'internal'
                        ? 'bg-amber-500 text-white'
                        : 'text-slate-600 hover:text-amber-700'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" /> {t('ticketsDesk.internalNote')}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCanned((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#5D1CF5] bg-[#F3EEFF] hover:bg-purple-100"
                >
                  <Sparkles className="w-3.5 h-3.5" /> {t('ticketsDesk.cannedButton')}
                </button>
              </div>

              {showCanned && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2 rounded-xl bg-[#F8F7FC] border border-[#ECEAF6]">
                  {cannedResponses.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      onClick={() => {
                        setReplyText(c.text);
                        setShowCanned(false);
                      }}
                      className="text-left px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#5D1CF5] text-[11px] font-medium text-slate-700 truncate"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              )}

              <form onSubmit={handleSubmitReply} className="flex items-center gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  disabled={isSendingReply}
                  placeholder={
                    replyMode === 'internal'
                      ? t('ticketsDesk.placeholderInternal')
                      : t('ticketsDesk.placeholderPublic')
                  }
                  className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none ${
                    replyMode === 'internal'
                      ? 'border-amber-200 bg-amber-50/40 focus:border-amber-400'
                      : 'border-[#ECEAF6] bg-[#F8F7FC] focus:bg-white focus:border-[#5D1CF5]'
                  }`}
                />
                <button
                  type="submit"
                  disabled={isSendingReply || !replyText.trim()}
                  className={`p-2.5 rounded-xl text-white transition-colors disabled:opacity-50 ${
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
              </form>
            </div>
          </>
        )}
      </div>

      {/* PANE 3: Ticket Properties (Desktop) */}
      <div className="hidden lg:block border-l border-[#ECEAF6] bg-white p-4 overflow-y-auto">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-3">
          {t('ticketsDesk.propertiesTitle')}
        </h3>
        {renderPropertiesPanel()}
      </div>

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
