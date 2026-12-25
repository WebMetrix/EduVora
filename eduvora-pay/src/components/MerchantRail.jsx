import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { t } from '../utils/i18n';

function getInitials(name, email) {
  if (name) {
    const parts = name.trim().split(/\s+/);
    return (
      ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() ||
      t('brand.defaultInitials')
    );
  }
  if (email) return email.slice(0, 2).toUpperCase();
  return t('brand.defaultInitials');
}

export default function MerchantRail({ session }) {
  const [copied, setCopied] = useState(false);
  const mainUrl = (session?.mainAppUrl || import.meta.env.VITE_MAIN_APP_URL || '').replace(/\/+$/, '');
  const backOrdersUrl = `${mainUrl}/orders`;

  const numericAmount = Number(session.amount || 0);
  const formattedAmount = numericAmount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const initials = getInitials(session.customerName, session.customerEmail);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(session.orderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <aside className="w-full lg:w-[295px] shrink-0 bg-gradient-to-br from-[#5B1FF6] via-[#4D16E2] to-[#360CB8] text-white p-5 flex flex-col justify-between relative overflow-hidden">
      <div className="pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 w-52 h-52 rounded-full bg-[#8B5CF6]/25 blur-2xl" />

      <div className="relative z-10 space-y-5">
        <a
          href={backOrdersUrl}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75 hover:text-white transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t('checkout.backToMerchant')}</span>
        </a>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white p-1.5 shadow-sm shrink-0 flex items-center justify-center">
            <img
              src="/logo.png"
              alt={t('brand.logoAlt')}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold tracking-tight leading-tight">
              {t('brand.name')}
            </div>
            <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-300/30 text-[10px] font-semibold text-emerald-200">
              <BadgeCheck className="w-3 h-3 text-emerald-300" />
              <span>{t('brand.verifiedMerchant')}</span>
            </div>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-white/65">
            {t('merchantRail.payableAmountLabel')}
          </p>
          <div className="mt-0.5 text-3xl font-extrabold tracking-tight tabular-nums">
            ₹{formattedAmount}
          </div>
        </div>

        <div className="rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs p-3.5 space-y-2 text-xs">
          <div className="flex items-start justify-between gap-3">
            <span className="text-white/70 shrink-0">
              {t('merchantRail.packageLabel')}
            </span>
            <span className="font-semibold text-right text-white leading-snug">
              {session.packageName}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-white/70">
              {t('merchantRail.orderIdLabel')}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={t('merchantRail.copyOrderIdAria')}
              className="inline-flex items-center gap-1 font-mono text-[11px] bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded-md transition cursor-pointer"
            >
              <span>{session.orderId}</span>
              {copied ? (
                <Check className="w-3 h-3 text-emerald-300" />
              ) : (
                <Copy className="w-3 h-3 text-white/70" />
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
            <span className="text-white/70">{t('merchantRail.feeLabel')}</span>
            <span className="font-semibold text-emerald-300">
              {t('merchantRail.feeFree')}
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-5 pt-3.5 border-t border-white/15 space-y-2.5">
        {(session.customerName || session.customerEmail) && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/15 border border-white/25 text-white font-semibold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">
                {session.customerName || t('brand.defaultCustomerName')}
              </div>
              <div className="text-[11px] text-white/70 truncate">
                {session.customerEmail}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 text-[11px] text-white/65">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span>{t('footer.securedBy')}</span>
        </div>
      </div>
    </aside>
  );
}
