import React from 'react';
import { LayoutDashboard, Ticket, BookOpen, Users, Settings } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';

const MOBILE_TABS = [
  { id: 'dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { id: 'tickets', labelKey: 'nav.ticketsShort', icon: Ticket },
  { id: 'kb', labelKey: 'nav.kbShort', icon: BookOpen },
  { id: 'customers', labelKey: 'nav.customersShort', icon: Users },
  { id: 'settings', labelKey: 'nav.settings', icon: Settings },
];

export default function MobileBottomNav({ activeTab, onSelectTab }) {
  const { t } = useI18n();

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#ECEAF6] px-2 pt-1.5 pb-2 shadow-[0_-4px_16px_rgba(15,23,42,0.04)]">
      <div className="grid grid-cols-5 gap-1">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
                isActive ? 'text-[#5D1CF5]' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium mt-0.5">{t(tab.labelKey)}</span>
              {isActive && <span className="w-6 h-0.5 rounded-full bg-[#5D1CF5] mt-1" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
