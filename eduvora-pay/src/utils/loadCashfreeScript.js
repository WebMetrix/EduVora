import { t } from './i18n';

export const loadCashfreeScript = (mode = 'sandbox') => {
  return new Promise((resolve, reject) => {
    if (window.Cashfree) {
      return resolve(window.Cashfree({ mode }));
    }

    const scriptId = 'cashfree-js-v3';
    const existing = document.getElementById(scriptId);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.Cashfree({ mode })));
      existing.addEventListener('error', () =>
        reject(new Error(t('errors.gatewayScriptLoad')))
      );
      return;
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = import.meta.env.VITE_CASHFREE_SRC;
    script.async = true;

    script.onload = () => {
      if (window.Cashfree) {
        resolve(window.Cashfree({ mode }));
      } else {
        reject(new Error(t('errors.gatewayInit')));
      }
    };

    script.onerror = () => reject(new Error(t('errors.gatewayScriptLoad')));
    document.body.appendChild(script);
  });
};