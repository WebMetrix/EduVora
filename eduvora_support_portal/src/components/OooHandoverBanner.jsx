import React, { useState } from 'react';
import { CalendarOff, Settings, X, ArrowRight } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export default function OooHandoverBanner({
  enabled = false,
  message = '',
  displayName = '',
  onOpenSettings,
  onDisableOoo,
}) {
  const { t } = useI18n();
  const [dismissedForSession, setDismissedForSession] = useState(false);

  if (!enabled || dismissedForSession) return null;

  const trimmedMessage =
    String(message || '').trim() || t('oooBanner.defaultMessage');

  return (
    <div
      role="status"
      className="mb-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-[#FFFBEB] to-purple-50/60 px-4 py-3 shadow-2xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <CalendarOff className="w-4 h-4" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-amber-500 text-white">
                {t('oooBanner.badge')}
              </span>
              <span className="text-xs font-bold text-slate-900">
                {displayName
                  ? t('oooBanner.handoverActive', { name: displayName })
                  : t('oooBanner.handoverActiveDefault')}
              </span>
            </div>
            <p className="text-xs text-slate-700 mt-0.5 break-words">
              {trimmedMessage}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 shrink-0">
          {onDisableOoo && (
            <button
              type="button"
              onClick={onDisableOoo}
              className="px-3 py-1.5 rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-amber-800 text-xs font-semibold transition-colors"
            >
              {t('oooBanner.turnOffOoo')}
            </button>
          )}

          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#5D1CF5] hover:bg-[#4B14CC] text-white text-xs font-semibold transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{t('oooBanner.editHandover')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setDismissedForSession(true)}
            title={t('oooBanner.hideTitle')}
            aria-label={t('oooBanner.hideAria')}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-white/80 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}