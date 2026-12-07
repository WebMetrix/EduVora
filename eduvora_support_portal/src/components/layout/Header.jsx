import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  ChevronDown,
  User,
  Settings,
  Ticket,
  BookOpen,
  LogOut,
  Plus,
  RefreshCw,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { AGENT_PROFILE } from '../../config/env';
import { useI18n } from '../../i18n/I18nContext';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return AGENT_PROFILE.initials || 'EV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Header({
  onToggleDesktopSidebar,
  onOpenMobileDrawer,
  onSelectTab,
  onOpenNewTicket,
  onRefreshAll,
  onLogout,
  isRefreshing,
  isKbPage = false,
  onNewFaq,
  agentSettings = {},
  settingsMeta = {},
}) {
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const displayName = agentSettings.displayName || AGENT_PROFILE.name;
  const displayId =
    agentSettings.displayAgentId || agentSettings.agentId || AGENT_PROFILE.id;
  const roleTitle = agentSettings.roleTitle || AGENT_PROFILE.role;
  const initials = getInitials(displayName);

  const currentOpt = (settingsMeta.availabilityOptions || []).find(
    (opt) => opt.id === agentSettings.availability
  );
  const statusLabel = currentOpt?.label || agentSettings.availability || '';
  const dotColor =
    settingsMeta.toneStyles?.[currentOpt?.tone]?.dot || '#10b981';

  const primaryActionLabel = isKbPage ? t('kb.addFaq') : t('nav.newTicket');

  return (
    <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/95 backdrop-blur border-b border-[#ECEAF6] px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-3">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileDrawer}
          className="lg:hidden p-2 -ml-1 rounded-xl text-slate-700 hover:bg-[#F3EEFF] hover:text-[#5D1CF5] transition-colors shrink-0"
          aria-label={t('nav.aria.openMenu')}
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleDesktopSidebar}
          className="hidden lg:inline-flex p-2 rounded-xl text-slate-600 hover:bg-[#F3EEFF] hover:text-[#5D1CF5] transition-colors shrink-0"
          aria-label={t('nav.aria.toggleSidebar')}
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="lg:hidden min-w-0 shrink-0">
          <BrandLogo />
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onRefreshAll}
          disabled={isRefreshing}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-[#F3EEFF] hover:text-[#5D1CF5] transition-colors disabled:opacity-50 shrink-0"
          title={t('nav.aria.syncBackend')}
          aria-label={t('nav.aria.syncBackend')}
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>

        <button
          type="button"
          onClick={isKbPage ? onNewFaq : onOpenNewTicket}
          title={primaryActionLabel}
          aria-label={primaryActionLabel}
          className="w-9 h-9 sm:w-auto sm:h-9 sm:px-3.5 rounded-xl bg-[#F3EEFF] hover:bg-purple-100 text-[#5D1CF5] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors shrink-0"
        >
          <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
          <span className="hidden sm:inline">{primaryActionLabel}</span>
        </button>

        <div className="relative shrink-0" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 p-0.5 lg:p-1 lg:pr-1.5 rounded-full lg:rounded-xl hover:bg-[#F8F7FC] transition-colors"
          >
            <div className="relative">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#F3EEFF] text-[#5D1CF5] font-bold text-xs flex items-center justify-center border border-purple-200/70">
                {initials}
              </div>
              <span
                title={statusLabel}
                style={{ backgroundColor: dotColor }}
                className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white"
              />
            </div>

            <div className="hidden lg:block text-left leading-tight">
              <p className="text-xs font-semibold text-slate-900">{displayName}</p>
              <p className="text-[11px] text-slate-500">
                {t('header.idPrefix', { id: displayId })}
              </p>
            </div>
            <ChevronDown className="hidden lg:block w-4 h-4 text-slate-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#ECEAF6] shadow-xl py-2 z-40">
              <div className="px-4 py-2 border-b border-slate-100 lg:hidden">
                <p className="text-xs font-semibold text-slate-900">{displayName}</p>
                <p className="text-[11px] text-slate-500">{roleTitle}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectTab('tickets');
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-[#F8F7FC] hover:text-[#5D1CF5] flex items-center gap-2.5"
              >
                <Ticket className="w-4 h-4 text-slate-400" />
                {t('nav.tickets')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectTab('kb');
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-[#F8F7FC] hover:text-[#5D1CF5] flex items-center gap-2.5"
              >
                <BookOpen className="w-4 h-4 text-slate-400" />
                {t('nav.kb')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectTab('customers');
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-[#F8F7FC] hover:text-[#5D1CF5] flex items-center gap-2.5"
              >
                <User className="w-4 h-4 text-slate-400" />
                {t('nav.customerDirectory')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectTab('settings');
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-[#F8F7FC] hover:text-[#5D1CF5] flex items-center gap-2.5"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                {t('nav.portalSettings')}
              </button>
              <div className="my-1.5 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => {
                    setMenuOpen(false);
                    onLogout?.();
                  }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2.5"
              >
                <LogOut className="w-4 h-4" />
                {t('nav.logout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}