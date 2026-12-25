import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';
import { getPaymentStatus } from '../services/paymentApi';
import ComplianceFooter from '../components/ComplianceFooter';
import { t } from '../utils/i18n';

const MAIN_APP_URL = (import.meta.env.VITE_MAIN_APP_URL || '').replace(/\/+$/, '');
const POLL_INTERVAL_MS = 3000;
const MAX_POLL_ATTEMPTS = 8;

function resolveDestination(status, orderId, res) {
  if (res?.returnUrl) return res.returnUrl;
  const baseUrl = (res?.mainAppUrl || MAIN_APP_URL || '').replace(/\/+$/, '');
  const safeOrder = encodeURIComponent(String(orderId || ''));
  if (!baseUrl) return '/';
  if (status === 'TXN_SUCCESS') return `${baseUrl}/payment/success?orderId=${safeOrder}`;
  if (status === 'TXN_FAILURE') return `${baseUrl}/payment/failed?orderId=${safeOrder}`;
  return `${baseUrl}/orders?pendingOrder=${safeOrder}`;
}

export default function StatusPage() {
  const { orderId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pollFinished, setPollFinished] = useState(false);

  useEffect(() => {
    let active = true;
    let timerId = null;
    let redirectTimerId = null;
    let attempts = 0;

    const checkStatus = async () => {
      try {
        const res = await getPaymentStatus(orderId);
        if (!active) return;

        setData(res);
        setLoading(false);

        if (res?.status === 'TXN_SUCCESS' || res?.status === 'TXN_FAILURE') {
          setPollFinished(true);
          const targetUrl = resolveDestination(res.status, orderId, res);
          redirectTimerId = setTimeout(() => {
            if (active && targetUrl) {
              window.location.replace(targetUrl);
            }
          }, 1500);
          return;
        }

        if (res?.status === 'PENDING' && attempts < MAX_POLL_ATTEMPTS) {
          attempts += 1;
          timerId = setTimeout(checkStatus, POLL_INTERVAL_MS);
        } else {
          // Pending polling finished without confirmation -> redirect to Orders page
          setPollFinished(true);
          const ordersUrl = resolveDestination('PENDING', orderId, res);
          redirectTimerId = setTimeout(() => {
            if (active && ordersUrl) {
              window.location.replace(ordersUrl);
            }
          }, 1800);
        }
      } catch {
        if (!active) return;
        const fallbackRes = {
          status: 'TXN_FAILURE',
          message: t('status.verifyError'),
        };
        setData(fallbackRes);
        setLoading(false);
        setPollFinished(true);
        const failUrl = resolveDestination('TXN_FAILURE', orderId, fallbackRes);
        redirectTimerId = setTimeout(() => {
          if (active && failUrl) {
            window.location.replace(failUrl);
          }
        }, 2000);
      }
    };

    setLoading(true);
    setPollFinished(false);
    checkStatus();

    return () => {
      active = false;
      if (timerId) clearTimeout(timerId);
      if (redirectTimerId) clearTimeout(redirectTimerId);
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen lg:h-screen flex flex-col items-center justify-center gap-2.5">
        <Loader2 className="w-7 h-7 animate-spin text-[#5B1FF6]" />
        <p className="text-xs font-medium text-[#64748B]">
          {t('status.loading')}
        </p>
      </div>
    );
  }

  const isSuccess = data?.status === 'TXN_SUCCESS';
  const isPending = data?.status === 'PENDING';
  const returnHref = resolveDestination(data?.status, orderId, data);

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl pg-shell overflow-hidden">
        <div
          className={`h-1.5 w-full ${
            isSuccess
              ? 'bg-emerald-500'
              : isPending
                ? 'bg-amber-500'
                : 'bg-red-500'
          }`}
        />

        <div className="p-7 text-center">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
              isSuccess
                ? 'bg-emerald-50 text-emerald-600'
                : isPending
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-red-50 text-red-600'
            }`}
          >
            {isSuccess && <CheckCircle2 className="w-8 h-8" />}
            {isPending && <Clock className="w-8 h-8" />}
            {!isSuccess && !isPending && <XCircle className="w-8 h-8" />}
          </div>

          <h1 className="text-lg font-bold text-[#0F172A]">
            {isSuccess
              ? t('status.successTitle')
              : isPending
                ? t('status.pendingTitle')
                : t('status.failedTitle')}
          </h1>

          {data?.message && (
            <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
              {data.message}
            </p>
          )}

          <div className="mt-5 rounded-xl bg-[#F8F9FE] border border-[#EAECF4] p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">{t('status.orderIdLabel')}</span>
              <span className="font-mono font-semibold text-[#0F172A]">
                {orderId}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">{t('status.statusLabel')}</span>
              <span
                className={`px-2 py-0.5 rounded font-bold text-[10px] tracking-wider ${
                  isSuccess
                    ? 'bg-emerald-100 text-emerald-700'
                    : isPending
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-red-100 text-red-700'
                }`}
              >
                {isSuccess
                  ? t('status.successBadge')
                  : isPending
                    ? t('status.pendingBadge')
                    : t('status.failedBadge')}
              </span>
            </div>
          </div>

          <a
            href={returnHref}
            className="mt-5 inline-block w-full py-3 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] text-white font-semibold text-sm rounded-xl transition"
          >
            {isPending ? t('status.viewOrdersButton') : t('status.returnButton')}
          </a>

          {pollFinished && (
            <p className="text-[11px] text-[#64748B] mt-2.5">
              {isSuccess
                ? t('status.redirectingSuccess')
                : isPending
                  ? t('status.redirectingOrders')
                  : t('status.redirectingFailed')}
            </p>
          )}

          {!isSuccess && (
            <p className="text-[11px] text-[#94A3B8] mt-2 leading-relaxed">
              {t('status.retryNote')}
            </p>
          )}
        </div>
      </div>

      <ComplianceFooter />
    </div>
  );
}