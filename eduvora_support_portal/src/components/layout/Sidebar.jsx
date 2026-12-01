import React from 'react';
import {
  LayoutDashboard,
  Ticket,
  BookOpen,
  Users,
  Settings,
  X,
  Radio,
  Plus,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useI18n } from '../../i18n/I18nContext';

const NAV_ITEMS = [
  { id: 'dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { id: 'tickets', labelKey: 'nav.tickets', icon: Ticket },
  { id: 'kb', labelKey: 'nav.kb', icon: BookOpen },
  { id: 'customers', labelKey: 'nav.customers', icon: Users },
  { id: 'settings', labelKey: 'nav.settings', icon: Settings },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  openTicketCount,
  collapsed,
  mobileOpen,
  onCloseMobile,
  onOpenNewTicket,
  backendConnected,
}) {
  const { t } = useI18n();

  const renderNav = (isMobile = false) => (
    <div className="flex flex-col h-full bg-white">
      <div
        className={`h-16 px-4 flex items-center border-b border-[#ECEAF6] ${
          !isMobile && collapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        <BrandLogo compact={!isMobile && collapsed} />
        {isMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
            aria-label={t('nav.aria.closeNav')}
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const label = t(item.labelKey);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                if (isMobile) onCloseMobile();
              }}
              title={!isMobile && collapsed ? label : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                !isMobile && collapsed ? 'justify-center px-2' : ''
              } ${
                isActive
                  ? 'bg-gradient-to-r from-[#5D1CF5] to-[#4B14CC] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-[#F3EEFF]/70 hover:text-[#5D1CF5]'
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {(isMobile || !collapsed) && (
                <>
                  <span className="flex-1 text-left truncate">{label}</span>
                  {item.id === 'tickets' && openTicketCount > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        isActive ? 'bg-white/20 text-white' : 'bg-[#F3EEFF] text-[#5D1CF5]'
                      }`}
                    >
                      {openTicketCount}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {(isMobile || !collapsed) && (
        <div className="p-3 border-t border-[#ECEAF6]">
          <div className="rounded-2xl bg-[#F8F7FC] border border-[#ECEAF6] p-4">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-xl bg-[#F3EEFF] text-[#5D1CF5] flex items-center justify-center shrink-0">
                <Radio className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-900">
                    {t('sidebar.zohoTitle')}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      backendConnected ? 'bg-emerald-500' : 'bg-amber-400'
                    }`}
                  />
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  {backendConnected ? t('sidebar.connected') : t('sidebar.waiting')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onOpenNewTicket();
                if (isMobile) onCloseMobile();
              }}
              className="mt-2 w-full py-2 rounded-xl bg-gradient-to-r from-[#5D1CF5] to-[#4B14CC] hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-opacity"
            >
              <Plus className="w-3.5 h-3.5" />
              {t('nav.newTicket')}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 border-r border-[#ECEAF6] bg-white transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[248px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNav(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative w-[272px] max-w-[85vw] h-full shadow-2xl z-10">
            {renderNav(true)}
          </div>
        </div>
      )}
    </>
  );
}
