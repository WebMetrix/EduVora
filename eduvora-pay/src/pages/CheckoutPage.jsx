// import { useEffect, useState } from 'react';
// import { useParams } from 'react-router-dom';
// import {
//   QrCode,
//   AtSign,
//   Building2,
//   CreditCard,
//   Loader2,
//   AlertCircle,
//   Clock,
//   ChevronRight,
// } from 'lucide-react';
// import { getPaymentSession } from '../services/paymentApi';
// import MerchantRail from '../components/MerchantRail';
// import ComplianceFooter from '../components/ComplianceFooter';
// import UpiQrTab from '../components/UpiQrTab';
// import UpiCollectTab from '../components/UpiCollectTab';
// import NetBankingTab from '../components/NetBankingTab';
// import CardCashfreeTab from '../components/RazorpayCardTab';
// import MobileCheckoutView from '../components/MobileCheckoutView';
// import { t } from '../utils/i18n';

// const SESSION_DURATION_SEC = 900;

// const METHODS = [
//   {
//     id: 'upi_qr',
//     titleKey: 'checkout.tabs.upiQr.title',
//     subtitleKey: 'checkout.tabs.upiQr.subtitle',
//     badgeKey: 'checkout.tabs.upiQr.badge',
//     icon: QrCode,
//   },
//   {
//     id: 'upi_id',
//     titleKey: 'checkout.tabs.upiId.title',
//     subtitleKey: 'checkout.tabs.upiId.subtitle',
//     icon: AtSign,
//   },
//   {
//     id: 'netbanking',
//     titleKey: 'checkout.tabs.netbanking.title',
//     subtitleKey: 'checkout.tabs.netbanking.subtitle',
//     icon: Building2,
//   },
//   {
//     id: 'card',
//     titleKey: 'checkout.tabs.card.title',
//     subtitleKey: 'checkout.tabs.card.subtitle',
//     icon: CreditCard,
//   },
// ];

// export default function CheckoutPage() {
//   const { sessionId } = useParams();
//   const [session, setSession] = useState(null);
//   const [activeTab, setActiveTab] = useState('upi_qr');
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [sessionSeconds, setSessionSeconds] = useState(SESSION_DURATION_SEC);
//   const [isDesktop, setIsDesktop] = useState(() =>
//     typeof window !== 'undefined'
//       ? window.matchMedia('(min-width: 1024px)').matches
//       : true
//   );
//   const mainUrl = import.meta.env.VITE_MAIN_APP_URL || 'https://eduvora.com';

//   useEffect(() => {
//     const mq = window.matchMedia('(min-width: 1024px)');
//     const handleChange = (e) => setIsDesktop(e.matches);
//     mq.addEventListener('change', handleChange);
//     return () => mq.removeEventListener('change', handleChange);
//   }, []);

//   useEffect(() => {
//     let active = true;
//     const fetchSession = async () => {
//       try {
//         const data = await getPaymentSession(sessionId);
//         if (active) setSession(data);
//       } catch (err) {
//         if (active) {
//           setError(
//             err.response?.data?.message || t('checkout.sessionExpiredFallback')
//           );
//         }
//       } finally {
//         if (active) setLoading(false);
//       }
//     };
//     fetchSession();
//     return () => {
//       active = false;
//     };
//   }, [sessionId]);

//   useEffect(() => {
//     if (!session || sessionSeconds <= 0) return;
//     const timer = setInterval(() => {
//       setSessionSeconds((prev) => (prev > 0 ? prev - 1 : 0));
//     }, 1000);
//     return () => clearInterval(timer);
//   }, [session, sessionSeconds]);

//   const mins = String(Math.floor(sessionSeconds / 60)).padStart(2, '0');
//   const secs = String(sessionSeconds % 60).padStart(2, '0');
//   const sessionTimeStr = `${mins}:${secs}`;

//   if (loading) {
//     return (
//       <div className="min-h-screen lg:h-screen flex flex-col items-center justify-center gap-2.5">
//         <Loader2 className="w-7 h-7 animate-spin text-[#5B1FF6]" />
//         <p className="text-xs font-medium text-[#64748B]">
//           {t('checkout.loading')}
//         </p>
//       </div>
//     );
//   }

//   if (error || !session) {
//     return (
//       <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col items-center justify-center p-4">
//         <div className="max-w-sm w-full bg-white rounded-2xl pg-shell p-7 text-center">
//           <div className="w-11 h-11 rounded-xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-3">
//             <AlertCircle className="w-6 h-6" />
//           </div>
//           <h2 className="text-base font-bold text-[#0F172A]">
//             {t('checkout.sessionUnavailableTitle')}
//           </h2>
//           <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
//             {error || t('checkout.sessionUnavailableDefault')}
//           </p>
//           <a
//             href={mainUrl}
//             className="mt-5 inline-block w-full py-2.5 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] text-white font-semibold text-sm rounded-xl transition"
//           >
//             {t('checkout.returnToPortal')}
//           </a>
//         </div>
//         <ComplianceFooter />
//       </div>
//     );
//   }

//   if (!isDesktop) {
//     return (
//       <MobileCheckoutView
//         session={session}
//         sessionId={sessionId}
//         methods={METHODS}
//         activeTab={activeTab}
//         setActiveTab={setActiveTab}
//         sessionTimeStr={sessionTimeStr}
//       />
//     );
//   }

//   return (
//     <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col items-center justify-center px-4 py-3">
//       {/* Unified Payment Gateway Shell */}
//       <div className="w-full max-w-[930px] bg-white rounded-2xl pg-shell overflow-hidden flex flex-col lg:flex-row">
//         {/* Left: Branded Merchant Rail */}
//         <MerchantRail session={session} />

//         {/* Right: Payment Terminal */}
//         <section className="flex-1 flex flex-col min-w-0 bg-white">
//           {/* Terminal Top Bar */}
//           <div className="px-5 py-3 border-b border-[#EAECF4] flex items-center justify-between gap-3 bg-white">
//             <h1 className="text-sm font-bold text-[#0F172A]">
//               {t('checkout.paymentOptionsTitle')}
//             </h1>
//             <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8F9FE] border border-[#EAECF4] text-[11px] font-medium text-[#475569] tabular-nums">
//               <Clock className="w-3.5 h-3.5 text-[#5B1FF6]" />
//               <span>
//                 {t('checkout.sessionTimerLabel', { time: sessionTimeStr })}
//               </span>
//             </div>
//           </div>

//           {/* Internal 2-Column Split: Method Rail + Active Workspace */}
//           <div className="flex-1 flex flex-col md:flex-row h-[430px]">
//             {/* Payment Method Vertical Rail */}
//             <nav className="md:w-[248px] shrink-0 border-b md:border-b-0 md:border-r border-[#EAECF4] bg-[#FAFBFD] p-2.5 flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible">
//               {METHODS.map(
//                 ({ id, titleKey, subtitleKey, badgeKey, icon: Icon }) => {
//                   const isActive = activeTab === id;
//                   return (
//                     <button
//                       key={id}
//                       type="button"
//                       onClick={() => setActiveTab(id)}
//                       className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition whitespace-nowrap md:whitespace-normal cursor-pointer shrink-0 md:shrink ${
//                         isActive
//                           ? 'bg-[#5B1FF6] text-white shadow-sm shadow-[#5B1FF6]/25'
//                           : 'text-[#334155] hover:bg-[#F2ECFE]/70 hover:text-[#5B1FF6]'
//                       }`}
//                     >
//                       <div
//                         className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition ${
//                           isActive
//                             ? 'bg-white/15 text-white'
//                             : 'bg-white border border-[#EAECF4] text-[#5B1FF6]'
//                         }`}
//                       >
//                         <Icon className="w-4 h-4" />
//                       </div>
//                       <div className="min-w-0 flex-1">
//                         <div className="flex items-center gap-1.5">
//                           <span
//                             className={`text-xs font-bold leading-tight ${
//                               isActive ? 'text-white' : 'text-[#0F172A]'
//                             }`}
//                           >
//                             {t(titleKey)}
//                           </span>
//                           {badgeKey && (
//                             <span
//                               className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${
//                                 isActive
//                                   ? 'bg-white/20 text-white'
//                                   : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
//                               }`}
//                             >
//                               {t(badgeKey)}
//                             </span>
//                           )}
//                         </div>
//                         <p
//                           className={`hidden md:block text-[11px] mt-0.5 leading-snug ${
//                             isActive ? 'text-white/75' : 'text-[#64748B]'
//                           }`}
//                         >
//                           {t(subtitleKey)}
//                         </p>
//                       </div>
//                       <ChevronRight
//                         className={`hidden md:block w-3.5 h-3.5 shrink-0 transition ${
//                           isActive
//                             ? 'text-white opacity-100'
//                             : 'text-[#94A3B8] opacity-0 group-hover:opacity-100'
//                         }`}
//                       />
//                     </button>
//                   );
//                 }
//               )}
//             </nav>

//             {/* Active Payment Instrument Workspace */}
//             <div className="flex-1 p-5 flex flex-col justify-center">
//               {activeTab === 'upi_qr' && (
//                 <UpiQrTab
//                   sessionId={sessionId}
//                   orderId={session.orderId}
//                   amount={session.amount}
//                 />
//               )}
//               {activeTab === 'upi_id' && (
//                 <UpiCollectTab
//                   sessionId={sessionId}
//                   orderId={session.orderId}
//                   amount={session.amount}
//                 />
//               )}
//               {activeTab === 'netbanking' && (
//                 <NetBankingTab sessionId={sessionId} amount={session.amount} />
//               )}
//               {activeTab === 'card' && (
//                 <CardCashfreeTab
//                   paymentSessionId={session.paymentSessionId}
//                   orderId={session.orderId}
//                   amount={session.amount}
//                   environment={session.environment}
//                 />
//               )}
//             </div>
//           </div>
//         </section>
//       </div>

//       <ComplianceFooter />
//     </div>
//   );
// }

import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  QrCode,
  AtSign,
  Building2,
  CreditCard,
  Wallet,
  Percent,
  Loader2,
  AlertCircle,
  Clock,
  ChevronRight,
} from 'lucide-react';
import paymentMethodsConfig from '../app_data/paymentMethods.json';
import { getPaymentSession } from '../services/paymentApi';
import MerchantRail from '../components/MerchantRail';
import ComplianceFooter from '../components/ComplianceFooter';
import UpiQrTab from '../components/UpiQrTab';
import UpiCollectTab from '../components/UpiCollectTab';
import NetBankingTab from '../components/NetBankingTab';
import RazorpayCardTab from '../components/RazorpayCardTab';
import RazorpayWalletTab from '../components/RazorpayWalletTab';
import RazorpayEmiTab from '../components/RazorpayEmiTab';
import MobileCheckoutView from '../components/MobileCheckoutView';
import { t } from '../utils/i18n';

const ICON_MAP = {
  QrCode,
  AtSign,
  Building2,
  CreditCard,
  Wallet,
  Percent,
};

function resolveSessionDurationSec() {
  const parsed = Number(import.meta.env.VITE_SESSION_DURATION_SEC);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.floor(parsed);
  }
  return 900;
}

const SESSION_DURATION_SEC = resolveSessionDurationSec();

export default function CheckoutPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);

  const methods = useMemo(
    () =>
      (Array.isArray(paymentMethodsConfig) ? paymentMethodsConfig : [])
        .filter((item) => Number(item?.isActive) === 1)
        .map((item) => ({
          ...item,
          icon: ICON_MAP[item.icon] || CreditCard,
        })),
    []
  );

  const [activeTab, setActiveTab] = useState(() => methods[0]?.id || 'upi_qr');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sessionSeconds, setSessionSeconds] = useState(SESSION_DURATION_SEC);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  );
  const mainUrl = import.meta.env.VITE_MAIN_APP_URL;

  useEffect(() => {
    if (methods.length && !methods.some((m) => m.id === activeTab)) {
      setActiveTab(methods[0].id);
    }
  }, [methods, activeTab]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchSession = async () => {
      try {
        const data = await getPaymentSession(sessionId);
        if (active) {
          if (data?.status === 'TXN_SUCCESS' && data?.returnUrl) {
            window.location.replace(data.returnUrl);
            return;
          }
          if (data?.status === 'TXN_FAILURE' || data?.isExpired) {
            if (data?.orderId) {
              navigate(`/status/${encodeURIComponent(data.orderId)}`, { replace: true });
              return;
            }
            setError(t('checkout.sessionExpiredFallback'));
            return;
          }
          setSession(data);
          const backendRemaining = Number(
            data?.expiresInSeconds ?? data?.remainingSeconds
          );
          if (Number.isFinite(backendRemaining) && backendRemaining > 0) {
            setSessionSeconds(Math.floor(backendRemaining));
          }
        }
      } catch (err) {
        if (active) {
          if (err.response?.data?.mainAppUrl) {
            setSession({ mainAppUrl: err.response.data.mainAppUrl });
          }
          setError(
            err.response?.data?.message || t('checkout.sessionExpiredFallback')
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchSession();
    return () => {
      active = false;
    };
  }, [sessionId, navigate]);

  useEffect(() => {
    if (!session?.orderId) return undefined;
    if (sessionSeconds <= 0) {
      navigate(`/status/${encodeURIComponent(session.orderId)}`, { replace: true });
      return undefined;
    }
    const timer = setInterval(() => {
      setSessionSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [session, sessionSeconds, navigate]);

  const mins = String(Math.floor(sessionSeconds / 60)).padStart(2, '0');
  const secs = String(sessionSeconds % 60).padStart(2, '0');
  const sessionTimeStr = `${mins}:${secs}`;

  if (loading) {
    return (
      <div className="min-h-screen lg:h-screen flex flex-col items-center justify-center gap-2.5">
        <Loader2 className="w-7 h-7 animate-spin text-[#5B1FF6]" />
        <p className="text-xs font-medium text-[#64748B]">
          {t('checkout.loading')}
        </p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col items-center justify-center p-4">
        <div className="max-w-sm w-full bg-white rounded-2xl pg-shell p-7 text-center">
          <div className="w-11 h-11 rounded-xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-3">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-[#0F172A]">
            {t('checkout.sessionUnavailableTitle')}
          </h2>
          <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
            {error || t('checkout.sessionUnavailableDefault')}
          </p>
          <a
            href={`${(session?.mainAppUrl || mainUrl || '').replace(/\/+$/, '')}/orders`}
            className="mt-5 inline-block w-full py-2.5 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] text-white font-semibold text-sm rounded-xl transition"
          >
            {t('checkout.returnToPortal')}
          </a>
        </div>
        <ComplianceFooter />
      </div>
    );
  }

  if (!isDesktop) {
    return (
      <MobileCheckoutView
        session={session}
        sessionId={sessionId}
        methods={methods}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sessionTimeStr={sessionTimeStr}
      />
    );
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col items-center justify-center px-4 py-3">
      {/* Unified Payment Gateway Shell */}
      <div className="w-full max-w-[930px] bg-white rounded-2xl pg-shell overflow-hidden flex flex-col lg:flex-row">
        {/* Left: Branded Merchant Rail */}
        <MerchantRail session={session} />

        {/* Right: Payment Terminal */}
        <section className="flex-1 flex flex-col min-w-0 bg-white">
          {/* Terminal Top Bar */}
          <div className="px-5 py-3 border-b border-[#EAECF4] flex items-center justify-between gap-3 bg-white">
            <h1 className="text-sm font-bold text-[#0F172A]">
              {t('checkout.paymentOptionsTitle')}
            </h1>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8F9FE] border border-[#EAECF4] text-[11px] font-medium text-[#475569] tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#5B1FF6]" />
              <span>
                {t('checkout.sessionTimerLabel', { time: sessionTimeStr })}
              </span>
            </div>
          </div>

          {/* Internal 2-Column Split: Method Rail + Active Workspace */}
          <div className="flex-1 flex flex-col md:flex-row h-[430px]">
            {/* Payment Method Vertical Rail */}
            <nav className="md:w-[248px] shrink-0 border-b md:border-b-0 md:border-r border-[#EAECF4] bg-[#FAFBFD] p-2.5 flex md:flex-col gap-1.5 overflow-x-auto md:overflow-y-auto">
              {methods.map(
                ({ id, titleKey, subtitleKey, badgeKey, icon: Icon }) => {
                  const isActive = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition whitespace-nowrap md:whitespace-normal cursor-pointer shrink-0 md:shrink ${
                        isActive
                          ? 'bg-[#5B1FF6] text-white shadow-sm shadow-[#5B1FF6]/25'
                          : 'text-[#334155] hover:bg-[#F2ECFE]/70 hover:text-[#5B1FF6]'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition ${
                          isActive
                            ? 'bg-white/15 text-white'
                            : 'bg-white border border-[#EAECF4] text-[#5B1FF6]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-xs font-bold leading-tight ${
                              isActive ? 'text-white' : 'text-[#0F172A]'
                            }`}
                          >
                            {t(titleKey)}
                          </span>
                          {badgeKey && (
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${
                                isActive
                                  ? 'bg-white/20 text-white'
                                  : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                              }`}
                            >
                              {t(badgeKey)}
                            </span>
                          )}
                        </div>
                        <p
                          className={`hidden md:block text-[11px] mt-0.5 leading-snug ${
                            isActive ? 'text-white/75' : 'text-[#64748B]'
                          }`}
                        >
                          {t(subtitleKey)}
                        </p>
                      </div>
                      <ChevronRight
                        className={`hidden md:block w-3.5 h-3.5 shrink-0 transition ${
                          isActive
                            ? 'text-white opacity-100'
                            : 'text-[#94A3B8] opacity-0 group-hover:opacity-100'
                        }`}
                      />
                    </button>
                  );
                }
              )}
            </nav>

            {/* Active Payment Instrument Workspace */}
            <div className="flex-1 p-5 flex flex-col justify-center overflow-y-auto">
              {activeTab === 'upi_qr' && (
                <UpiQrTab
                  sessionId={sessionId}
                  orderId={session.orderId}
                  amount={session.amount}
                />
              )}
              {activeTab === 'upi_id' && (
                <UpiCollectTab
                  sessionId={sessionId}
                  orderId={session.orderId}
                  amount={session.amount}
                />
              )}
              {activeTab === 'netbanking' && (
                <NetBankingTab
                  sessionId={sessionId}
                  orderId={session.orderId}
                  amount={session.amount}
                />
              )}
              {activeTab === 'card' && (
                <RazorpayCardTab
                  sessionId={sessionId}
                  orderId={session.orderId}
                  amount={session.amount}
                />
              )}
              {activeTab === 'wallet' && (
                <RazorpayWalletTab
                  sessionId={sessionId}
                  orderId={session.orderId}
                  amount={session.amount}
                />
              )}
              {activeTab === 'emi' && (
                <RazorpayEmiTab
                  sessionId={sessionId}
                  orderId={session.orderId}
                  amount={session.amount}
                />
              )}
            </div>
          </div>
        </section>
      </div>

      <ComplianceFooter />
    </div>
  );
}