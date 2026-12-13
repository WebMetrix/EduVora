import { Lock } from 'lucide-react';
import { t } from '../utils/i18n';

export default function ComplianceFooter() {
  const mainUrl = import.meta.env.VITE_MAIN_APP_URL || 'https://eduvora.com';
  const year = new Date().getFullYear();

  return (
    <footer className="mt-3 w-full max-w-[900px] flex flex-col sm:flex-row items-center justify-between gap-2 px-2 text-[11px] text-[#64748B]">
      <div className="flex items-center gap-1.5">
        <Lock className="w-3 h-3 text-[#5B1FF6]" />
        <span>{t('footer.compliance')}</span>
      </div>
      <div className="flex items-center gap-4">
        <span>
          {t('footer.copyright', { year, company: t('brand.name') })}
        </span>
        <a
          href={`${mainUrl}/privacy-policy`}
          target="_blank"
          rel="noreferrer"
          className="hover:text-[#5B1FF6] transition"
        >
          {t('footer.privacyPolicy')}
        </a>
        <a
          href={`${mainUrl}/terms`}
          target="_blank"
          rel="noreferrer"
          className="hover:text-[#5B1FF6] transition"
        >
          {t('footer.terms')}
        </a>
        <a
          href={`${mainUrl}/refund-policy`}
          target="_blank"
          rel="noreferrer"
          className="hover:text-[#5B1FF6] transition"
        >
          {t('footer.refundPolicy')}
        </a>
      </div>
    </footer>
  );
}
