// import { useEffect, useRef, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { QRCodeSVG } from 'qrcode.react';
// import {
//   Loader2,
//   RefreshCw,
//   ExternalLink,
//   QrCode,
// } from 'lucide-react';
// import { initiateUpiQr, getPaymentStatus } from '../services/paymentApi';
// import InlineBrandLogos from './InlineBrandLogos';
// import { t } from '../utils/i18n';

// function resolveQrImageSrc(qrPayload) {
//   if (qrPayload?.qrImageBase64) {
//     return qrPayload.qrImageBase64.startsWith('data:image')
//       ? qrPayload.qrImageBase64
//       : `data:image/png;base64,${qrPayload.qrImageBase64}`;
//   }

//   const raw = typeof qrPayload?.qrData === 'string' ? qrPayload.qrData.trim() : '';
//   if (!raw) return null;

//   // Cashfree returns a data:image/png;base64,... string or an image URL
//   if (raw.startsWith('data:image') || /^https?:\/\//i.test(raw)) {
//     return raw;
//   }

//   // Raw base64 PNG without the data URI prefix (PNG base64 always starts with iVBOR)
//   if (raw.startsWith('iVBOR')) {
//     return `data:image/png;base64,${raw}`;
//   }

//   return null;
// }

// export default function UpiQrTab({ sessionId, orderId, amount }) {
//   const navigate = useNavigate();
//   const [qrPayload, setQrPayload] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [checking, setChecking] = useState(false);
//   const [error, setError] = useState('');
//   const [secondsLeft, setSecondsLeft] = useState(300);
//   const pollRef = useRef(null);

//   const isExpired = secondsLeft <= 0;
//   const formattedAmount = Number(amount).toLocaleString('en-IN', {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   });
//   const supportedApps = t('upiQr.supportedApps');

//   const loadQr = async () => {
//     setLoading(true);
//     setError('');
//     try {
//       const data = await initiateUpiQr(sessionId);
//       setQrPayload(data);
//       setSecondsLeft(data.expiresInSeconds || 300);
//     } catch (err) {
//       setError(err.response?.data?.message || t('upiQr.errorDefault'));
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadQr();
//   }, [sessionId]);

//   useEffect(() => {
//     if (!qrPayload || isExpired) return;
//     const timer = setInterval(() => {
//       setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
//     }, 1000);
//     return () => clearInterval(timer);
//   }, [qrPayload, isExpired]);

//   useEffect(() => {
//     if (!qrPayload || isExpired) return;

//     pollRef.current = setInterval(async () => {
//       try {
//         const res = await getPaymentStatus(orderId);
//         if (res.status === 'TXN_SUCCESS' || res.status === 'TXN_FAILURE') {
//           clearInterval(pollRef.current);
//           navigate(`/status/${orderId}`);
//         }
//       } catch {
//         // Ignore transient network blips
//       }
//     }, 3000);

//     return () => clearInterval(pollRef.current);
//   }, [qrPayload, isExpired, orderId, navigate]);

//   const handleManualCheck = async () => {
//     setChecking(true);
//     try {
//       const res = await getPaymentStatus(orderId);
//       if (res.status === 'TXN_SUCCESS' || res.status === 'TXN_FAILURE') {
//         clearInterval(pollRef.current);
//         navigate(`/status/${orderId}`);
//       }
//     } finally {
//       setChecking(false);
//     }
//   };

//   const mins = Math.floor(secondsLeft / 60);
//   const secs = String(secondsLeft % 60).padStart(2, '0');
//   const timeStr = `${mins}:${secs}`;

//   if (loading) {
//     return (
//       <div className="py-12 flex flex-col items-center justify-center text-[#64748B] gap-2.5">
//         <Loader2 className="w-6 h-6 animate-spin text-[#5B1FF6]" />
//         <span className="text-xs font-medium">{t('upiQr.generating')}</span>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-center space-y-2.5">
//         <p className="text-xs text-red-700">{error}</p>
//         <button
//           type="button"
//           onClick={loadQr}
//           className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-100 cursor-pointer"
//         >
//           <RefreshCw className="w-3.5 h-3.5" />
//           {t('upiQr.retryButton')}
//         </button>
//       </div>
//     );
//   }

//   const qrImageSrc = resolveQrImageSrc(qrPayload);
//   const qrString = qrPayload?.upiIntentUrl || qrPayload?.qrData || '';

//   return (
//     <div className="flex flex-col items-center text-center">
//       <h3 className="text-sm font-bold text-[#0F172A]">
//         {t('upiQr.heading')}
//       </h3>

//       <div className="mt-1 inline-flex items-center gap-2 text-[11px] font-medium text-[#64748B]">
//         <span className="relative flex h-2 w-2">
//           <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
//           <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
//         </span>
//         <span>{t('upiQr.listeningStatus')}</span>
//         <span className="text-[#CBD5E1]">•</span>
//         <span className="font-mono font-semibold text-[#5B1FF6] tabular-nums">
//           {t('upiQr.expiresIn', { time: timeStr })}
//         </span>
//       </div>

//       {/* Compact Fintech QR Frame */}
//       <div className="mt-3.5 relative p-3.5 bg-white rounded-xl border border-[#EAECF4] shadow-xs">
//         <span className="pointer-events-none absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#5B1FF6] rounded-tl-sm" />
//         <span className="pointer-events-none absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#5B1FF6] rounded-tr-sm" />
//         <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#5B1FF6] rounded-bl-sm" />
//         <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#5B1FF6] rounded-br-sm" />

//         {isExpired ? (
//           <div className="w-[156px] h-[156px] flex flex-col items-center justify-center gap-2 bg-[#F8F9FE] rounded-lg">
//             <QrCode className="w-7 h-7 text-[#94A3B8]" />
//             <p className="text-xs font-medium text-[#64748B]">
//               {t('upiQr.expiredText')}
//             </p>
//             <button
//               type="button"
//               onClick={loadQr}
//               className="px-3.5 py-1.5 text-xs font-semibold bg-[#5B1FF6] text-white rounded-lg hover:bg-[#4A14D9] cursor-pointer"
//             >
//               {t('upiQr.regenerateButton')}
//             </button>
//           </div>
//         ) : qrImageSrc ? (
//           <div className="relative w-[156px] h-[156px]">
//             <img
//               src={qrImageSrc}
//               alt={t('upiQr.qrAlt')}
//               className="w-full h-full object-contain"
//             />
//             <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
//               <div className="w-[38px] h-[38px] rounded-md bg-white p-1 flex items-center justify-center">
//                 <img
//                   src="/logo.png"
//                   alt={t('brand.logoAlt')}
//                   className="w-full h-full object-contain"
//                 />
//               </div>
//             </div>
//           </div>
//         ) : (
//           <QRCodeSVG value={qrString} size={156} level="M" />
//         )}
//       </div>

//       {/* Borderless Inline UPI App Logos */}
//       <div className="mt-3.5">
//         <InlineBrandLogos
//           items={Array.isArray(supportedApps) ? supportedApps : []}
//           showMore={true}
//         />
//       </div>

//       {/* Mobile UPI Intent CTA */}
//       {qrPayload?.upiIntentUrl && !isExpired && (
//         <a
//           href={qrPayload.upiIntentUrl}
//           className="mt-3.5 w-full py-2.5 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] text-white font-semibold text-sm rounded-xl transition flex items-center justify-center gap-2 sm:hidden"
//         >
//           <ExternalLink className="w-4 h-4" />
//           {t('upiQr.openAppButton', { amount: formattedAmount })}
//         </a>
//       )}

//       <p className="mt-3 text-[11px] text-[#94A3B8]">
//         {t('upiQr.autoRedirectNote')}
//       </p>

//       {!isExpired && (
//         <button
//           type="button"
//           onClick={handleManualCheck}
//           disabled={checking}
//           className="mt-2 text-xs font-semibold text-[#5B1FF6] hover:text-[#4A14D9] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
//         >
//           <RefreshCw className={`w-3 h-3 ${checking ? 'animate-spin' : ''}`} />
//           {checking ? t('upiQr.checkingStatus') : t('upiQr.checkStatusButton')}
//         </button>
//       )}
//     </div>
//   );
// }

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Loader2,
  RefreshCw,
  ExternalLink,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import {
  initiateUpiQr,
  getPaymentStatus,
  getPaymentSession,
  verifyPayment,
} from '../services/paymentApi';
import InlineBrandLogos from './InlineBrandLogos';
import { t } from '../utils/i18n';

function resolveQrImageSrc(qrPayload) {
  if (qrPayload?.qrImageBase64) {
    return qrPayload.qrImageBase64.startsWith('data:image')
      ? qrPayload.qrImageBase64
      : `data:image/png;base64,${qrPayload.qrImageBase64}`;
  }

  const raw = typeof qrPayload?.qrData === 'string' ? qrPayload.qrData.trim() : '';
  if (!raw) return null;

  if (raw.startsWith('data:image') || /^https?:\/\//i.test(raw)) {
    return raw;
  }

  if (raw.startsWith('iVBOR')) {
    return `data:image/png;base64,${raw}`;
  }

  return null;
}

function loadRazorpayCheckoutScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(window.Razorpay);
      return;
    }

    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(window.Razorpay));
      existing.addEventListener('error', () => reject(new Error('Failed to load Razorpay SDK')));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
    document.body.appendChild(script);
  });
}

export default function UpiQrTab({ sessionId, orderId, amount }) {
  const navigate = useNavigate();
  const [qrPayload, setQrPayload] = useState(null);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [launchingCheckout, setLaunchingCheckout] = useState(false);
  const [error, setError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(300);
  const pollRef = useRef(null);
  const loadedSessionRef = useRef('');

  const isExpired = secondsLeft <= 0;
  const formattedAmount = Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const supportedApps = t('upiQr.supportedApps');

  const loadQr = async () => {
    setLoading(true);
    setError('');
    try {
      const [data, sessionData] = await Promise.all([
        initiateUpiQr(sessionId),
        sessionId && typeof getPaymentSession === 'function'
          ? getPaymentSession(sessionId).catch(() => null)
          : Promise.resolve(null),
      ]);
      setQrPayload(data);
      if (sessionData) setSessionInfo(sessionData);
      setSecondsLeft(data.expiresInSeconds || 300);
    } catch (err) {
      setError(err.response?.data?.message || t('upiQr.errorDefault'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!sessionId || loadedSessionRef.current === sessionId) return;
    loadedSessionRef.current = sessionId;
    loadQr();
  }, [sessionId]);

  useEffect(() => {
    if (!qrPayload || isExpired) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [qrPayload, isExpired]);

  useEffect(() => {
    if (!qrPayload || isExpired || launchingCheckout) return;

    pollRef.current = setInterval(async () => {
      try {
        const res = await getPaymentStatus(orderId, 'checkout');
        if (res.status === 'TXN_SUCCESS' || res.status === 'TXN_FAILURE') {
          clearInterval(pollRef.current);
          navigate(`/status/${orderId}`);
        }
      } catch {
        // Ignore transient network blips
      }
    }, 3000);

    return () => clearInterval(pollRef.current);
  }, [qrPayload, isExpired, launchingCheckout, orderId, navigate]);

  const handleManualCheck = async () => {
    setChecking(true);
    try {
      const res = await getPaymentStatus(orderId, 'checkout');
      if (res.status === 'TXN_SUCCESS' || res.status === 'TXN_FAILURE') {
        clearInterval(pollRef.current);
        navigate(`/status/${orderId}`);
      }
    } finally {
      setChecking(false);
    }
  };

  const handleRazorpayCheckout = async () => {
    setLaunchingCheckout(true);
    setError('');
    clearInterval(pollRef.current);

    try {
      const RazorpayCtor = await loadRazorpayCheckoutScript();
      const latestSession =
        sessionInfo ||
        (sessionId && typeof getPaymentSession === 'function'
          ? await getPaymentSession(sessionId)
          : null);

      const razorpayOrderId =
        qrPayload?.orderId ||
        latestSession?.razorpayOrderId ||
        latestSession?.paymentSessionId;
      const keyId = latestSession?.razorpayKeyId;

      if (!keyId || !razorpayOrderId) {
        throw new Error('Missing Razorpay checkout configuration for this order.');
      }

      const amountPaise = Math.round(Number(latestSession?.amount ?? amount ?? 0) * 100);

      const rzp = new RazorpayCtor({
        key: keyId,
        amount: amountPaise,
        currency: 'INR',
        name: 'EduVora',
        description: latestSession?.packageName || `Order ${orderId}`,
        order_id: razorpayOrderId,
        prefill: {
          name: latestSession?.customerName || '',
          email: latestSession?.customerEmail || '',
          contact: latestSession?.customerPhone || '',
        },
        theme: {
          color: '#5B1FF6',
        },
        handler: async (response) => {
          try {
            if (typeof verifyPayment === 'function') {
              await verifyPayment({
                orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
            }
          } catch {
            // Webhook or status page will also reconcile status
          } finally {
            setLaunchingCheckout(false);
            navigate(`/status/${orderId}`);
          }
        },
        modal: {
          ondismiss: () => {
            setLaunchingCheckout(false);
          },
        },
      });

      rzp.open();
    } catch (err) {
      setError(err.message || 'Unable to launch Razorpay Checkout.');
      setLaunchingCheckout(false);
    }
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const timeStr = `${mins}:${secs}`;

  if (loading) {
    return (
      <div className="py-12 flex flex-col items-center justify-center text-[#64748B] gap-2.5">
        <Loader2 className="w-6 h-6 animate-spin text-[#5B1FF6]" />
        <span className="text-xs font-medium">{t('upiQr.generating')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-center space-y-2.5">
        <p className="text-xs text-red-700">{error}</p>
        <button
          type="button"
          onClick={() => {
            loadedSessionRef.current = '';
            loadQr();
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-100 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {t('upiQr.retryButton')}
        </button>
      </div>
    );
  }

  const upiUri = typeof qrPayload?.upiIntentUrl === 'string' ? qrPayload.upiIntentUrl.trim() : '';
  const qrImageSrc = !upiUri ? resolveQrImageSrc(qrPayload) : null;
  const qrString = upiUri || (typeof qrPayload?.qrData === 'string' ? qrPayload.qrData.trim() : '');
  const isQrUnavailable = Boolean(qrPayload?.qrUnavailable) || (!qrImageSrc && !qrString);

  return (
    <div className="flex flex-col items-center text-center">
      <h3 className="text-sm font-bold text-[#0F172A]">
        {t('upiQr.heading')}
      </h3>

      <div className="mt-1 inline-flex items-center gap-2 text-[11px] font-medium text-[#64748B]">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span>{t('upiQr.listeningStatus')}</span>
        <span className="text-[#CBD5E1]">•</span>
        <span className="font-mono font-semibold text-[#5B1FF6] tabular-nums">
          {t('upiQr.expiresIn', { time: timeStr })}
        </span>
      </div>

      {/* Compact Fintech QR Frame or Checkout Fallback */}
      <div className="mt-3.5 relative p-3.5 bg-white rounded-xl border border-[#EAECF4] shadow-xs w-full max-w-[260px]">
        <span className="pointer-events-none absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#5B1FF6] rounded-tl-sm" />
        <span className="pointer-events-none absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#5B1FF6] rounded-tr-sm" />
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#5B1FF6] rounded-bl-sm" />
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#5B1FF6] rounded-br-sm" />

        {isExpired ? (
          <div className="w-[168px] h-[168px] mx-auto flex flex-col items-center justify-center gap-2 bg-[#F8F9FE] rounded-lg">
            <QrCode className="w-7 h-7 text-[#94A3B8]" />
            <p className="text-xs font-medium text-[#64748B]">
              {t('upiQr.expiredText')}
            </p>
            <button
              type="button"
              onClick={() => {
                loadedSessionRef.current = '';
                loadQr();
              }}
              className="px-3.5 py-1.5 text-xs font-semibold bg-[#5B1FF6] text-white rounded-lg hover:bg-[#4A14D9] cursor-pointer"
            >
              {t('upiQr.regenerateButton')}
            </button>
          </div>
        ) : isQrUnavailable ? (
          <div className="py-3 px-2 flex flex-col items-center justify-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-[#5B1FF6]" />
            <p className="text-xs font-semibold text-[#0F172A]">
              Direct QR unavailable for this live order
            </p>
            <p className="text-[11px] text-[#64748B] leading-snug">
              Complete ₹{formattedAmount} via Razorpay Checkout (GPay, UPI, Cards & NetBanking) or try UPI ID.
            </p>
            <button
              type="button"
              onClick={handleRazorpayCheckout}
              disabled={launchingCheckout}
              className="w-full py-2 px-3 bg-[#5B1FF6] hover:bg-[#4A14D9] text-white text-xs font-semibold rounded-lg transition inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {launchingCheckout && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {launchingCheckout ? 'Opening Checkout...' : `Pay ₹${formattedAmount} with Razorpay`}
            </button>
          </div>
) : qrImageSrc ? (
          <div className="relative w-[184px] h-[184px] mx-auto overflow-hidden rounded-lg bg-white p-2">
            <img
              src={qrImageSrc}
              alt={t('upiQr.qrAlt')}
              className="w-full h-full object-cover object-[45%_54%] scale-[1.72] origin-[45%_54%]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-white" />
          </div>
        ) : (
          <div className="flex justify-center">
            <QRCodeSVG value={qrString} size={168} level="M" />
          </div>
        )}
      </div>

      {/* Borderless Inline UPI App Logos */}
      <div className="mt-3.5">
        <InlineBrandLogos
          items={Array.isArray(supportedApps) ? supportedApps : []}
          showMore={true}
        />
      </div>

      {/* Mobile UPI Intent CTA */}
      {qrPayload?.upiIntentUrl && !isExpired && (
        <a
          href={qrPayload.upiIntentUrl}
          className="mt-3.5 w-full py-2.5 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] text-white font-semibold text-sm rounded-xl transition flex items-center justify-center gap-2 sm:hidden"
        >
          <ExternalLink className="w-4 h-4" />
          {t('upiQr.openAppButton', { amount: formattedAmount })}
        </a>
      )}

      <p className="mt-3 text-[11px] text-[#94A3B8]">
        {t('upiQr.autoRedirectNote')}
      </p>

      {!isExpired && (
        <button
          type="button"
          onClick={handleManualCheck}
          disabled={checking}
          className="mt-2 text-xs font-semibold text-[#5B1FF6] hover:text-[#4A14D9] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3 h-3 ${checking ? 'animate-spin' : ''}`} />
          {checking ? t('upiQr.checkingStatus') : t('upiQr.checkStatusButton')}
        </button>
      )}
    </div>
  );
}