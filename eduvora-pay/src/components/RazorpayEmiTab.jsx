import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2, Lock } from 'lucide-react';
import {
  checkEmiEligibility,
  getEmiPlans,
  getPaymentSession,
  verifyPayment,
} from '../services/paymentApi';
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

function formatEmiError(err) {
  const rawDesc = String(
    err?.error?.description || err?.description || err?.message || ''
  ).trim();
  if (!rawDesc) return t('emi.failedError');
  return rawDesc.replace(/\s*\([A-Z0-9_]+\)\s*$/, '');
}

export default function RazorpayEmiTab({ sessionId, orderId, amount }) {
  const navigate = useNavigate();
  const fallbackTenures = useMemo(() => {
    const raw = t('emi.tenures');
    return Array.isArray(raw) ? raw : [];
  }, []);

  const [sessionInfo, setSessionInfo] = useState(null);
  const [backendBanks, setBackendBanks] = useState([]);
  const [selectedBankCode, setSelectedBankCode] = useState('');
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [eligibilityNote, setEligibilityNote] = useState('');
  const [checkingEligibility, setCheckingEligibility] = useState(false);

  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const formattedAmount = Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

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

  useEffect(() => {
    let active = true;
    if (typeof getEmiPlans !== 'function') return undefined;

    getEmiPlans(sessionId, amount)
      .then((data) => {
        if (!active) return;
        const banks = Array.isArray(data?.banks) ? data.banks : [];
        setBackendBanks(banks);
        if (banks.length > 0) {
          setSelectedBankCode((prev) => prev || banks[0].code);
          const firstPlan = banks[0]?.plans?.[0];
          if (firstPlan?.id) setSelectedPlanId((prev) => prev || firstPlan.id);
        } else if (fallbackTenures[0]?.id) {
          setSelectedPlanId((prev) => prev || fallbackTenures[0].id);
        }
      })
      .catch(() => {
        if (active && fallbackTenures[0]?.id) {
          setSelectedPlanId((prev) => prev || fallbackTenures[0].id);
        }
      });

    return () => {
      active = false;
    };
  }, [sessionId, amount, fallbackTenures]);

  const activeBankObj = useMemo(
    () => backendBanks.find((b) => b.code === selectedBankCode) || null,
    [backendBanks, selectedBankCode]
  );

  const availablePlans = useMemo(() => {
    if (activeBankObj?.plans?.length) {
      return activeBankObj.plans.map((p) => ({
        id: p.id,
        months: p.tenureMonths,
        label: p.tenureMonths
          ? `${p.tenureMonths} Months${p.interestRate ? ` (${p.interestRate}% p.a.)` : ''}`
          : p.id,
        isBackendPlan: true,
      }));
    }
    return fallbackTenures.map((item) => ({
      ...item,
      isBackendPlan: false,
    }));
  }, [activeBankObj, fallbackTenures]);

  useEffect(() => {
    const cleanDigits = cardNumber.replace(/\D/g, '');
    if (cleanDigits.length < 6 || typeof checkEmiEligibility !== 'function') {
      setEligibilityNote('');
      return undefined;
    }

    const timer = setTimeout(async () => {
      setCheckingEligibility(true);
      try {
        const res = await checkEmiEligibility({
          sessionId,
          amount,
          cardNumber: cleanDigits.slice(0, 8),
        });
        setEligibilityNote(res?.eligible ? 'Eligible for EMI' : '');
      } catch {
        setEligibilityNote('');
      } finally {
        setCheckingEligibility(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [cardNumber, sessionId, amount]);

  const handlePayEmi = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!selectedPlanId) {
      setError(t('emi.selectError'));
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
      setError(t('emi.invalidCardError'));
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const [latestSession, RazorpayCtor] = await Promise.all([
        sessionInfo ||
          (sessionId && typeof getPaymentSession === 'function'
            ? getPaymentSession(sessionId).catch(() => null)
            : Promise.resolve(null)),
        loadRazorpayCustomSdk(),
      ]);

      if (latestSession) setSessionInfo(latestSession);

      const keyId = latestSession?.razorpayKeyId;
      const razorpayOrderId =
        latestSession?.razorpayOrderId || latestSession?.paymentSessionId;
      const targetOrderId = orderId || latestSession?.orderId;
      const amountPaise = Math.round(
        Number(latestSession?.amount ?? amount ?? 0) * 100
      );

      if (!keyId || !razorpayOrderId) {
        throw new Error(t('emi.missingConfigError'));
      }

      const chosenPlan = availablePlans.find((p) => p.id === selectedPlanId);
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
        console.error('Razorpay Custom Checkout emi payment.error:', err);
        setError(formatEmiError(err));
        setSubmitting(false);
      });

      rzp.createPayment({
        amount: amountPaise,
        currency: 'INR',
        order_id: razorpayOrderId,
        method: 'emi',
        ...(chosenPlan?.isBackendPlan ? { emi_plan_id: chosenPlan.id } : {}),
        ...(selectedBankCode ? { bank: selectedBankCode } : {}),
        'card[number]': cleanNumber,
        'card[holder]': cardHolder.trim(),
        'card[expiry_month]': expMonth,
        'card[expiry_year]': expYear,
        'card[cvv]': cleanCvv,
        notes: {
          orderId: String(targetOrderId || ''),
          emiBankCode: String(selectedBankCode || ''),
          emiPlanId: String(selectedPlanId),
          emiTenureMonths: String(chosenPlan?.months || ''),
        },
        ...(latestSession?.customerEmail
          ? { email: latestSession.customerEmail }
          : {}),
        ...(cleanContact ? { contact: cleanContact } : {}),
      });
    } catch (err) {
      console.error('EMI payment initiation failed:', err);
      setError(formatEmiError(err));
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handlePayEmi} className="space-y-3 text-left">
      <div>
        <h3 className="text-sm font-bold text-[#0F172A]">{t('emi.heading')}</h3>
        <p className="text-xs text-[#64748B] mt-0.5">{t('emi.subheading')}</p>
      </div>

      {backendBanks.length > 0 && (
        <div>
          <label className="block text-[11px] font-semibold text-[#475569] mb-1">
            {t('netbanking.otherBankLabel')}
          </label>
          <select
            value={selectedBankCode}
            onChange={(e) => {
              const code = e.target.value;
              setSelectedBankCode(code);
              const bank = backendBanks.find((b) => b.code === code);
              setSelectedPlanId(bank?.plans?.[0]?.id || '');
            }}
            className="w-full h-9 px-3 text-xs rounded-lg border border-[#DCE0EE] bg-white"
          >
            {backendBanks.map((bank) => (
              <option key={bank.code} value={bank.code}>
                {bank.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-[11px] font-semibold text-[#475569] mb-1">
          {t('emi.tenureLabel')}
        </label>
        <div className="grid grid-cols-2 gap-2">
          {availablePlans.map((item) => {
            const active = selectedPlanId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedPlanId(item.id);
                  setError('');
                }}
                className={`py-2 px-3 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'border-[#5B1FF6] bg-[#F2ECFE] text-[#5B1FF6]'
                    : 'border-[#DCE0EE] bg-white text-[#334155]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <input
        type="text"
        inputMode="numeric"
        value={cardNumber}
        onChange={(e) =>
          setCardNumber(
            e.target.value
              .replace(/\D/g, '')
              .slice(0, 19)
              .replace(/(\d{4})(?=\d)/g, '$1 ')
          )
        }
        placeholder={t('card.numberPlaceholder')}
        className="w-full h-9 px-3 text-xs rounded-lg border border-[#DCE0EE]"
        required
      />

      {(checkingEligibility || eligibilityNote) && (
        <p className="text-[11px] text-[#64748B]">
          {checkingEligibility ? t('card.processingButton') : eligibilityNote}
        </p>
      )}

      <input
        type="text"
        value={cardHolder}
        onChange={(e) => setCardHolder(e.target.value)}
        placeholder={t('card.holderPlaceholder')}
        className="w-full h-9 px-3 text-xs rounded-lg border border-[#DCE0EE]"
        required
      />

      <div className="grid grid-cols-2 gap-3">
        <input
          type="text"
          inputMode="numeric"
          value={expiry}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
            setExpiry(
              digits.length <= 2
                ? digits
                : `${digits.slice(0, 2)}/${digits.slice(2)}`
            );
          }}
          placeholder={t('card.expiryPlaceholder')}
          className="h-9 px-3 text-xs rounded-lg border border-[#DCE0EE]"
          required
        />
        <input
          type="password"
          inputMode="numeric"
          maxLength={4}
          value={cvv}
          onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
          placeholder={t('card.cvvPlaceholder')}
          className="h-9 px-3 text-xs rounded-lg border border-[#DCE0EE]"
          required
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5"
        >
          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{t('emi.processingButton')}</span>
          </>
        ) : (
          <>
            <Lock className="w-3.5 h-3.5" />
            <span>{t('emi.payButton', { amount: formattedAmount })}</span>
          </>
        )}
      </button>
    </form>
  );
}