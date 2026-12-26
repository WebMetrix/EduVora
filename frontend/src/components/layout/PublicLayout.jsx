import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  ArrowRight,
  Mail,
  ShieldCheck,
  FileText,
  Scale,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

function BrandMark({ sizeClass = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={sizeClass}
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
      <path d="m9 9.5 2 2 4-4" />
    </svg>
  );
}

function splitBrandName(brandName = '', highlight = '') {
  if (!brandName) return { prefix: '', highlight: '' };
  if (highlight && brandName.endsWith(highlight)) {
    return {
      prefix: brandName.slice(0, brandName.length - highlight.length),
      highlight,
    };
  }
  return { prefix: brandName, highlight: '' };
}

function EduVoraLogo({ homePath, className = '' }) {
  const { t } = useTranslation();
  const [imgError, setImgError] = useState(false);

  const { prefix, highlight } = splitBrandName(
    t('publicLayout.brand.name'),
    t('publicLayout.brand.highlight')
  );

  return (
    <Link
      to={homePath}
      aria-label={t('publicLayout.brand.homeAriaLabel')}
      className={`inline-flex items-center gap-2.5 group shrink-0 ${className}`}
    >
      {!imgError ? (
        <img
          src="/Eduvora.png"
          alt={t('publicLayout.brand.logoAlt')}
          onError={() => setImgError(true)}
          className="h-9 w-auto object-contain"
        />
      ) : (
        <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 text-white flex items-center justify-center shadow-sm shadow-indigo-500/25 ring-1 ring-white/20">
          <BrandMark />
        </span>
      )}
      <div className="flex flex-col leading-none">
        <span className="text-[19px] font-black tracking-tight text-slate-900 group-hover:text-indigo-700 transition-colors">
          {prefix}
          {highlight && <span className="text-indigo-600">{highlight}</span>}
        </span>
        <span className="text-[10px] font-semibold tracking-wider uppercase text-slate-400 mt-0.5">
          {t('publicLayout.brand.tagline')}
        </span>
      </div>
    </Link>
  );
}

function FooterBrandLogo({ homePath, alt, prefix, highlight }) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link to={homePath} className="inline-flex items-center gap-3 group">
      {!imgError ? (
        <span className="inline-flex items-center justify-center h-11 px-3 rounded-xl bg-white/95 ring-1 ring-white/15 shadow-sm transition-transform group-hover:scale-[1.02]">
          <img
            src="/Eduvora.png"
            alt={alt}
            onError={() => setImgError(true)}
            className="h-7 w-auto object-contain"
          />
        </span>
      ) : (
        <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-900/40 shrink-0">
          <BrandMark />
        </span>
      )}
      <span className="text-xl font-black tracking-tight text-white">
        {prefix}
        {highlight && <span className="text-indigo-400">{highlight}</span>}
      </span>
    </Link>
  );
}

function DefaultPublicHeader() {
  const { t, locale } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  const navItems = Array.isArray(locale?.publicLayout?.nav?.items)
    ? locale.publicLayout.nav.items
    : [];
  const homePath = navItems[0]?.to || '/';
  const loginUrl = (import.meta.env.VITE_LOGIN_URL || homePath).trim();

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_12px_rgba(15,23,42,0.04)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        <EduVoraLogo homePath={homePath} />

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.key || item.to}
                to={item.to}
                className={`px-3.5 py-2 rounded-xl text-[13px] font-semibold transition-all ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <a
            href={loginUrl}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-[13px] font-bold shadow-sm shadow-indigo-500/20 active:scale-[0.98] transition-all"
          >
            <span>{t('publicLayout.nav.portalCta')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <button
          type="button"
          aria-label={t('publicLayout.nav.toggleMenuAriaLabel')}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200/80 bg-white px-4 py-3 space-y-1 shadow-lg">
          {navItems.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.key || item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-100">
            <a
              href={loginUrl}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold"
            >
              <span>{t('publicLayout.nav.portalCta')}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

function DefaultPublicFooter() {
  const { t, locale } = useTranslation();
  const year = new Date().getFullYear();

  const { prefix, highlight } = splitBrandName(
    t('publicLayout.brand.name'),
    t('publicLayout.brand.highlight')
  );

  const footerLocale = locale?.publicLayout?.footer || {};
  const legalLinks = Array.isArray(footerLocale.legalLinks) ? footerLocale.legalLinks : [];
  const bottomLinks = Array.isArray(footerLocale.bottomLinks) ? footerLocale.bottomLinks : [];
  const supportEmail = t('publicLayout.footer.supportEmail');
  const homePath = locale?.publicLayout?.nav?.items?.[0]?.to || '/';
  const copyrightText = t('publicLayout.footer.copyright').replace('{{year}}', String(year));

  return (
    <footer className="relative bg-slate-950 text-slate-300 mt-auto overflow-hidden border-t border-slate-800/80">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[640px] h-48 bg-indigo-600/15 blur-[100px] rounded-full" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-slate-800/90">
          <div className="lg:col-span-5 space-y-4">
            <FooterBrandLogo
              homePath={homePath}
              alt={t('publicLayout.brand.logoAlt')}
              prefix={prefix}
              highlight={highlight}
            />
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              {t('publicLayout.footer.description')}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t('publicLayout.footer.complianceBadge')}</span>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-indigo-400" />
              {t('publicLayout.footer.legalHeading')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {legalLinks.map((item) => (
                <li key={item.key || item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-slate-500" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
              {t('publicLayout.footer.supportHeading')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {supportEmail && (
                <li>
                  <a
                    href={`mailto:${supportEmail}`}
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors break-all"
                  >
                    <Mail className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    {supportEmail}
                  </a>
                </li>
              )}
              <li>
                <Link
                  to={homePath}
                  className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  {t('publicLayout.footer.backToWebsite')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>{copyrightText}</p>
          <div className="flex items-center gap-4">
            {bottomLinks.map((item, idx) => (
              <React.Fragment key={item.key || item.to}>
                {idx > 0 && <span className="text-slate-700">•</span>}
                <Link to={item.to} className="hover:text-slate-300 transition-colors">
                  {item.label}
                </Link>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function PublicLayout({ children, header, footer }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8FC] text-slate-900 relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-indigo-500/[0.06] blur-[110px]" />
        <div className="absolute bottom-20 -left-24 w-[380px] h-[380px] rounded-full bg-purple-500/[0.05] blur-[110px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {header ?? <DefaultPublicHeader />}
        <main className="flex-1 w-full">{children}</main>
        {footer ?? <DefaultPublicFooter />}
      </div>
    </div>
  );
}