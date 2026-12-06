import React from 'react';
import { ShieldAlert, LogIn, RefreshCw, Lock } from 'lucide-react';
import BrandLogo from '../components/layout/BrandLogo';
import { useI18n } from '../i18n/I18nContext';

const LOGIN_URL = String(import.meta.env.VITE_LOGIN_URL || '/').trim();

export default function AccessDeniedPage({ onRetry }) {
  const { t } = useI18n();

  const handleGoToLogin = () => {
    window.location.href = LOGIN_URL;
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="mb-6">
        <BrandLogo />
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl border border-[#ECEAF6] shadow-sm p-6 sm:p-8 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3EEFF] text-[#5D1CF5] text-[11px] font-semibold mb-3">
          <Lock className="w-3 h-3" />
          {t('accessDenied.badge')}
        </span>

        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          {t('accessDenied.title')}
        </h1>

        <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
          {t('accessDenied.description')}
        </p>

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={handleGoToLogin}
            className="w-full py-2.5 px-4 rounded-xl bg-[#5D1CF5] hover:bg-[#4B14CC] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 shadow-xs"
          >
            <LogIn className="w-4 h-4" />
            {t('accessDenied.loginButton')}
          </button>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="w-full py-2.5 px-4 rounded-xl border border-[#ECEAF6] bg-white hover:bg-[#F8F7FC] text-slate-700 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              {t('accessDenied.retryButton')}
            </button>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-400">
          {t('accessDenied.footerNote')}
        </div>
      </div>
    </div>
  );
}