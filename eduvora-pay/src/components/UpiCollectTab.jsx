import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2, Lock } from 'lucide-react';
import {
  validateUpiVpa,
  initiateUpiCollect,
  getPaymentStatus,
} from '../services/paymentApi';
import PollingOverlay from './PollingOverlay';
import InlineBrandLogos from './InlineBrandLogos';
import { t } from '../utils/i18n';

export default function UpiCollectTab({ sessionId, orderId, amount }) {
  const navigate = useNavigate();
  const [vpa, setVpa] = useState('');
  const [verifiedName, setVerifiedName] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [polling, setPolling] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [error, setError] = useState('');
  const pollRef = useRef(null);

  const formattedAmount = Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const quickHandles = t('upiCollect.quickHandles');
  const supportedApps = t('upiQr.supportedApps');

  useEffect(() => {
    if (!polling || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [polling, secondsLeft]);

  useEffect(() => {
    if (!polling) return;
    pollRef.current = setInterval(async () => {
      try {
        const res = await getPaymentStatus(orderId, 'checkout');
        if (res.status === 'TXN_SUCCESS' || res.status === 'TXN_FAILURE') {
          clearInterval(pollRef.current);
          navigate(`/status/${orderId}`);
        }
      } catch {
        // Retry on next tick
      }
    }, 3000);

    return () => clearInterval(pollRef.current);
  }, [polling, orderId, navigate]);

  const handleAppendHandle = (handle) => {
    const base = vpa.trim().split('@')[0];
    setVpa(`${base}${handle}`);
    setVerifiedName('');
    setError('');
  };

  const handleVerifyVpa = async () => {
    const trimmed = vpa.trim();
    if (!trimmed.includes('@')) {
      setError(t('upiCollect.invalidFormatError'));
      return;
    }

    setVerifying(true);
    setError('');
    setVerifiedName('');

    try {
      const res = await validateUpiVpa(sessionId, trimmed);
      if (res.valid) {
        setVerifiedName(res.accountName || t('upiCollect.verifiedFallbackName'));
      } else {
        setError(t('upiCollect.unverifiedError'));
      }
    } catch (err) {
      setError(err.response?.data?.message || t('upiCollect.validateFailedError'));
    } finally {
      setVerifying(false);
    }
  };

  const handlePayCollect = async (e) => {
    e.preventDefault();
    const trimmed = vpa.trim();
    if (!trimmed.includes('@')) {
      setError(t('upiCollect.invalidSimpleError'));
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await initiateUpiCollect(sessionId, trimmed);
      setSecondsLeft(300);
      setPolling(true);
    } catch (err) {
      setError(err.response?.data?.message || t('upiCollect.collectFailedError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handlePayCollect} className="space-y-4">
        <div>
          <h3 className="text-sm font-bold text-[#0F172A]">
            {t('upiCollect.heading')}
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            {t('upiCollect.subheading')}
          </p>
        </div>

        <div>
          <label
            htmlFor="upi-vpa"
            className="block text-xs font-semibold text-[#334155] mb-1.5"
          >
            {t('upiCollect.label')}
          </label>
          <div className="flex rounded-xl border border-[#DCE0EE] bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#5B1FF6]/20 focus-within:border-[#5B1FF6]">
            <input
              id="upi-vpa"
              type="text"
              value={vpa}
              onChange={(e) => {
                setVpa(e.target.value);
                setVerifiedName('');
                setError('');
              }}
              placeholder={t('upiCollect.placeholder')}
              className="flex-1 px-3 py-2.5 text-sm text-[#0F172A] focus:outline-none"
              required
            />
            <button
              type="button"
              onClick={handleVerifyVpa}
              disabled={verifying || !vpa.trim()}
              className="px-3.5 text-xs font-semibold text-[#5B1FF6] bg-[#F2ECFE] hover:bg-[#E5DBFD] border-l border-[#EAECF4] disabled:opacity-50 transition cursor-pointer"
            >
              {verifying ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                t('upiCollect.verifyButton')
              )}
            </button>
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {Array.isArray(quickHandles) &&
              quickHandles.map((handle) => (
                <button
                  key={handle}
                  type="button"
                  onClick={() => handleAppendHandle(handle)}
                  className="px-2 py-0.5 rounded-md bg-[#F8F9FE] hover:bg-[#F2ECFE] border border-[#EAECF4] hover:border-[#D9CCFC] text-[11px] font-medium text-[#475569] hover:text-[#5B1FF6] transition cursor-pointer"
                >
                  {handle}
                </button>
              ))}
          </div>

          {verifiedName && (
            <div className="mt-2.5 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>{verifiedName}</span>
            </div>
          )}
        </div>

        {error && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || !vpa.trim()}
          className="w-full py-3 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {t('upiCollect.sendingButton')}
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              {t('upiCollect.payButton', { amount: formattedAmount })}
            </>
          )}
        </button>

        <div className="pt-1 flex justify-center">
          <InlineBrandLogos
            items={Array.isArray(supportedApps) ? supportedApps.slice(0, 4) : []}
            showMore={true}
            compact={true}
          />
        </div>
      </form>

      {polling && (
        <PollingOverlay
          title={t('upiCollect.pollingTitle')}
          subtitle={t('upiCollect.pollingSubtitle', {
            amount: formattedAmount,
            vpa: vpa.trim(),
          })}
          secondsLeft={secondsLeft}
          onCancel={() => {
            clearInterval(pollRef.current);
            setPolling(false);
          }}
        />
      )}
    </>
  );
}
