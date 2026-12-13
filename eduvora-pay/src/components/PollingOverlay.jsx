import { Loader2, Smartphone, X } from 'lucide-react';
import { t } from '../utils/i18n';

export default function PollingOverlay({
  title,
  subtitle,
  secondsLeft,
  onCancel,
}) {
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const timeStr = `${mins}:${secs}`;

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-white rounded-2xl pg-shell p-6 text-center relative">
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-4 right-4 text-[#94A3B8] hover:text-[#334155] cursor-pointer"
          aria-label={t('pollingOverlay.cancelAria')}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-xl bg-[#F2ECFE] flex items-center justify-center mx-auto mb-3.5">
          <Smartphone className="w-6 h-6 text-[#5B1FF6]" />
        </div>

        <h3 className="text-base font-bold text-[#0F172A]">{title}</h3>
        <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
          {subtitle}
        </p>

        <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#F5F2FF] border border-[#E5DBFD] text-[#5B1FF6] text-xs font-mono font-semibold tabular-nums">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>{t('pollingOverlay.waitingBadge', { time: timeStr })}</span>
        </div>

        <p className="text-[11px] text-[#94A3B8] mt-3.5 leading-relaxed">
          {t('pollingOverlay.warning')}
        </p>

        <button
          type="button"
          onClick={onCancel}
          className="mt-3.5 text-xs font-semibold text-[#64748B] hover:text-[#5B1FF6] transition cursor-pointer"
        >
          {t('pollingOverlay.cancelButton')}
        </button>
      </div>
    </div>
  );
}
