import en from '../assets/i18n/en.json';

const dictionaries = { en };
const activeLocale = 'en';

const resolvePath = (obj, path) =>
  path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);

export const t = (key, params = {}) => {
  const dict = dictionaries[activeLocale] || en;
  const value = resolvePath(dict, key);

  if (value === undefined) return key;
  if (typeof value !== 'string') return value;

  return value.replace(/\{\{(\w+)\}\}/g, (_, token) =>
    params[token] !== undefined ? String(params[token]) : `{{${token}}}`
  );
};
