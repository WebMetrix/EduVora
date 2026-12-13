import { t } from './i18n';

export const submitBankRedirect = ({ redirectUrl, method = 'POST', content = {} }) => {
  if (!redirectUrl) {
    throw new Error(t('errors.missingBankRedirect'));
  }

  if (method.toUpperCase() === 'GET' || Object.keys(content).length === 0) {
    window.location.href = redirectUrl;
    return;
  }

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = redirectUrl;

  Object.entries(content).forEach(([key, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = value;
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
};
