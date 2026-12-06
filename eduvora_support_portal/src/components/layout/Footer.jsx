import React, { useMemo } from 'react';
import BrandLogo from './BrandLogo';
import { useI18n } from '../../i18n/I18nContext';

const HIDDEN_GROUP_KEYS = new Set(['support', 'resources']);

export default function Footer({ onSelectTab }) {
  const { t, tRaw } = useI18n();
  const rawGroups = tRaw('footer.groups') || [];

  const groups = useMemo(
    () =>
      rawGroups.filter((group) => {
        const key = String(group?.id || group?.title || '')
          .trim()
          .toLowerCase();
        return !HIDDEN_GROUP_KEYS.has(key);
      }),
    [rawGroups]
  );

  return (
    <footer className="hidden lg:block mt-8 bg-white rounded-2xl border border-[#ECEAF6] p-6 shadow-xs">
      <div className="grid grid-cols-3 gap-6">
        <div className="space-y-3">
          <BrandLogo />
          <p className="text-xs text-slate-500 leading-relaxed">
            {t('footer.description')}
          </p>
        </div>

        {groups.map((group) => (
          <div key={group.id || group.title}>
            <h4 className="text-xs font-semibold text-slate-900 mb-3">
              {group.title}
            </h4>
            <ul className="space-y-2">
              {(group.links || []).map((link) => (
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

      <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-400">
        {t('brand.copyright', { year: new Date().getFullYear() })}
      </div>
    </footer>
  );
}