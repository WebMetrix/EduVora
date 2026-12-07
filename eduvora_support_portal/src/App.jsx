import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import MobileBottomNav from './components/layout/MobileBottomNav';
import Footer from './components/layout/Footer';
import NewTicketModal from './components/modals/NewTicketModal';
import DashboardPage from './pages/DashboardPage';
import TicketsDeskPage from './pages/TicketsDeskPage';
import KnowledgeBasePage from './pages/KnowledgeBasePage';
import CustomersPage from './pages/CustomersPage';
import SettingsPage from './pages/SettingsPage';
import AccessDeniedPage from './pages/AccessDeniedPage';
import { useTickets } from './hooks/useTickets';
import { useFaqs } from './hooks/useFaqs';
import { useAgentSettings } from './hooks/useAgentSettings';
import { getSupportAgents } from './services/supportApi';
import { getCachedAgentProfile, logoutSupportPortal } from './utils/sessionProfile';
import { useI18n } from './i18n/I18nContext';
import { useSupportNotifications } from './hooks/useSupportNotifications';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import OooHandoverBanner from './components/OooHandoverBanner';
import { Loader2 } from 'lucide-react';

function SupportPortalShell({ sessionProfile, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [customerFilter, setCustomerFilter] = useState('');
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [addFaqTrigger, setAddFaqTrigger] = useState(0);
  const [supportAgents, setSupportAgents] = useState([]);


  const ticketsState = useTickets();
  const faqsState = useFaqs();
  const agentSettingsState = useAgentSettings(sessionProfile);

  const loadSupportAgents = useCallback(() => {
    getSupportAgents()
      .then((list) => setSupportAgents(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadSupportAgents();
  }, [loadSupportAgents]);

  const handleSelectTicket = useCallback(
    (ticket) => {
      setActiveTab('tickets');
      ticketsState.loadConversations(ticket.id, ticket);
    },
    [ticketsState]
  );

  const handleRefreshAll = useCallback(() => {
    ticketsState.refreshTickets();
    faqsState.refreshFaqs();
    agentSettingsState.refreshSettings();
    loadSupportAgents();
  }, [ticketsState, faqsState, agentSettingsState, loadSupportAgents]);

  const handleSaveSettings = useCallback(
    async (nextSettings) => {
      const saved = await agentSettingsState.saveSettings(nextSettings);
      loadSupportAgents();
      return saved;
    },
    [agentSettingsState, loadSupportAgents]
  );

  useKeyboardShortcuts({
    enabled: true,
    shortcuts: agentSettingsState.meta?.shortcuts,
    onNewTicket: () => setShowNewTicketModal(true),
    onRefresh: handleRefreshAll,
    onNavigate: (tab) => setActiveTab(tab),
    onEscape: () => {
      setShowNewTicketModal(false);
      setMobileDrawerOpen(false);
    },
  });

  useSupportNotifications({
    tickets: ticketsState.tickets,
    isLoading: ticketsState.isLoading,
    settings: agentSettingsState.settings,
    onSelectTicket: handleSelectTicket,
    onNavigateTickets: () => setActiveTab('tickets'),
  });

  const isKbPage = activeTab === 'kb';

  const activeCategoryNames = useMemo(
    () =>
      (faqsState.categories || [])
        .filter((c) => typeof c === 'string' || (c.isActive !== 0 && c.isActive !== false))
        .map((c) => (typeof c === 'string' ? c : c.name)),
    [faqsState.categories]
  );

  const backendConnected = !ticketsState.error || !faqsState.error;

  const openTicketCount = ticketsState.tickets.filter(
    (tk) => tk.status === 'Open' || tk.status === 'In Progress' || tk.status === 'Escalated'
  ).length;

  const { setLocale } = useI18n();
  const hasAppliedDefaultTab = useRef(false);

  // Apply Default Start Page once after settings finish loading
  useEffect(() => {
    if (agentSettingsState.isLoading || hasAppliedDefaultTab.current) return;
    hasAppliedDefaultTab.current = true;

    const preferredTab = agentSettingsState.settings?.defaultTab;
    const allowedTabs = ['dashboard', 'tickets', 'kb', 'customers'];
    if (allowedTabs.includes(preferredTab)) {
      setActiveTab(preferredTab);
    }
  }, [agentSettingsState.isLoading, agentSettingsState.settings?.defaultTab]);

  // Sync Portal Language
  useEffect(() => {
    const lang = agentSettingsState.settings?.language;
    if (lang) setLocale(lang);
  }, [agentSettingsState.settings?.language, setLocale]);

  // Auto-Refresh Queue Interval (tickets only — don't refresh settings in background)
  useEffect(() => {
    const sec = Number(agentSettingsState.settings?.autoRefreshSec || 0);
    if (!sec || sec <= 0) return;

    const timer = setInterval(() => {
      if (document.hidden) return; // Skip polling while browser tab is inactive
      ticketsState.refreshTickets?.();
    }, sec * 1000);

    return () => clearInterval(timer);
  }, [agentSettingsState.settings?.autoRefreshSec, ticketsState.refreshTickets]);

  const currentSettings = agentSettingsState.settings || {};

  return (
    <div className="min-h-screen flex bg-[#F8F7FC] text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        openTicketCount={openTicketCount}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        onOpenNewTicket={() => setShowNewTicketModal(true)}
        backendConnected={backendConnected}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          onToggleDesktopSidebar={() => setSidebarCollapsed((c) => !c)}
          onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
          onSelectTab={setActiveTab}
          onOpenNewTicket={() => setShowNewTicketModal(true)}
          onRefreshAll={handleRefreshAll}
          onLogout={onLogout}
          isRefreshing={
            ticketsState.isLoading ||
            faqsState.isLoading ||
            agentSettingsState.isLoading
          }
          isKbPage={isKbPage}
          onNewFaq={() => setAddFaqTrigger((n) => n + 1)}
          agentSettings={agentSettingsState.settings}
          settingsMeta={agentSettingsState.meta}
        />

        <main className="flex-1 p-4 lg:p-6 pb-20 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {activeTab !== 'settings' && (
            <OooHandoverBanner
              enabled={Boolean(currentSettings.oooEnabled)}
              message={currentSettings.oooMessage}
              displayName={currentSettings.displayName}
              onOpenSettings={() => setActiveTab('settings')}
              onDisableOoo={
                agentSettingsState.saveSettings
                  ? () =>
                      handleSaveSettings({
                        ...currentSettings,
                        oooEnabled: false,
                      })
                  : undefined
              }
            />
          )}

          {activeTab === 'dashboard' && (
            <>
              <DashboardPage
                tickets={ticketsState.tickets}
                isLoading={ticketsState.isLoading}
                currentAgentId={agentSettingsState.settings?.agentId || ''}
                error={ticketsState.error}
                onSelectTicket={handleSelectTicket}
                onNavigate={setActiveTab}
                onOpenNewTicket={() => setShowNewTicketModal(true)}
                onRefresh={ticketsState.refreshTickets}
              />
              <Footer onSelectTab={setActiveTab} />
            </>
          )}

          {activeTab === 'tickets' && (
            <TicketsDeskPage
              tickets={ticketsState.tickets}
              categories={activeCategoryNames}
              agents={supportAgents}
              selectedTicketId={ticketsState.selectedTicketId}
              isLoading={ticketsState.isLoading}
              isLoadingMessages={ticketsState.isLoadingMessages}
              isSendingReply={ticketsState.isSendingReply}
              isUpdatingTicket={ticketsState.isUpdatingTicket}
              actionError={ticketsState.actionError}
              onSelectTicket={handleSelectTicket}
              onSendReply={ticketsState.submitReply}
              onUpdateTicket={ticketsState.patchTicket}
              onOpenNewTicket={() => setShowNewTicketModal(true)}
              customerFilter={customerFilter}
              onClearCustomerFilter={() => setCustomerFilter('')}
              ticketSort={agentSettingsState.settings?.ticketSort}
              compactQueue={agentSettingsState.settings?.compactQueue}
              agentSettings={agentSettingsState.settings}
            />
          )}

          {activeTab === 'kb' && (
            <>
              <KnowledgeBasePage
                categories={faqsState.categories}
                quickTopics={faqsState.quickTopics}
                faqs={faqsState.faqs}
                isLoading={faqsState.isLoading}
                isSaving={faqsState.isSaving}
                error={faqsState.error}
                saveMessage={faqsState.saveMessage}
                onAddFaq={faqsState.addFaq}
                onUpdateFaq={faqsState.updateFaq}
                onDeleteFaq={faqsState.deleteFaq}
                onSaveCategoriesAndTopics={faqsState.saveCategoriesAndTopics}
                openAddTrigger={addFaqTrigger}
                onAddCategory={faqsState.addCategory}
                onEditCategory={faqsState.editCategory}
                onDeleteCategory={faqsState.deleteCategory}
              />
              <Footer onSelectTab={setActiveTab} />
            </>
          )}

          {activeTab === 'customers' && (
            <>
              <CustomersPage
                tickets={ticketsState.tickets}
                onFilterByCustomer={(email) => {
                  setCustomerFilter(email || '');
                  setActiveTab('tickets');
                }}
              />
              <Footer onSelectTab={setActiveTab} />
            </>
          )}

          {activeTab === 'settings' && (
            <>
              <SettingsPage
                backendConnected={backendConnected}
                onRefreshAll={handleRefreshAll}
                settings={agentSettingsState.settings}
                meta={agentSettingsState.meta}
                isLoading={agentSettingsState.isLoading}
                isSaving={agentSettingsState.isSaving}
                error={agentSettingsState.error}
                onSaveSettings={handleSaveSettings}
              />
              <Footer onSelectTab={setActiveTab} />
            </>
          )}
        </main>
      </div>

      <MobileBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {showNewTicketModal && (
        <NewTicketModal
          categories={activeCategoryNames}
          onClose={() => setShowNewTicketModal(false)}
          onCreate={async (form) => {
            const created = await ticketsState.submitNewTicket(form);
            setActiveTab('tickets');
            return created;
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  const { t } = useI18n();
  const [sessionProfile, setSessionProfile] = useState(() => getCachedAgentProfile());
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const recheckSession = useCallback(() => {
    setSessionProfile(getCachedAgentProfile());
  }, []);

  const handleLogout = useCallback(() => {
    setIsLoggingOut(true);
  }, []);

  useEffect(() => {
    if (!isLoggingOut) return;
    const timer = setTimeout(() => {
      logoutSupportPortal();
    }, 150);
    return () => clearTimeout(timer);
  }, [isLoggingOut]);

  if (isLoggingOut) {
    return (
      <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center p-4">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-[#5D1CF5]" />
          <span>{t('nav.signingOut')}</span>
        </div>
      </div>
    );
  }

  if (!sessionProfile) {
    return <AccessDeniedPage onRetry={recheckSession} />;
  }

  return (
    <SupportPortalShell
      sessionProfile={sessionProfile}
      onLogout={handleLogout}
    />
  );
}