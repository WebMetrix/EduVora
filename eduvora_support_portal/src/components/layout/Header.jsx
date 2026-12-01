import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Globe,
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

export default function Header({
  onToggleDesktopSidebar,
  onOpenMobileDrawer,
  onSelectTab,
  onOpenNewTicket,
  onRefreshAll,
  isRefreshing,
  isKbPage = false,
  onNewFaq,
}) {
  const { t, tRaw, locale, setLocale } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const languages = tRaw('languages') || [];

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#ECEAF6] px-4 lg:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileDrawer}
          className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-[#F3EEFF] hover:text-[#5D1CF5] transition-colors"
          aria-label={t('nav.aria.openMenu')}
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleDesktopSidebar}
          className="hidden lg:inline-flex p-2 rounded-xl text-slate-600 hover:bg-[#F3EEFF] hover:text-[#5D1CF5] transition-colors"
          aria-label={t('nav.aria.toggleSidebar')}
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      <div className="lg:hidden">
        <BrandLogo />
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onRefreshAll}
          disabled={isRefreshing}
          className="p-2 rounded-xl text-slate-500 hover:bg-[#F3EEFF] hover:text-[#5D1CF5] transition-colors disabled:opacity-50"
          title={t('nav.aria.syncBackend')}
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>

        {/* <button
          type="button"
          onClick={onOpenNewTicket}
          className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3EEFF] hover:bg-purple-100 text-[#5D1CF5] text-xs font-semibold transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          {t('nav.newTicket')}
        </button> */}

        <button
          type="button"
          onClick={isKbPage ? onNewFaq : onOpenNewTicket}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F3EEFF] hover:bg-purple-100 text-[#5D1CF5] text-xs font-semibold transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          {isKbPage ? t('kb.addFaq') : t('nav.newTicket')}
        </button>

        {/* <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#ECEAF6] bg-white text-xs font-medium text-slate-700">
          <Globe className="w-3.5 h-3.5 text-slate-500" />
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value)}
            className="bg-transparent focus:outline-none cursor-pointer pr-1"
            aria-label={t('nav.aria.selectLanguage')}
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div> */}

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex items-center gap-2.5 p-1 pr-1.5 rounded-full lg:rounded-xl hover:bg-[#F8F7FC] transition-colors"
          >
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-[#F3EEFF] text-[#5D1CF5] font-bold text-xs flex items-center justify-center border border-purple-200/70">
                {AGENT_PROFILE.initials}
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>

            <div className="hidden lg:block text-left leading-tight">
              <p className="text-xs font-semibold text-slate-900">{AGENT_PROFILE.name}</p>
              <p className="text-[11px] text-slate-500">
                {t('header.idPrefix', { id: AGENT_PROFILE.id })}
              </p>
            </div>
            <ChevronDown className="hidden lg:block w-4 h-4 text-slate-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-[#ECEAF6] shadow-xl py-2 z-40">
              <div className="px-4 py-2 border-b border-slate-100 lg:hidden">
                <p className="text-xs font-semibold text-slate-900">{AGENT_PROFILE.name}</p>
                <p className="text-[11px] text-slate-500">{AGENT_PROFILE.role}</p>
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
                onClick={() => setMenuOpen(false)}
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
