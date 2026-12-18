// import { useEffect, useRef, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Lock, Loader2, ShieldCheck } from 'lucide-react';
// import { loadCashfreeScript } from '../utils/loadCashfreeScript';
// import { t } from '../utils/i18n';

// const ELEMENT_STYLE = {
//   base: {
//     fontSize: '13px',
//     fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
//     color: '#0F172A',
//     '::placeholder': {
//       color: '#94A3B8',
//     },
//   },
//   invalid: {
//     color: '#DC2626',
//   },
// };

// export default function CardCashfreeTab({
//   paymentSessionId,
//   orderId,
//   amount,
//   environment = 'sandbox',
// }) {
//   const navigate = useNavigate();

//   const cashfreeRef = useRef(null);
//   const cardNumberRef = useRef(null);
//   const cardHolderRef = useRef(null);
//   const cardExpiryRef = useRef(null);
//   const cardCvvRef = useRef(null);

//   const [ready, setReady] = useState(false);
//   const [canPay, setCanPay] = useState(false);
//   const [paying, setPaying] = useState(false);
//   const [error, setError] = useState('');

//   const formattedAmount = Number(amount || 0).toLocaleString('en-IN', {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   });

//   useEffect(() => {
//     let mounted = true;
//     const created = [];

//     async function initElements() {
//       try {
//         await loadCashfreeScript();
//         if (!mounted || !window.Cashfree) return;

//         const cashfree = window.Cashfree({
//           mode: environment === 'production' ? 'production' : 'sandbox',
//         });
//         cashfreeRef.current = cashfree;

//         const cardNumber = cashfree.create('cardNumber', {
//           values: { placeholder: t('card.numberPlaceholder') },
//           style: ELEMENT_STYLE,
//         });
//         const cardHolder = cashfree.create('cardHolder', {
//           values: { placeholder: t('card.holderPlaceholder') },
//           style: ELEMENT_STYLE,
//         });
//         const cardExpiry = cashfree.create('cardExpiry', {
//           values: { placeholder: t('card.expiryPlaceholder') },
//           style: ELEMENT_STYLE,
//         });
//         const cardCvv = cashfree.create('cardCvv', {
//           values: { placeholder: t('card.cvvPlaceholder') },
//           style: ELEMENT_STYLE,
//         });

//         created.push(cardNumber, cardHolder, cardExpiry, cardCvv);
//         cardNumberRef.current = cardNumber;
//         cardHolderRef.current = cardHolder;
//         cardExpiryRef.current = cardExpiry;
//         cardCvvRef.current = cardCvv;

//         cardNumber.mount('#cf-card-number');
//         cardHolder.mount('#cf-card-holder');
//         cardExpiry.mount('#cf-card-expiry');
//         cardCvv.mount('#cf-card-cvv');

//         const checkComplete = () => {
//           const isComplete =
//             cardNumber.isComplete() &&
//             cardHolder.isComplete() &&
//             cardExpiry.isComplete() &&
//             cardCvv.isComplete();
//           setCanPay(Boolean(isComplete));
//         };

//         cardNumber.on('change', (data) => {
//           if (data?.value?.cvvLength) {
//             cardCvv.update({ cvvLength: data.value.cvvLength });
//           }
//           checkComplete();
//         });
//         cardHolder.on('change', checkComplete);
//         cardExpiry.on('change', checkComplete);
//         cardCvv.on('change', checkComplete);

//         cardNumber.on('ready', () => {
//           if (mounted) setReady(true);
//         });
//       } catch (err) {
//         if (mounted) {
//           setError(err?.message || t('card.errorLoadFields'));
//         }
//       }
//     }

//     initElements();

//     return () => {
//       mounted = false;
//       created.forEach((el) => {
//         try {
//           el.unmount?.();
//         } catch {
//           // Ignore unmount errors
//         }
//       });
//     };
//   }, [environment]);

//   const handlePay = async (e) => {
//     e.preventDefault();
//     if (!cashfreeRef.current || !cardNumberRef.current || paying) return;

//     setPaying(true);
//     setError('');

//     try {
//       const result = await cashfreeRef.current.pay({
//         paymentMethod: cardNumberRef.current,
//         paymentSessionId,
//         returnUrl: `${window.location.origin}/status/${orderId}`,
//       });

//       if (result?.error) {
//         setError(result.error.message || t('card.errorPaymentFailed'));
//         setPaying(false);
//         return;
//       }

//       if (result?.paymentDetails) {
//         navigate(`/status/${orderId}`);
//       }
//     } catch (err) {
//       setError(err?.message || t('card.errorPaymentFailed'));
//       setPaying(false);
//     }
//   };

//   return (
//     <form onSubmit={handlePay} className="space-y-3.5 text-left">
//       <div className="flex items-center justify-between">
//         <h3 className="text-sm font-bold text-[#0F172A]">
//           {t('card.heading')}
//         </h3>
//         <span className="text-[11px] font-medium text-[#64748B]">
//           {t('card.supportedNetworks')}
//         </span>
//       </div>

//       {!ready && !error && (
//         <div className="py-4 flex items-center justify-center gap-2 text-xs text-[#64748B]">
//           <Loader2 className="w-4 h-4 animate-spin text-[#5B1FF6]" />
//           <span>{t('card.loadingFields')}</span>
//         </div>
//       )}

//       <div className={ready ? 'space-y-3' : 'opacity-0 h-0 overflow-hidden'}>
//         <div>
//           <label className="block text-[11px] font-semibold text-[#475569] mb-1">
//             {t('card.numberLabel')}
//           </label>
//           <div
//             id="cf-card-number"
//             className="w-full h-10 px-3 flex items-center rounded-lg border border-[#E2E8F0] bg-white focus-within:border-[#5B1FF6] focus-within:ring-2 focus-within:ring-[#5B1FF6]/15 transition"
//           />
//         </div>

//         <div>
//           <label className="block text-[11px] font-semibold text-[#475569] mb-1">
//             {t('card.holderLabel')}
//           </label>
//           <div
//             id="cf-card-holder"
//             className="w-full h-10 px-3 flex items-center rounded-lg border border-[#E2E8F0] bg-white focus-within:border-[#5B1FF6] focus-within:ring-2 focus-within:ring-[#5B1FF6]/15 transition"
//           />
//         </div>

//         <div className="grid grid-cols-2 gap-3">
//           <div>
//             <label className="block text-[11px] font-semibold text-[#475569] mb-1">
//               {t('card.expiryLabel')}
//             </label>
//             <div
//               id="cf-card-expiry"
//               className="w-full h-10 px-3 flex items-center rounded-lg border border-[#E2E8F0] bg-white focus-within:border-[#5B1FF6] focus-within:ring-2 focus-within:ring-[#5B1FF6]/15 transition"
//             />
//           </div>

//           <div>
//             <label className="block text-[11px] font-semibold text-[#475569] mb-1">
//               {t('card.cvvLabel')}
//             </label>
//             <div
//               id="cf-card-cvv"
//               className="w-full h-10 px-3 flex items-center rounded-lg border border-[#E2E8F0] bg-white focus-within:border-[#5B1FF6] focus-within:ring-2 focus-within:ring-[#5B1FF6]/15 transition"
//             />
//           </div>
//         </div>
//       </div>

//       {error && (
//         <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
//           {error}
//         </div>
//       )}

//       <button
//         type="submit"
//         disabled={!ready || !canPay || paying}
//         className="w-full py-2.5 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
//       >
//         {paying ? (
//           <>
//             <Loader2 className="w-4 h-4 animate-spin" />
//             <span>{t('card.processingButton')}</span>
//           </>
//         ) : (
//           <>
//             <Lock className="w-3.5 h-3.5" />
//             <span>{t('card.payButton', { amount: formattedAmount })}</span>
//           </>
//         )}
//       </button>

//       <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#94A3B8]">
//         <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
//         <span>{t('card.securityNote')}</span>
//       </div>
//     </form>
//   );
// }

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Loader2, ShieldCheck } from 'lucide-react';
import {
  getPaymentSession,
  initiateCardPayment,
  verifyPayment,
} from '../services/paymentApi';
import { submitBankRedirect } from '../utils/bankFormRedirect';
import InlineBrandLogos from './InlineBrandLogos';
import { t } from '../utils/i18n';

function loadRazorpayCustomSdk() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay && typeof window.Razorpay === 'function') {
      resolve(window.Razorpay);
      return;
    }

    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/razorpay.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(window.Razorpay));
      existing.addEventListener('error', () =>
        reject(new Error(t('netbanking.sdkLoadError')))
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/razorpay.js';
    script.async = true;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error(t('netbanking.sdkLoadError')));
    document.body.appendChild(script);
  });
}

function formatCardError(err) {
  const rawDesc = String(
    err?.error?.description || err?.description || err?.message || ''
  ).trim();
  if (!rawDesc) return t('razorpay.cardFailedError');
  return rawDesc.replace(/\s*\([A-Z0-9_]+\)\s*$/, '');
}

export default function RazorpayCardTab({ sessionId, orderId, amount }) {
  const navigate = useNavigate();
  const [sessionInfo, setSessionInfo] = useState(null);
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const numericAmount = Number(amount || 0);
  const formattedAmount = numericAmount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const supportedBrands = t('card.supportedBrands');

  useEffect(() => {
    let active = true;
    if (!sessionId || typeof getPaymentSession !== 'function') return undefined;

    getPaymentSession(sessionId)
      .then((res) => {
        if (active && res) setSessionInfo(res);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [sessionId]);

  const handleCardNumberChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 19);
    const grouped = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(grouped);
  };

  const handleExpiryChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) {
      setExpiry(digits);
    } else {
      setExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setError('');

    if (Math.round(numericAmount * 100) < 100) {
      setError(t('razorpay.cardMinAmountError'));
      return;
    }

    const cleanNumber = cardNumber.replace(/\D/g, '');
    const [expMonth = '', expYearRaw = ''] = expiry.split('/');
    const expYear = expYearRaw.length === 2 ? `20${expYearRaw}` : expYearRaw;
    const cleanCvv = cvv.replace(/\D/g, '');

    if (
      cleanNumber.length < 12 ||
      !cardHolder.trim() ||
      expMonth.length !== 2 ||
      expYear.length !== 4 ||
      cleanCvv.length < 3
    ) {
      setError(t('razorpay.cardInvalidError'));
      return;
    }

    setSubmitting(true);

    try {
      const [latestSession, processRes, RazorpayCtor] = await Promise.all([
        sessionInfo ||
          (sessionId && typeof getPaymentSession === 'function'
            ? getPaymentSession(sessionId).catch(() => null)
            : Promise.resolve(null)),
        typeof initiateCardPayment === 'function'
          ? initiateCardPayment(sessionId, { orderId }).catch(() => null)
          : Promise.resolve(null),
        loadRazorpayCustomSdk(),
      ]);

      if (latestSession) setSessionInfo(latestSession);

      if (processRes?.redirectUrl) {
        submitBankRedirect({
          redirectUrl: processRes.redirectUrl,
          method: processRes.method || 'GET',
          content: processRes.content || {},
        });
        return;
      }

      const keyId = latestSession?.razorpayKeyId || processRes?.razorpayKeyId;
      const razorpayOrderId =
        processRes?.razorpayOrderId ||
        latestSession?.razorpayOrderId ||
        latestSession?.paymentSessionId;
      const targetOrderId = orderId || latestSession?.orderId;
      const amountPaise = Math.round(
        Number(latestSession?.amount ?? amount ?? 0) * 100
      );

      if (!keyId || !razorpayOrderId) {
        throw new Error(t('razorpay.cardMissingKeyError'));
      }

      const cleanContact = String(latestSession?.customerPhone || '')
        .replace(/\D/g, '')
        .slice(-10);

      const rzp = new RazorpayCtor({ key: keyId });

      rzp.on('payment.success', async (response) => {
        try {
          if (typeof verifyPayment === 'function' && targetOrderId) {
            await verifyPayment({
              orderId: targetOrderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          }
        } finally {
          setSubmitting(false);
          if (targetOrderId) navigate(`/status/${targetOrderId}`);
        }
      });

      rzp.on('payment.error', (err) => {
        console.error('Razorpay Custom Checkout card payment.error:', err);
        setError(formatCardError(err));
        setSubmitting(false);
      });

      rzp.createPayment({
        amount: amountPaise,
        currency: 'INR',
        order_id: razorpayOrderId,
        method: 'card',
        'card[number]': cleanNumber,
        'card[holder]': cardHolder.trim(),
        'card[expiry_month]': expMonth,
        'card[expiry_year]': expYear,
        'card[cvv]': cleanCvv,
        notes: {
          orderId: String(targetOrderId || ''),
        },
        ...(latestSession?.customerEmail
          ? { email: latestSession.customerEmail }
          : {}),
        ...(cleanContact ? { contact: cleanContact } : {}),
      });
    } catch (err) {
      console.error('Card payment initiation failed:', err);
      setError(formatCardError(err));
      setSubmitting(false);
    }
  };

  const isFormFilled =
    cardNumber.replace(/\D/g, '').length >= 12 &&
    cardHolder.trim().length > 1 &&
    expiry.replace(/\D/g, '').length >= 4 &&
    cvv.replace(/\D/g, '').length >= 3;

  return (
    <form onSubmit={handlePay} className="space-y-3 text-left">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-[#0F172A]">
          {t('card.heading')}
        </h3>
        <InlineBrandLogos
          items={Array.isArray(supportedBrands) ? supportedBrands : []}
          showMore={false}
          compact={true}
        />
      </div>

      <div>
        <label
          htmlFor="ev-card-number"
          className="block text-[11px] font-semibold text-[#475569] mb-1"
        >
          {t('card.numberLabel')}
        </label>
        <input
          id="ev-card-number"
          type="text"
          inputMode="numeric"
          autoComplete="cc-number"
          value={cardNumber}
          onChange={handleCardNumberChange}
          placeholder={t('card.numberPlaceholder')}
          className="w-full h-9 px-3 text-xs text-[#0F172A] rounded-lg border border-[#DCE0EE] bg-white focus:outline-none focus:border-[#5B1FF6] focus:ring-2 focus:ring-[#5B1FF6]/15"
          required
        />
      </div>

      <div>
        <label
          htmlFor="ev-card-holder"
          className="block text-[11px] font-semibold text-[#475569] mb-1"
        >
          {t('card.holderLabel')}
        </label>
        <input
          id="ev-card-holder"
          type="text"
          autoComplete="cc-name"
          value={cardHolder}
          onChange={(e) => setCardHolder(e.target.value)}
          placeholder={t('card.holderPlaceholder')}
          className="w-full h-9 px-3 text-xs text-[#0F172A] rounded-lg border border-[#DCE0EE] bg-white focus:outline-none focus:border-[#5B1FF6] focus:ring-2 focus:ring-[#5B1FF6]/15"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="ev-card-expiry"
            className="block text-[11px] font-semibold text-[#475569] mb-1"
          >
            {t('card.expiryLabel')}
          </label>
          <input
            id="ev-card-expiry"
            type="text"
            inputMode="numeric"
            autoComplete="cc-exp"
            value={expiry}
            onChange={handleExpiryChange}
            placeholder={t('card.expiryPlaceholder')}
            className="w-full h-9 px-3 text-xs text-[#0F172A] rounded-lg border border-[#DCE0EE] bg-white focus:outline-none focus:border-[#5B1FF6] focus:ring-2 focus:ring-[#5B1FF6]/15"
            required
          />
        </div>

        <div>
          <label
            htmlFor="ev-card-cvv"
            className="block text-[11px] font-semibold text-[#475569] mb-1"
          >
            {t('card.cvvLabel')}
          </label>
          <input
            id="ev-card-cvv"
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            maxLength={4}
            value={cvv}
            onChange={(e) =>
              setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
            }
            placeholder={t('card.cvvPlaceholder')}
            className="w-full h-9 px-3 text-xs text-[#0F172A] rounded-lg border border-[#DCE0EE] bg-white focus:outline-none focus:border-[#5B1FF6] focus:ring-2 focus:ring-[#5B1FF6]/15"
            required
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || !isFormFilled}
        className="w-full py-2.5 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{t('razorpay.cardProcessingButton')}</span>
          </>
        ) : (
          <>
            <Lock className="w-3.5 h-3.5" />
            <span>
              {t('razorpay.cardPayButton', { amount: formattedAmount })}
            </span>
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#94A3B8]">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
        <span>{t('razorpay.cardSecurityNote')}</span>
      </div>
    </form>
  );
}