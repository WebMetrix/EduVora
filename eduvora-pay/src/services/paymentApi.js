// import axios from 'axios';
// import { t } from '../utils/i18n';

// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_BASE_URL,
//   timeout: 15000,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// const getMockSession = () => {
//   if (!import.meta.env.DEV) return null;
//   const raw =
//     sessionStorage.getItem('eduvora_mock_session') ||
//     localStorage.getItem('eduvora_mock_session');
//   if (!raw) return null;
//   try {
//     return JSON.parse(raw);
//   } catch {
//     return null;
//   }
// };

// export const getPaymentSession = async (sessionId) => {
//   const mock = getMockSession();
//   if (mock) return mock;
//   const { data } = await api.get(`/api/eduvora-pay/session/${sessionId}`);
//   return data;
// };

// export const initiateUpiQr = async (sessionId) => {
//   const mock = getMockSession();
//   if (mock) {
//     const upiUri = `upi://pay?pa=eduvora@paytm&pn=EduVora&am=${mock.amount}&cu=INR&tr=${mock.orderId}`;
//     return {
//       qrData: upiUri,
//       upiIntentUrl: upiUri,
//       expiresInSeconds: 300,
//     };
//   }
//   const { data } = await api.post('/api/eduvora-pay/upi/qr', { sessionId });
//   return data;
// };

// export const validateUpiVpa = async (sessionId, vpa) => {
//   if (getMockSession()) {
//     return { valid: true, accountName: t('mock.verifiedAccountName') };
//   }
//   const { data } = await api.post('/api/eduvora-pay/upi/validate-vpa', {
//     sessionId,
//     vpa,
//   });
//   return data;
// };

// export const initiateUpiCollect = async (sessionId, vpa) => {
//   if (getMockSession()) {
//     return { status: 'PENDING' };
//   }
//   const { data } = await api.post('/api/eduvora-pay/upi/collect', {
//     sessionId,
//     vpa,
//   });
//   return data;
// };

// export const getNetBankingBanks = async (sessionId) => {
//   if (getMockSession()) {
//     return {
//       topBanks: t('netbanking.fallbackBanks'),
//       allBanks: t('netbanking.mockAllBanks'),
//     };
//   }
//   const { data } = await api.get(
//     `/api/eduvora-pay/netbanking/banks?sessionId=${encodeURIComponent(sessionId)}`
//   );
//   return data;
// };

// export const initiateNetBanking = async (sessionId, bankCode) => {
//   const mock = getMockSession();
//   if (mock) {
//     sessionStorage.setItem('eduvora_mock_status', 'TXN_SUCCESS');
//     return {
//       redirectUrl: `/status/${mock.orderId}`,
//       method: 'GET',
//       content: {},
//     };
//   }
//   const { data } = await api.post('/api/eduvora-pay/netbanking/process', {
//     sessionId,
//     bankCode,
//   });
//   return data;
// };

// export const verifyPayment = async (orderId, paymentStatus) => {
//   if (getMockSession()) return { status: 'TXN_SUCCESS' };
//   const { data } = await api.post('/api/eduvora-pay/verify', {
//     orderId,
//     paymentStatus,
//   });
//   return data;
// };

// export const getPaymentStatus = async (orderId) => {
//   if (getMockSession()) {
//     const mockStatus =
//       sessionStorage.getItem('eduvora_mock_status') || 'PENDING';
//     return {
//       status: mockStatus,
//       message:
//         mockStatus === 'TXN_SUCCESS'
//           ? t('mock.statusSuccess')
//           : mockStatus === 'TXN_FAILURE'
//             ? t('mock.statusFailure')
//             : t('mock.statusPending'),
//       returnUrl: `${import.meta.env.VITE_MAIN_APP_URL}/dashboard`,
//     };
//   }
//   const { data } = await api.get(`/api/eduvora-pay/status/${orderId}`);
//   return data;
// };

// export const getBankSlugs = async () => {
//   const { data } = await api.get('/api/eduvora-pay/netbanking/bank-slugs');
//   return data;
// };

import axios from 'axios';
import { t } from '../utils/i18n';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const getMockSession = () => {
  if (!import.meta.env.DEV) return null;
  const raw =
    sessionStorage.getItem('eduvora_mock_session') ||
    localStorage.getItem('eduvora_mock_session');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const getPaymentSession = async (sessionId) => {
  const mock = getMockSession();
  if (mock) return mock;
  const { data } = await api.get(`/api/eduvora-pay/session/${sessionId}`);
  return data;
};

export const initiateUpiQr = async (sessionId) => {
  const mock = getMockSession();
  if (mock) {
    const upiUri = `upi://pay?pa=eduvora@paytm&pn=EduVora&am=${mock.amount}&cu=INR&tr=${mock.orderId}`;
    return {
      qrData: upiUri,
      upiIntentUrl: upiUri,
      expiresInSeconds: 300,
    };
  }
  const { data } = await api.post('/api/eduvora-pay/upi/qr', { sessionId });
  return data;
};

export const validateUpiVpa = async (sessionId, vpa) => {
  if (getMockSession()) {
    return { valid: true, accountName: t('mock.verifiedAccountName') };
  }
  const { data } = await api.post('/api/eduvora-pay/upi/validate-vpa', {
    sessionId,
    vpa,
  });
  return data;
};

export const initiateUpiCollect = async (sessionId, vpa) => {
  if (getMockSession()) {
    return { status: 'PENDING' };
  }
  const { data } = await api.post('/api/eduvora-pay/upi/collect', {
    sessionId,
    vpa,
  });
  return data;
};

export const getNetBankingBanks = async (sessionId) => {
  if (getMockSession()) {
    return {
      topBanks: t('netbanking.fallbackBanks'),
      allBanks: t('netbanking.mockAllBanks'),
    };
  }
  const { data } = await api.get(
    `/api/eduvora-pay/netbanking/banks?sessionId=${encodeURIComponent(sessionId)}`
  );
  return data;
};

export const initiateNetBanking = async (sessionId, bankCode) => {
  const mock = getMockSession();
  if (mock) {
    sessionStorage.setItem('eduvora_mock_status', 'TXN_SUCCESS');
    return {
      redirectUrl: `/status/${mock.orderId}`,
      method: 'GET',
      content: {},
    };
  }
  const { data } = await api.post('/api/eduvora-pay/netbanking/process', {
    sessionId,
    bankCode,
  });
  return data;
};

export const initiateCardPayment = async (sessionId, cardPayload) => {
  const mock = getMockSession();
  if (mock) {
    sessionStorage.setItem('eduvora_mock_status', 'TXN_SUCCESS');
    return {
      status: 'TXN_SUCCESS',
      redirectUrl: `/status/${mock.orderId}`,
    };
  }
  const { data } = await api.post('/api/eduvora-pay/card/process', {
    sessionId,
    ...cardPayload,
  });
  return data;
};

export const verifyPayment = async (orderIdOrPayload, paymentStatus) => {
  if (getMockSession()) return { status: 'TXN_SUCCESS' };
  const payload =
    orderIdOrPayload && typeof orderIdOrPayload === 'object'
      ? orderIdOrPayload
      : { orderId: orderIdOrPayload, paymentStatus };
  const { data } = await api.post('/api/eduvora-pay/verify', payload);
  return data;
};

export const getPaymentStatus = async (orderId, context = 'status') => {
  if (getMockSession()) {
    const mockStatus =
      sessionStorage.getItem('eduvora_mock_status') || 'PENDING';
    return {
      status: mockStatus,
      message:
        mockStatus === 'TXN_SUCCESS'
          ? t('mock.statusSuccess')
          : mockStatus === 'TXN_FAILURE'
            ? t('mock.statusFailure')
            : t('mock.statusPending'),
      returnUrl: `${import.meta.env.VITE_MAIN_APP_URL}/dashboard`,
    };
  }
  const params = context ? `?context=${encodeURIComponent(context)}` : '';
  const { data } = await api.get(`/api/eduvora-pay/status/${encodeURIComponent(orderId)}${params}`);
  return data;
};

export const getBankSlugs = async () => {
  const { data } = await api.get('/api/eduvora-pay/netbanking/bank-slugs');
  return data;
};

export async function getEmiPlans(sessionId, amount) {
  const params = new URLSearchParams();
  if (sessionId) params.set('sessionId', sessionId);
  if (amount != null) params.set('amount', String(amount));

  const res = await fetch(`/api/eduvora-pay/emi/plans?${params.toString()}`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Failed to fetch EMI plans');
  return res.json();
}

export async function checkEmiEligibility({ sessionId, amount, cardNumber }) {
  const res = await fetch('/api/eduvora-pay/emi/eligibility', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ sessionId, amount, cardNumber }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || 'EMI eligibility check failed');
  return data;
}