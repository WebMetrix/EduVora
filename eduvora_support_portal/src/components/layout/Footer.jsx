import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useI18n } from '../../i18n/I18nContext';

export default function Footer({ onSelectTab }) {
  const { t, tRaw } = useI18n();
  const [openGroup, setOpenGroup] = useState(null);
  const groups = tRaw('footer.groups') || [];

  return (
    <footer className="mt-8 bg-white rounded-2xl border border-[#ECEAF6] p-6 shadow-xs">
      <div className="hidden md:grid md:grid-cols-5 gap-6">
        <div className="space-y-3">
          <BrandLogo />
          <p className="text-xs text-slate-500 leading-relaxed">{t('footer.description')}</p>
        </div>

        {groups.map((group) => (
          <div key={group.id}>
            <h4 className="text-xs font-semibold text-slate-900 mb-3">{group.title}</h4>
            <ul className="space-y-2">
              {group.links.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onSelectTab(link.targetTab)}
                    className="text-xs text-slate-500 hover:text-[#5D1CF5] transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="md:hidden space-y-4">
        <div className="space-y-2">
          <BrandLogo />
          <p className="text-xs text-slate-500 leading-relaxed">{t('footer.description')}</p>
        </div>

        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {groups.map((group) => {
            const isOpen = openGroup === group.id;
            return (
              <div key={group.id} className="py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenGroup(isOpen ? null : group.id)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-slate-800"
                >
                  <span>{group.title}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180 text-[#5D1CF5]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <ul className="mt-2 space-y-1.5 pl-1">
                    {group.links.map((link) => (
                      <li key={link.label}>
                        <button
                          type="button"
                          onClick={() => onSelectTab(link.targetTab)}
                          className="text-xs text-slate-500 hover:text-[#5D1CF5]"
                        >
                          {link.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-400">
        {t('brand.copyright', { year: new Date().getFullYear() })}
      </div>
    </footer>
  );
}
