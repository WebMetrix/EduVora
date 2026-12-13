import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Loader2, ShieldCheck } from 'lucide-react';
import { loadCashfreeScript } from '../utils/loadCashfreeScript';
import { t } from '../utils/i18n';

const ELEMENT_STYLE = {
  base: {
    fontSize: '13px',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    color: '#0F172A',
    '::placeholder': {
      color: '#94A3B8',
    },
  },
  invalid: {
    color: '#DC2626',
  },
};

export default function CardCashfreeTab({
  paymentSessionId,
  orderId,
  amount,
  environment = 'sandbox',
}) {
  const navigate = useNavigate();

  const cashfreeRef = useRef(null);
  const cardNumberRef = useRef(null);
  const cardHolderRef = useRef(null);
  const cardExpiryRef = useRef(null);
  const cardCvvRef = useRef(null);

  const [ready, setReady] = useState(false);
  const [canPay, setCanPay] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  const formattedAmount = Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  useEffect(() => {
    let mounted = true;
    const created = [];

    async function initElements() {
      try {
        await loadCashfreeScript();
        if (!mounted || !window.Cashfree) return;

        const cashfree = window.Cashfree({
          mode: environment === 'production' ? 'production' : 'sandbox',
        });
        cashfreeRef.current = cashfree;

        const cardNumber = cashfree.create('cardNumber', {
          values: { placeholder: t('card.numberPlaceholder') },
          style: ELEMENT_STYLE,
        });
        const cardHolder = cashfree.create('cardHolder', {
          values: { placeholder: t('card.holderPlaceholder') },
          style: ELEMENT_STYLE,
        });
        const cardExpiry = cashfree.create('cardExpiry', {
          values: { placeholder: t('card.expiryPlaceholder') },
          style: ELEMENT_STYLE,
        });
        const cardCvv = cashfree.create('cardCvv', {
          values: { placeholder: t('card.cvvPlaceholder') },
          style: ELEMENT_STYLE,
        });

        created.push(cardNumber, cardHolder, cardExpiry, cardCvv);
        cardNumberRef.current = cardNumber;
        cardHolderRef.current = cardHolder;
        cardExpiryRef.current = cardExpiry;
        cardCvvRef.current = cardCvv;

        cardNumber.mount('#cf-card-number');
        cardHolder.mount('#cf-card-holder');
        cardExpiry.mount('#cf-card-expiry');
        cardCvv.mount('#cf-card-cvv');

        const checkComplete = () => {
          const isComplete =
            cardNumber.isComplete() &&
            cardHolder.isComplete() &&
            cardExpiry.isComplete() &&
            cardCvv.isComplete();
          setCanPay(Boolean(isComplete));
        };

        cardNumber.on('change', (data) => {
          if (data?.value?.cvvLength) {
            cardCvv.update({ cvvLength: data.value.cvvLength });
          }
          checkComplete();
        });
        cardHolder.on('change', checkComplete);
        cardExpiry.on('change', checkComplete);
        cardCvv.on('change', checkComplete);

        cardNumber.on('ready', () => {
          if (mounted) setReady(true);
        });
      } catch (err) {
        if (mounted) {
          setError(err?.message || t('card.errorLoadFields'));
        }
      }
    }

    initElements();

    return () => {
      mounted = false;
      created.forEach((el) => {
        try {
          el.unmount?.();
        } catch {
          // Ignore unmount errors
        }
      });
    };
  }, [environment]);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!cashfreeRef.current || !cardNumberRef.current || paying) return;

    setPaying(true);
    setError('');

    try {
      const result = await cashfreeRef.current.pay({
        paymentMethod: cardNumberRef.current,
        paymentSessionId,
        returnUrl: `${window.location.origin}/status/${orderId}`,
      });

      if (result?.error) {
        setError(result.error.message || t('card.errorPaymentFailed'));
        setPaying(false);
        return;
      }

      if (result?.paymentDetails) {
        navigate(`/status/${orderId}`);
      }
    } catch (err) {
      setError(err?.message || t('card.errorPaymentFailed'));
      setPaying(false);
    }
  };

  return (
    <form onSubmit={handlePay} className="space-y-3.5 text-left">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-[#0F172A]">
          {t('card.heading')}
        </h3>
        <span className="text-[11px] font-medium text-[#64748B]">
          {t('card.supportedNetworks')}
        </span>
      </div>

      {!ready && !error && (
        <div className="py-4 flex items-center justify-center gap-2 text-xs text-[#64748B]">
          <Loader2 className="w-4 h-4 animate-spin text-[#5B1FF6]" />
          <span>{t('card.loadingFields')}</span>
        </div>
      )}

      <div className={ready ? 'space-y-3' : 'opacity-0 h-0 overflow-hidden'}>
        <div>
          <label className="block text-[11px] font-semibold text-[#475569] mb-1">
            {t('card.numberLabel')}
          </label>
          <div
            id="cf-card-number"
            className="w-full h-10 px-3 flex items-center rounded-lg border border-[#E2E8F0] bg-white focus-within:border-[#5B1FF6] focus-within:ring-2 focus-within:ring-[#5B1FF6]/15 transition"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-[#475569] mb-1">
            {t('card.holderLabel')}
          </label>
          <div
            id="cf-card-holder"
            className="w-full h-10 px-3 flex items-center rounded-lg border border-[#E2E8F0] bg-white focus-within:border-[#5B1FF6] focus-within:ring-2 focus-within:ring-[#5B1FF6]/15 transition"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#475569] mb-1">
              {t('card.expiryLabel')}
            </label>
            <div
              id="cf-card-expiry"
              className="w-full h-10 px-3 flex items-center rounded-lg border border-[#E2E8F0] bg-white focus-within:border-[#5B1FF6] focus-within:ring-2 focus-within:ring-[#5B1FF6]/15 transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#475569] mb-1">
              {t('card.cvvLabel')}
            </label>
            <div
              id="cf-card-cvv"
              className="w-full h-10 px-3 flex items-center rounded-lg border border-[#E2E8F0] bg-white focus-within:border-[#5B1FF6] focus-within:ring-2 focus-within:ring-[#5B1FF6]/15 transition"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!ready || !canPay || paying}
        className="w-full py-2.5 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
      >
        {paying ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>{t('card.processingButton')}</span>
          </>
        ) : (
          <>
            <Lock className="w-3.5 h-3.5" />
            <span>{t('card.payButton', { amount: formattedAmount })}</span>
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#94A3B8]">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        <span>{t('card.securityNote')}</span>
      </div>
    </form>
  );
}