import React, { useState, useMemo } from 'react';
import {
  Ticket,
  Clock,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  UserX,
  Plus,
  ShieldCheck,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { AGENT_PROFILE, STATUS_STYLES, PRIORITY_STYLES } from '../config/env';
import { useI18n } from '../i18n/I18nContext';

export default function DashboardPage({
  tickets = [],
  currentAgentId = '',
  agentName = '',
  isLoading,
  error,
  onSelectTicket,
  onNavigate,
  onOpenFilteredQueue,
  onOpenNewTicket,
  onRefresh,
}) {
  const { t, tRaw } = useI18n();
  const [recentPage, setRecentPage] = useState(1);

  const cleanAgentId = String(currentAgentId || '').trim();
  const greetingName = String(agentName || AGENT_PROFILE.name || '').trim();

  const stats = useMemo(() => {
    let open = 0;
    let inProgress = 0;
    let escalated = 0;
    let resolved = 0;
    let myAssigned = 0;
    let myAssignedActive = 0;
    let unassigned = 0;
    let unassignedActive = 0;

    for (const tk of tickets) {
      const isClosed = tk.status === 'Resolved' || tk.status === 'Closed';

      if (tk.status === 'Open') open += 1;
      else if (tk.status === 'In Progress' || tk.status === 'On Hold') inProgress += 1;
      else if (tk.status === 'Escalated') escalated += 1;
      else if (isClosed) resolved += 1;

      const tkAssigneeId = String(tk.assigneeId || '').trim();
      if (!tkAssigneeId) {
        unassigned += 1;
        if (!isClosed) unassignedActive += 1;
      } else if (cleanAgentId && tkAssigneeId === cleanAgentId) {
        myAssigned += 1;
        if (!isClosed) myAssignedActive += 1;
      }
    }

    const active = open + inProgress + escalated;
    const resolutionRate = tickets.length
      ? `${Math.round((resolved / tickets.length) * 100)}%`
      : t('common.dash');

    return {
      open,
      inProgress,
      escalated,
      resolved,
      active,
      resolutionRate,
      myAssigned,
      myAssignedActive,
      unassigned,
      unassignedActive,
    };
  }, [tickets, cleanAgentId, t]);

  const highPriorityTickets = useMemo(() => {
    return [...tickets]
      .sort((a, b) => {
        const order = { Urgent: 0, High: 1, Medium: 2, Low: 3 };
        return (order[a.priority] ?? 2) - (order[b.priority] ?? 2);
      })
      .slice(0, 4);
  }, [tickets]);

  const perPage = 4;
  const totalPages = Math.max(1, Math.ceil(tickets.length / perPage));
  const recentTickets = tickets.slice((recentPage - 1) * perPage, recentPage * perPage);
  const workflowTips = tRaw('dashboard.workflowTips') || [];

  const handleOpenAssigneeQueue = (filterKey) => {
    if (typeof onOpenFilteredQueue === 'function') {
      onOpenFilteredQueue(filterKey);
    } else {
      onNavigate('tickets');
    }
  };

  const kpiCards = [
    {
      id: 'myAssigned',
      label: t('dashboard.kpi.myAssigned'),
      value: stats.myAssigned,
      subtext: t('dashboard.kpi.activeCount', { count: stats.myAssignedActive }),
      icon: UserCheck,
      bg: 'bg-[#F3EEFF]',
      color: 'text-[#5D1CF5]',
      onClick: () => handleOpenAssigneeQueue('mine'),
    },
    {
      id: 'unassigned',
      label: t('dashboard.kpi.unassigned'),
      value: stats.unassigned,
      subtext: t('dashboard.kpi.awaitingOwner', { count: stats.unassignedActive }),
      icon: UserX,
      bg: stats.unassigned > 0 ? 'bg-rose-50' : 'bg-slate-100',
      color: stats.unassigned > 0 ? 'text-rose-600' : 'text-slate-500',
      onClick: () => handleOpenAssigneeQueue('unassigned'),
    },
    {
      id: 'open',
      label: t('dashboard.kpi.open'),
      value: stats.open,
      icon: Ticket,
      bg: 'bg-blue-50',
      color: 'text-blue-600',
    },
    {
      id: 'inProgress',
      label: t('dashboard.kpi.inProgress'),
      value: stats.inProgress,
      icon: Clock,
      bg: 'bg-amber-50',
      color: 'text-amber-600',
    },
    {
      id: 'escalated',
      label: t('dashboard.kpi.escalated'),
      value: stats.escalated,
      icon: AlertTriangle,
      bg: 'bg-red-50',
      color: 'text-red-500',
    },
    {
      id: 'resolved',
      label: t('dashboard.kpi.resolved'),
      value: stats.resolved,
      icon: CheckCircle2,
      bg: 'bg-emerald-50',
      color: 'text-emerald-600',
    },
  ];

  return (
    <div className="space-y-5">
      {error && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="px-3 py-1 rounded-lg bg-white border border-red-200 font-semibold hover:bg-red-100 shrink-0"
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#F3EEFF]/60 border border-[#ECEAF6] p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">{t('dashboard.welcomeBack')}</p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5 truncate">
              {t('dashboard.welcomeGreeting', { name: greetingName })}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5">{t('dashboard.subtitle')}</p>
          </div>

          <div className="shrink-0 rounded-2xl bg-gradient-to-br from-[#5D1CF5] to-[#4312B8] text-white px-4 py-3.5 text-center shadow-sm min-w-[116px]">
            <div className="text-lg font-bold leading-tight">{stats.resolutionRate}</div>
            <div className="text-[11px] text-purple-100 mt-0.5">{t('dashboard.resolvedLabel')}</div>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-white/90 hover:text-white underline underline-offset-2"
            >
              {t('dashboard.openDesk')} <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-r from-[#5D1CF5] via-[#5317DF] to-[#4312B8] p-5 text-white flex items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="text-xs font-medium text-purple-100">{t('dashboard.activeQueueTitle')}</p>
            <div className="text-3xl sm:text-4xl font-bold tracking-tight mt-1">
              {isLoading ? t('common.ellipsis') : stats.active}{' '}
              <span className="text-base font-medium text-purple-200">
                {t('dashboard.activeUnit')}
              </span>
            </div>
            <p className="text-xs text-purple-100 mt-1">
              {t('dashboard.totalSynced', { count: tickets.length })}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenNewTicket}
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            {t('nav.newTicket')}
          </button>
        </div>
      </div>

      <section className="bg-white rounded-2xl border border-[#ECEAF6] p-5 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-semibold text-slate-900">{t('dashboard.overviewTitle')}</h2>
          <span className="text-xs font-medium text-slate-500">{t('dashboard.liveTag')}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {kpiCards.map((item) => {
            const Icon = item.icon;
            const Wrapper = item.onClick ? 'button' : 'div';
            return (
              <Wrapper
                key={item.id}
                {...(item.onClick ? { type: 'button', onClick: item.onClick } : {})}
                className={`rounded-2xl border border-[#ECEAF6] bg-[#FCFBFF] p-4 flex flex-col sm:flex-row items-center text-center sm:text-left gap-3 ${
                  item.onClick
                    ? 'hover:border-[#5D1CF5] hover:bg-[#F3EEFF]/30 transition-colors cursor-pointer'
                    : ''
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-full ${item.bg} ${item.color} flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-slate-900">
                    {isLoading ? t('common.dash') : item.value}
                  </div>
                  <div className="text-xs font-medium text-slate-600 truncate">{item.label}</div>
                  {item.subtext && !isLoading && (
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {item.subtext}
                    </div>
                  )}
                </div>
              </Wrapper>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white rounded-2xl border border-[#ECEAF6] p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              {t('dashboard.priorityTickets')}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="text-xs font-semibold text-[#5D1CF5] hover:underline"
            >
              {t('common.viewAll')}
            </button>
          </div>

          {isLoading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
              <span>{t('dashboard.loadingTickets')}</span>
            </div>
          ) : highPriorityTickets.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              {t('dashboard.emptyTickets')}
            </div>
          ) : (
            <div className="space-y-3 flex-1">
              {highPriorityTickets.map((ticket) => (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => onSelectTicket(ticket)}
                  className="w-full text-left p-4 rounded-xl border border-[#ECEAF6] hover:border-[#5D1CF5] hover:bg-[#F8F7FC] transition-all"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-[#5D1CF5]">{ticket.displayId}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          PRIORITY_STYLES[ticket.priority] || PRIORITY_STYLES.Medium
                        }`}
                      >
                        {t(`priorities.${ticket.priority}`) || ticket.priority}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          STATUS_STYLES[ticket.status] || STATUS_STYLES.Open
                        }`}
                      >
                        {t(`statuses.${ticket.status}`) || ticket.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                    {ticket.subject}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                    <span className="truncate">
                      {ticket.customerName} • {ticket.category}
                    </span>
                    <span className="shrink-0 ml-2">{ticket.updatedAt}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-[#ECEAF6] p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {t('dashboard.recentTickets')}
              </h2>
              <p className="text-xs text-slate-500">{t('dashboard.recentSubtitle')}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tickets')}
              className="text-xs font-semibold text-[#5D1CF5] hover:underline"
            >
              {t('common.viewAll')}
            </button>
          </div>

          {isLoading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
              <span>{t('dashboard.syncingQueue')}</span>
            </div>
          ) : recentTickets.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              {t('dashboard.emptyRecent')}
            </div>
          ) : (
            <>
              <div className="space-y-3 flex-1">
                {recentTickets.map((ticket) => (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => onSelectTicket(ticket)}
                    className="w-full text-left p-3 rounded-xl border border-slate-100 bg-[#FCFBFF] hover:border-[#5D1CF5] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                        {ticket.displayId} — {ticket.subject}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {ticket.customerEmail || ticket.customerName} • {ticket.updatedAt}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        STATUS_STYLES[ticket.status] || STATUS_STYLES.Open
                      }`}
                    >
                      {t(`statuses.${ticket.status}`) || ticket.status}
                    </span>
                  </button>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRecentPage((p) => Math.max(1, p - 1))}
                    disabled={recentPage === 1}
                    className="w-8 h-8 rounded-full border border-[#ECEAF6] flex items-center justify-center text-slate-500 hover:bg-[#F3EEFF] disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setRecentPage(page)}
                      className={`w-8 h-8 rounded-full text-xs font-semibold transition-colors ${
                        recentPage === page
                          ? 'bg-[#5D1CF5] text-white'
                          : 'text-slate-600 hover:bg-[#F3EEFF]'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setRecentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={recentPage === totalPages}
                    className="w-8 h-8 rounded-full border border-[#ECEAF6] flex items-center justify-center text-slate-500 hover:bg-[#F3EEFF] disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <section className="rounded-2xl bg-[#F3EEFF]/50 border border-[#ECEAF6] p-5 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#5D1CF5]/10 text-[#5D1CF5] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{t('dashboard.archTitle')}</h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{t('dashboard.archDesc')}</p>
          </div>
        </div>

        <div className="md:border-l md:border-[#ECEAF6] md:pl-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-1.5">
            {t('dashboard.workflowTitle')}
          </h3>
          <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
            {workflowTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}