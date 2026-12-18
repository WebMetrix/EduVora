import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2, Lock } from 'lucide-react';
import { getPaymentSession, verifyPayment } from '../services/paymentApi';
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

function formatWalletError(err) {
  const rawDesc = String(
    err?.error?.description || err?.description || err?.message || ''
  ).trim();
  if (!rawDesc) return t('wallet.failedError');
  return rawDesc.replace(/\s*\([A-Z0-9_]+\)\s*$/, '');
}

function WalletLogo({ wallet }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (wallet.iconUrl && !imgFailed) {
    return (
      <img
        src={wallet.iconUrl}
        alt={wallet.name}
        onError={() => setImgFailed(true)}
        className="w-7 h-7 rounded-lg object-contain bg-white border border-[#EAECF4] p-1 shrink-0"
      />
    );
  }

  return (
    <span className="w-7 h-7 rounded-lg bg-[#F2ECFE] text-[#5B1FF6] text-[10px] font-bold flex items-center justify-center shrink-0">
      {wallet.short || wallet.name.slice(0, 2).toUpperCase()}
    </span>
  );
}

export default function RazorpayWalletTab({ sessionId, orderId, amount }) {
  const navigate = useNavigate();
  const options = t('wallet.options');

  const walletList = useMemo(
    () => (Array.isArray(options) ? options : []),
    [options]
  );

  const firstActiveCode = useMemo(
    () => walletList.find((w) => w.isActive !== false)?.code || '',
    [walletList]
  );

  const [sessionInfo, setSessionInfo] = useState(null);
  const [selectedWallet, setSelectedWallet] = useState(firstActiveCode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const formattedAmount = Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  useEffect(() => {
    if (!selectedWallet && firstActiveCode) {
      setSelectedWallet(firstActiveCode);
    }
  }, [firstActiveCode, selectedWallet]);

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

  const handlePayWallet = async () => {
    if (!selectedWallet) {
      setError(t('wallet.selectError'));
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
        throw new Error(t('wallet.missingConfigError'));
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
        console.error('Razorpay Custom Checkout wallet payment.error:', err);
        setError(formatWalletError(err));
        setSubmitting(false);
      });

      rzp.createPayment({
        amount: amountPaise,
        currency: 'INR',
        order_id: razorpayOrderId,
        method: 'wallet',
        wallet: selectedWallet,
        notes: {
          orderId: String(targetOrderId || ''),
        },
        ...(latestSession?.customerEmail
          ? { email: latestSession.customerEmail }
          : {}),
        ...(cleanContact ? { contact: cleanContact } : {}),
      });
    } catch (err) {
      console.error('Wallet payment initiation failed:', err);
      setError(formatWalletError(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3.5 text-left">
      <div>
        <h3 className="text-sm font-bold text-[#0F172A]">{t('wallet.heading')}</h3>
        <p className="text-xs text-[#64748B] mt-0.5">{t('wallet.subheading')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {walletList.map((w) => {
          const disabled = w.isActive === false;
          const isSelected = selectedWallet === w.code && !disabled;
          return (
            <button
              key={w.code}
              type="button"
              disabled={disabled}
              title={w.name}
              onClick={() => {
                setSelectedWallet(w.code);
                setError('');
              }}
              className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition flex items-center gap-2.5 min-w-0 ${
                disabled
                  ? 'sm:col-span-2 opacity-60 cursor-not-allowed border-[#EAECF4] bg-[#F8F9FE] text-[#94A3B8]'
                  : isSelected
                    ? 'border-[#5B1FF6] bg-[#F2ECFE] text-[#5B1FF6] ring-1 ring-[#5B1FF6]/20 cursor-pointer'
                    : 'border-[#EAECF4] bg-white hover:border-[#D4D8E8] text-[#334155] cursor-pointer'
              }`}
            >
              <WalletLogo wallet={w} />
              <span className="flex-1 whitespace-normal leading-snug">
                {w.name}
              </span>
              {disabled && (
                <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-500 shrink-0">
                  {t('wallet.unavailableBadge')}
                </span>
              )}
            </button>
          );
        })}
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
        type="button"
        onClick={handlePayWallet}
        disabled={submitting || !selectedWallet}
        className="w-full py-3 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{t('wallet.processingButton')}</span>
          </>
        ) : (
          <>
            <Lock className="w-3.5 h-3.5" />
            <span>{t('wallet.payButton', { amount: formattedAmount })}</span>
          </>
        )}
      </button>
    </div>
  );
}