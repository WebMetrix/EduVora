import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import en from '../assets/locales/i18n/en.json';

const LOCALES = {
  en,
};

function resolvePath(obj, key) {
  if (!obj || !key) return undefined;
  return key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

function interpolate(value, vars = {}) {
  if (typeof value !== 'string') return value;
  return value.replace(/\{\{(\w+)\}\}/g, (_, name) =>
    vars[name] !== undefined && vars[name] !== null ? String(vars[name]) : ''
  );
}

/**
 * Standalone translator for non-React modules (utils, services, hooks).
 */
export function translate(key, vars = {}, locale = 'en') {
  const dict = LOCALES[locale] || LOCALES.en;
  const raw = resolvePath(dict, key) ?? resolvePath(LOCALES.en, key);
  if (raw === undefined) return key;
  return interpolate(raw, vars);
}

const I18nContext = createContext({
  locale: 'en',
  setLocale: () => {},
  t: (key, vars) => translate(key, vars, 'en'),
  tRaw: (key) => resolvePath(LOCALES.en, key),
});

export function I18nProvider({ children, defaultLocale = 'en' }) {
  const [locale, setLocale] = useState(LOCALES[defaultLocale] ? defaultLocale : 'en');

  const t = useCallback((key, vars) => translate(key, vars, locale), [locale]);

  const tRaw = useCallback(
    (key) => {
      const dict = LOCALES[locale] || LOCALES.en;
      return resolvePath(dict, key) ?? resolvePath(LOCALES.en, key);
    },
    [locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, tRaw }),
    [locale, t, tRaw]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
