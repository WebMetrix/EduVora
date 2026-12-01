import React from 'react';
import { useI18n } from '../../i18n/I18nContext';

export default function BrandLogo({ compact = false }) {
  const { t } = useI18n();

  // return (
  //   <div className="flex items-center gap-2.5 select-none">
      {/* <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#5D1CF5] to-[#4312B8] flex items-center justify-center shadow-sm shrink-0">
        {/* <svg viewBox="0 0 32 32" className="w-5 h-5 text-white" fill="none">
          <circle cx="16" cy="9" r="3.2" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="9.5" cy="21" r="3.2" stroke="currentColor" strokeWidth="2.4" />
          <circle cx="22.5" cy="21" r="3.2" stroke="currentColor" strokeWidth="2.4" />
          <path
            d="M14.2 11.7L11.2 18.2M17.8 11.7L20.8 18.2M12.7 21H19.3"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg> */}

      // </div> */}
  return (
    <div className="flex items-center gap-2.5 select-none">
      <img
        src="/Eduvora.png"
        alt={t('brand.name')}
        className="w-9 h-9 rounded-xl object-contain bg-white border border-[#ECEAF6] p-1 shadow-xs shrink-0"
      />
      {!compact && (
        <div className="leading-tight">
          <span className="block text-[16px] font-bold tracking-tight text-slate-900">
            {t('brand.name')}
          </span>
          <span className="block text-[11px] font-medium text-slate-500">
            {t('brand.portalSubtitle')}
          </span>
        </div>
      )}
    </div>
  );
}
