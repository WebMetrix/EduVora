import React, { useState, useMemo } from 'react';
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
import { useTickets } from './hooks/useTickets';
import { useFaqs } from './hooks/useFaqs';
import { useAgentSettings } from './hooks/useAgentSettings';
import { getCachedAgentProfile } from './utils/sessionProfile';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [customerFilter, setCustomerFilter] = useState('');
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [addFaqTrigger, setAddFaqTrigger] = useState(0);

  const ticketsState = useTickets();
  const faqsState = useFaqs();
  // const agentSettingsState = useAgentSettings();

  const sessionProfile = useMemo(() => getCachedAgentProfile(), []);
  const agentSettingsState = useAgentSettings(sessionProfile);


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

  const handleSelectTicket = (ticket) => {
    setActiveTab('tickets');
    ticketsState.loadConversations(ticket.id, ticket);
  };

  const handleRefreshAll = () => {
    ticketsState.refreshTickets();
    faqsState.refreshFaqs();
    agentSettingsState.refreshSettings();
  };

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
          isRefreshing={
            ticketsState.isLoading ||
            faqsState.isLoading ||
            agentSettingsState.isLoading
          }
          isKbPage={isKbPage}
          onNewTicket={() => setShowNewTicketModal(true)}
          onNewFaq={() => setAddFaqTrigger((n) => n + 1)}
          agentSettings={agentSettingsState.settings}
          settingsMeta={agentSettingsState.meta}
        />

        <main className="flex-1 p-4 lg:p-6 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <>
              <DashboardPage
                tickets={ticketsState.tickets}
                isLoading={ticketsState.isLoading}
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
                onSaveSettings={agentSettingsState.saveSettings}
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