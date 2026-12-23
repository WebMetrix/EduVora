// // import { useEffect, useRef, useState } from 'react';
// // import {
// //   ArrowLeft,
// //   BadgeCheck,
// //   BookOpen,
// //   ChevronRight,
// //   Clock,
// //   Copy,
// //   Check,
// //   Lock,
// //   ShieldCheck,
// // } from 'lucide-react';
// // import UpiQrTab from './UpiQrTab';
// // import UpiCollectTab from './UpiCollectTab';
// // import NetBankingTab from './NetBankingTab';
// // import CardCashfreeTab from './RazorpayCardTab';
// // import { t } from '../utils/i18n';

// // function getInitials(name, email) {
// //   if (name) {
// //     const parts = name.trim().split(/\s+/);
// //     return (
// //       ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() ||
// //       t('brand.defaultInitials')
// //     );
// //   }
// //   if (email) return email.slice(0, 2).toUpperCase();
// //   return t('brand.defaultInitials');
// // }

// // export default function MobileCheckoutView({
// //   session,
// //   sessionId,
// //   methods,
// //   activeTab,
// //   setActiveTab,
// //   sessionTimeStr,
// // }) {
// //   const [copied, setCopied] = useState(false);
// //   const contentRef = useRef(null);
// //   const [panelHeight, setPanelHeight] = useState('auto');
// //   const [isAnimating, setIsAnimating] = useState(false);
// //   const mainUrl = import.meta.env.VITE_MAIN_APP_URL;
// //   const year = new Date().getFullYear();

// //   const formattedAmount = Number(session.amount || 0).toLocaleString('en-IN', {
// //     minimumFractionDigits: 2,
// //     maximumFractionDigits: 2,
// //   });
// //   const initials = getInitials(session.customerName, session.customerEmail);

// //   useEffect(() => {
// //     const el = contentRef.current;
// //     if (!el) return;

// //     const updateHeight = () => {
// //       setPanelHeight(el.scrollHeight);
// //     };

// //     const observer = new ResizeObserver(updateHeight);
// //     observer.observe(el);
// //     updateHeight();

// //     return () => observer.disconnect();
// //   }, [activeTab]);

// //   // Safety fallback so overflow-visible always restores even if heights match
// //   useEffect(() => {
// //     if (!isAnimating) return;
// //     const timer = setTimeout(() => setIsAnimating(false), 260);
// //     return () => clearTimeout(timer);
// //   }, [isAnimating]);

// //   const handleCopy = async () => {
// //     try {
// //       await navigator.clipboard.writeText(session.orderId);
// //       setCopied(true);
// //       setTimeout(() => setCopied(false), 1600);
// //     } catch {
// //       // Clipboard unavailable
// //     }
// //   };

// //   const handleTabChange = (id) => {
// //     if (id === activeTab) return;
// //     setIsAnimating(true);
// //     setActiveTab(id);
// //   };

// //   return (
// //     <div
// //       style={{ overflowAnchor: 'none' }}
// //       className="lg:hidden min-h-screen w-full px-3.5 py-4 flex flex-col gap-3.5 max-w-[460px] mx-auto"
// //     >
// //       {/* 1. Top Purple Merchant Card */}
// //       <section className="rounded-2xl bg-gradient-to-br from-[#5B1FF6] via-[#4D16E2] to-[#360CB8] text-white p-4 shadow-lg shadow-[#5B1FF6]/15 relative overflow-hidden">
// //         <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-white/10 blur-2xl" />

// //         <div className="relative z-10 space-y-4">
// //           {/* Top Bar: Back + Brand */}
// //           <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/15">
// //             <a
// //               href={mainUrl}
// //               className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90 hover:text-white"
// //             >
// //               <ArrowLeft className="w-3.5 h-3.5" />
// //               <span>{t('checkout.backToMerchant')}</span>
// //             </a>
// //             <div className="inline-flex items-center gap-1.5 text-sm font-bold tracking-tight">
// //               <BookOpen className="w-4 h-4 text-white/90" />
// //               <span>{t('brand.name')}</span>
// //             </div>
// //           </div>

// //           {/* Merchant Identity */}
// //           <div className="flex items-center gap-3">
// //             <div className="w-11 h-11 rounded-xl bg-white p-1.5 shadow-sm shrink-0 flex items-center justify-center">
// //               <img
// //                 src="/logo.png"
// //                 alt={t('brand.logoAlt')}
// //                 className="w-full h-full object-contain"
// //               />
// //             </div>
// //             <div>
// //               <div className="text-base font-bold leading-tight">
// //                 {t('brand.name')}
// //               </div>
// //               <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-300/30 text-[10px] font-semibold text-emerald-200">
// //                 <BadgeCheck className="w-3 h-3 text-emerald-300" />
// //                 <span>{t('brand.verifiedMerchant')}</span>
// //               </div>
// //             </div>
// //           </div>

// //           {/* Payable Amount */}
// //           <div>
// //             <p className="text-[10px] font-semibold uppercase tracking-widest text-white/70">
// //               {t('merchantRail.payableAmountLabel')}
// //             </p>
// //             <div className="mt-0.5 text-3xl font-extrabold tracking-tight tabular-nums">
// //               ₹{formattedAmount}
// //             </div>
// //           </div>

// //           {/* Order Breakdown Box */}
// //           <div className="rounded-xl bg-white/10 border border-white/15 divide-y divide-white/10 px-3.5 text-xs">
// //             <div className="py-2.5 flex items-center justify-between gap-3">
// //               <span className="text-white/75">{t('merchantRail.packageLabel')}</span>
// //               <span className="font-semibold text-right truncate">
// //                 {session.packageName}
// //               </span>
// //             </div>

// //             <div className="py-2.5 flex items-center justify-between gap-2">
// //               <span className="text-white/75">{t('merchantRail.orderIdLabel')}</span>
// //               <button
// //                 type="button"
// //                 onClick={handleCopy}
// //                 aria-label={t('merchantRail.copyOrderIdAria')}
// //                 className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium cursor-pointer"
// //               >
// //                 <span>{session.orderId}</span>
// //                 {copied ? (
// //                   <Check className="w-3.5 h-3.5 text-emerald-300" />
// //                 ) : (
// //                   <Copy className="w-3.5 h-3.5 text-white/75" />
// //                 )}
// //               </button>
// //             </div>

// //             <div className="py-2.5 flex items-center justify-between gap-2">
// //               <span className="text-white/75">{t('merchantRail.feeLabel')}</span>
// //               <span className="font-semibold text-emerald-300">
// //                 {t('merchantRail.feeFree')}
// //               </span>
// //             </div>
// //           </div>

// //           {/* Student Info + Secured Note */}
// //           <div className="space-y-2.5 pt-0.5">
// //             {(session.customerName || session.customerEmail) && (
// //               <div className="flex items-center gap-2.5">
// //                 <div className="w-8 h-8 rounded-full bg-white/20 border border-white/25 text-white font-semibold text-xs flex items-center justify-center shrink-0">
// //                   {initials}
// //                 </div>
// //                 <div className="min-w-0">
// //                   <div className="text-xs font-semibold truncate">
// //                     {session.customerName || t('brand.defaultCustomerName')}
// //                   </div>
// //                   <div className="text-[11px] text-white/75 truncate">
// //                     {session.customerEmail}
// //                   </div>
// //                 </div>
// //               </div>
// //             )}

// //             <div className="flex items-center gap-1.5 text-[11px] text-white/75">
// //               <ShieldCheck className="w-3.5 h-3.5 text-white/85 shrink-0" />
// //               <span>{t('footer.securedBy')}</span>
// //             </div>
// //           </div>
// //         </div>
// //       </section>

// //       {/* 2. White Payment Options + Active Workspace Card */}
// //       <section className="bg-white rounded-2xl border border-[#EAECF4] shadow-sm p-4 space-y-3.5">
// //         {/* Header + Timer */}
// //         <div className="flex items-center justify-between gap-2">
// //           <h1 className="text-sm font-bold text-[#0F172A]">
// //             {t('checkout.paymentOptionsTitle')}
// //           </h1>
// //           <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F2FF] border border-[#E5DBFD] text-[11px] font-semibold text-[#334155] tabular-nums">
// //             <Clock className="w-3.5 h-3.5 text-[#5B1FF6]" />
// //             <span>
// //               {t('checkout.sessionTimerLabel', { time: sessionTimeStr })}
// //             </span>
// //           </div>
// //         </div>

// //         {/* Stacked Full-Width Payment Method Rows */}
// //         <nav className="flex flex-col gap-2">
// //           {methods.map(({ id, titleKey, subtitleKey, badgeKey, icon: Icon }) => {
// //             const isActive = activeTab === id;
// //             return (
// //               <button
// //                 key={id}
// //                 type="button"
// //                 onClick={() => handleTabChange(id)}
// //                 className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
// //                   isActive
// //                     ? 'bg-[#5B1FF6] text-white shadow-sm shadow-[#5B1FF6]/25'
// //                     : 'bg-white border border-[#EAECF4] text-[#0F172A] hover:border-[#D4D8E8]'
// //                 }`}
// //               >
// //                 <div
// //                   className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
// //                     isActive
// //                       ? 'bg-white/15 text-white'
// //                       : 'bg-[#F8F5FF] text-[#5B1FF6]'
// //                   }`}
// //                 >
// //                   <Icon className="w-4.5 h-4.5" />
// //                 </div>

// //                 <div className="min-w-0 flex-1">
// //                   <div className="flex items-center gap-1.5">
// //                     <span
// //                       className={`text-xs font-bold leading-tight ${
// //                         isActive ? 'text-white' : 'text-[#0F172A]'
// //                       }`}
// //                     >
// //                       {t(titleKey)}
// //                     </span>
// //                     {badgeKey && (
// //                       <span
// //                         className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${
// //                           isActive
// //                             ? 'bg-white/20 text-white'
// //                             : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
// //                         }`}
// //                       >
// //                         {t(badgeKey)}
// //                       </span>
// //                     )}
// //                   </div>
// //                   <p
// //                     className={`text-[11px] mt-0.5 leading-snug ${
// //                       isActive ? 'text-white/80' : 'text-[#64748B]'
// //                     }`}
// //                   >
// //                     {t(subtitleKey)}
// //                   </p>
// //                 </div>

// //                 <ChevronRight
// //                   className={`w-4 h-4 shrink-0 ${
// //                     isActive ? 'text-white' : 'text-[#64748B]'
// //                   }`}
// //                 />
// //               </button>
// //             );
// //           })}
// //         </nav>

// //         {/* Nested Active Payment Workspace Card (smooth height glide) */}
// //         <div
// //           style={{
// //             height:
// //               typeof panelHeight === 'number' ? `${panelHeight}px` : 'auto',
// //           }}
// //           onTransitionEnd={(e) => {
// //             if (e.propertyName === 'height') setIsAnimating(false);
// //           }}
// //           className={`rounded-2xl border border-[#EAECF4] bg-white transition-[height] duration-[220ms] ease-out ${
// //             isAnimating ? 'overflow-hidden' : 'overflow-visible'
// //           }`}
// //         >
// //           <div ref={contentRef} className="p-4">
// //             {activeTab === 'upi_qr' && (
// //               <UpiQrTab
// //                 sessionId={sessionId}
// //                 orderId={session.orderId}
// //                 amount={session.amount}
// //               />
// //             )}
// //             {activeTab === 'upi_id' && (
// //               <UpiCollectTab
// //                 sessionId={sessionId}
// //                 orderId={session.orderId}
// //                 amount={session.amount}
// //               />
// //             )}
// //             {activeTab === 'netbanking' && (
// //               <NetBankingTab sessionId={sessionId} amount={session.amount} />
// //             )}
// //             {activeTab === 'card' && (
// //               <CardCashfreeTab
// //                 paymentSessionId={session.paymentSessionId}
// //                 orderId={session.orderId}
// //                 amount={session.amount}
// //                 environment={session.environment}
// //               />
// //             )}
// //           </div>
// //         </div>
// //       </section>

// //       {/* 3. Compact Mobile Compliance Footer */}
// //       <footer className="mt-auto pt-1 pb-2 px-1 flex items-center justify-between gap-2 text-[11px] text-[#475569]">
// //         <span className="inline-flex items-center gap-1.5">
// //           <Lock className="w-3.5 h-3.5 text-[#5B1FF6] shrink-0" />
// //           <span>{t('footer.complianceShort')}</span>
// //         </span>
// //         <span className="shrink-0">
// //           {t('footer.copyright', { year, company: t('brand.name') })}
// //         </span>
// //       </footer>
// //     </div>
// //   );
// // }

// import { useEffect, useRef, useState } from 'react';
// import {
//   ArrowLeft,
//   BadgeCheck,
//   BookOpen,
//   ChevronRight,
//   Clock,
//   Copy,
//   Check,
//   Lock,
//   ShieldCheck,
// } from 'lucide-react';
// import UpiQrTab from './UpiQrTab';
// import UpiCollectTab from './UpiCollectTab';
// import NetBankingTab from './NetBankingTab';
// import RazorpayCardTab from './RazorpayCardTab';
// import { t } from '../utils/i18n';

// function getInitials(name, email) {
//   if (name) {
//     const parts = name.trim().split(/\s+/);
//     return (
//       ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() ||
//       t('brand.defaultInitials')
//     );
//   }
//   if (email) return email.slice(0, 2).toUpperCase();
//   return t('brand.defaultInitials');
// }

// export default function MobileCheckoutView({
//   session,
//   sessionId,
//   methods,
//   activeTab,
//   setActiveTab,
//   sessionTimeStr,
// }) {
//   const [copied, setCopied] = useState(false);
//   const contentRef = useRef(null);
//   const [panelHeight, setPanelHeight] = useState('auto');
//   const [isAnimating, setIsAnimating] = useState(false);
//   const mainUrl = import.meta.env.VITE_MAIN_APP_URL;
//   const year = new Date().getFullYear();

//   const formattedAmount = Number(session.amount || 0).toLocaleString('en-IN', {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   });
//   const initials = getInitials(session.customerName, session.customerEmail);

//   useEffect(() => {
//     const el = contentRef.current;
//     if (!el) return;

//     const updateHeight = () => {
//       setPanelHeight(el.scrollHeight);
//     };

//     const observer = new ResizeObserver(updateHeight);
//     observer.observe(el);
//     updateHeight();

//     return () => observer.disconnect();
//   }, [activeTab]);

//   // Safety fallback so overflow-visible always restores even if heights match
//   useEffect(() => {
//     if (!isAnimating) return;
//     const timer = setTimeout(() => setIsAnimating(false), 260);
//     return () => clearTimeout(timer);
//   }, [isAnimating]);

//   const handleCopy = async () => {
//     try {
//       await navigator.clipboard.writeText(session.orderId);
//       setCopied(true);
//       setTimeout(() => setCopied(false), 1600);
//     } catch {
//       // Clipboard unavailable
//     }
//   };

//   const handleTabChange = (id) => {
//     if (id === activeTab) return;
//     setIsAnimating(true);
//     setActiveTab(id);
//   };

//   return (
//     <div
//       style={{ overflowAnchor: 'none' }}
//       className="lg:hidden min-h-screen w-full px-3.5 py-4 flex flex-col gap-3.5 max-w-[460px] mx-auto"
//     >
//       {/* 1. Top Purple Merchant Card */}
//       <section className="rounded-2xl bg-gradient-to-br from-[#5B1FF6] via-[#4D16E2] to-[#360CB8] text-white p-4 shadow-lg shadow-[#5B1FF6]/15 relative overflow-hidden">
//         <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-white/10 blur-2xl" />

//         <div className="relative z-10 space-y-4">
//           {/* Top Bar: Back + Brand */}
//           <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/15">
//             <a
//               href={mainUrl}
//               className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90 hover:text-white"
//             >
//               <ArrowLeft className="w-3.5 h-3.5" />
//               <span>{t('checkout.backToMerchant')}</span>
//             </a>
//             <div className="inline-flex items-center gap-1.5 text-sm font-bold tracking-tight">
//               <BookOpen className="w-4 h-4 text-white/90" />
//               <span>{t('brand.name')}</span>
//             </div>
//           </div>

//           {/* Merchant Identity */}
//           <div className="flex items-center gap-3">
//             <div className="w-11 h-11 rounded-xl bg-white p-1.5 shadow-sm shrink-0 flex items-center justify-center">
//               <img
//                 src="/logo.png"
//                 alt={t('brand.logoAlt')}
//                 className="w-full h-full object-contain"
//               />
//             </div>
//             <div>
//               <div className="text-base font-bold leading-tight">
//                 {t('brand.name')}
//               </div>
//               <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-300/30 text-[10px] font-semibold text-emerald-200">
//                 <BadgeCheck className="w-3 h-3 text-emerald-300" />
//                 <span>{t('brand.verifiedMerchant')}</span>
//               </div>
//             </div>
//           </div>

//           {/* Payable Amount */}
//           <div>
//             <p className="text-[10px] font-semibold uppercase tracking-widest text-white/70">
//               {t('merchantRail.payableAmountLabel')}
//             </p>
//             <div className="mt-0.5 text-3xl font-extrabold tracking-tight tabular-nums">
//               ₹{formattedAmount}
//             </div>
//           </div>

//           {/* Order Breakdown Box */}
//           <div className="rounded-xl bg-white/10 border border-white/15 divide-y divide-white/10 px-3.5 text-xs">
//             <div className="py-2.5 flex items-center justify-between gap-3">
//               <span className="text-white/75">{t('merchantRail.packageLabel')}</span>
//               <span className="font-semibold text-right truncate">
//                 {session.packageName}
//               </span>
//             </div>

//             <div className="py-2.5 flex items-center justify-between gap-2">
//               <span className="text-white/75">{t('merchantRail.orderIdLabel')}</span>
//               <button
//                 type="button"
//                 onClick={handleCopy}
//                 aria-label={t('merchantRail.copyOrderIdAria')}
//                 className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium cursor-pointer"
//               >
//                 <span>{session.orderId}</span>
//                 {copied ? (
//                   <Check className="w-3.5 h-3.5 text-emerald-300" />
//                 ) : (
//                   <Copy className="w-3.5 h-3.5 text-white/75" />
//                 )}
//               </button>
//             </div>

//             <div className="py-2.5 flex items-center justify-between gap-2">
//               <span className="text-white/75">{t('merchantRail.feeLabel')}</span>
//               <span className="font-semibold text-emerald-300">
//                 {t('merchantRail.feeFree')}
//               </span>
//             </div>
//           </div>

//           {/* Student Info + Secured Note */}
//           <div className="space-y-2.5 pt-0.5">
//             {(session.customerName || session.customerEmail) && (
//               <div className="flex items-center gap-2.5">
//                 <div className="w-8 h-8 rounded-full bg-white/20 border border-white/25 text-white font-semibold text-xs flex items-center justify-center shrink-0">
//                   {initials}
//                 </div>
//                 <div className="min-w-0">
//                   <div className="text-xs font-semibold truncate">
//                     {session.customerName || t('brand.defaultCustomerName')}
//                   </div>
//                   <div className="text-[11px] text-white/75 truncate">
//                     {session.customerEmail}
//                   </div>
//                 </div>
//               </div>
//             )}

//             <div className="flex items-center gap-1.5 text-[11px] text-white/75">
//               <ShieldCheck className="w-3.5 h-3.5 text-white/85 shrink-0" />
//               <span>{t('footer.securedBy')}</span>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* 2. White Payment Options + Active Workspace Card */}
//       <section className="bg-white rounded-2xl border border-[#EAECF4] shadow-sm p-4 space-y-3.5">
//         {/* Header + Timer */}
//         <div className="flex items-center justify-between gap-2">
//           <h1 className="text-sm font-bold text-[#0F172A]">
//             {t('checkout.paymentOptionsTitle')}
//           </h1>
//           <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F2FF] border border-[#E5DBFD] text-[11px] font-semibold text-[#334155] tabular-nums">
//             <Clock className="w-3.5 h-3.5 text-[#5B1FF6]" />
//             <span>
//               {t('checkout.sessionTimerLabel', { time: sessionTimeStr })}
//             </span>
//           </div>
//         </div>

//         {/* Stacked Full-Width Payment Method Rows */}
//         <nav className="flex flex-col gap-2">
//           {methods.map(({ id, titleKey, subtitleKey, badgeKey, icon: Icon }) => {
//             const isActive = activeTab === id;
//             return (
//               <button
//                 key={id}
//                 type="button"
//                 onClick={() => handleTabChange(id)}
//                 className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
//                   isActive
//                     ? 'bg-[#5B1FF6] text-white shadow-sm shadow-[#5B1FF6]/25'
//                     : 'bg-white border border-[#EAECF4] text-[#0F172A] hover:border-[#D4D8E8]'
//                 }`}
//               >
//                 <div
//                   className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
//                     isActive
//                       ? 'bg-white/15 text-white'
//                       : 'bg-[#F8F5FF] text-[#5B1FF6]'
//                   }`}
//                 >
//                   <Icon className="w-4.5 h-4.5" />
//                 </div>

//                 <div className="min-w-0 flex-1">
//                   <div className="flex items-center gap-1.5">
//                     <span
//                       className={`text-xs font-bold leading-tight ${
//                         isActive ? 'text-white' : 'text-[#0F172A]'
//                       }`}
//                     >
//                       {t(titleKey)}
//                     </span>
//                     {badgeKey && (
//                       <span
//                         className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${
//                           isActive
//                             ? 'bg-white/20 text-white'
//                             : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
//                         }`}
//                       >
//                         {t(badgeKey)}
//                       </span>
//                     )}
//                   </div>
//                   <p
//                     className={`text-[11px] mt-0.5 leading-snug ${
//                       isActive ? 'text-white/80' : 'text-[#64748B]'
//                     }`}
//                   >
//                     {t(subtitleKey)}
//                   </p>
//                 </div>

//                 <ChevronRight
//                   className={`w-4 h-4 shrink-0 ${
//                     isActive ? 'text-white' : 'text-[#64748B]'
//                   }`}
//                 />
//               </button>
//             );
//           })}
//         </nav>

//         {/* Nested Active Payment Workspace Card (smooth height glide) */}
//         <div
//           style={{
//             height:
//               typeof panelHeight === 'number' ? `${panelHeight}px` : 'auto',
//           }}
//           onTransitionEnd={(e) => {
//             if (e.propertyName === 'height') setIsAnimating(false);
//           }}
//           className={`rounded-2xl border border-[#EAECF4] bg-white transition-[height] duration-[220ms] ease-out ${
//             isAnimating ? 'overflow-hidden' : 'overflow-visible'
//           }`}
//         >
//           <div ref={contentRef} className="p-4">
//             {activeTab === 'upi_qr' && (
//               <UpiQrTab
//                 sessionId={sessionId}
//                 orderId={session.orderId}
//                 amount={session.amount}
//               />
//             )}
//             {activeTab === 'upi_id' && (
//               <UpiCollectTab
//                 sessionId={sessionId}
//                 orderId={session.orderId}
//                 amount={session.amount}
//               />
//             )}
//             {activeTab === 'netbanking' && (
//               <NetBankingTab sessionId={sessionId} amount={session.amount} />
//             )}
//             {activeTab === 'card' && (
//               <RazorpayCardTab
//                 sessionId={sessionId}
//                 orderId={session.orderId}
//                 amount={session.amount}
//               />
//             )}
//           </div>
//         </div>
//       </section>

//       {/* 3. Compact Mobile Compliance Footer */}
//       <footer className="mt-auto pt-1 pb-2 px-1 flex items-center justify-between gap-2 text-[11px] text-[#475569]">
//         <span className="inline-flex items-center gap-1.5">
//           <Lock className="w-3.5 h-3.5 text-[#5B1FF6] shrink-0" />
//           <span>{t('footer.complianceShort')}</span>
//         </span>
//         <span className="shrink-0">
//           {t('footer.copyright', { year, company: t('brand.name') })}
//         </span>
//       </footer>
//     </div>
//   );
// }

import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  ChevronRight,
  Clock,
  Copy,
  Check,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import UpiQrTab from './UpiQrTab';
import UpiCollectTab from './UpiCollectTab';
import NetBankingTab from './NetBankingTab';
import RazorpayCardTab from './RazorpayCardTab';
import RazorpayWalletTab from './RazorpayWalletTab';
import RazorpayEmiTab from './RazorpayEmiTab';
import { t } from '../utils/i18n';

function getInitials(name, email) {
  if (name) {
    const parts = name.trim().split(/\s+/);
    return (
      ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() ||
      t('brand.defaultInitials')
    );
  }
  if (email) return email.slice(0, 2).toUpperCase();
  return t('brand.defaultInitials');
}

export default function MobileCheckoutView({
  session,
  sessionId,
  methods,
  activeTab,
  setActiveTab,
  sessionTimeStr,
}) {
  const [copied, setCopied] = useState(false);
  const contentRef = useRef(null);
  const workspaceRef = useRef(null);
  const [panelHeight, setPanelHeight] = useState('auto');
  const [isAnimating, setIsAnimating] = useState(false);
  const mainUrl = (session?.mainAppUrl || import.meta.env.VITE_MAIN_APP_URL || '').replace(/\/+$/, '');
  const backOrdersUrl = `${mainUrl}/orders`;
  const year = new Date().getFullYear();

  const formattedAmount = Number(session.amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const initials = getInitials(session.customerName, session.customerEmail);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const updateHeight = () => {
      setPanelHeight(el.scrollHeight);
    };

    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    updateHeight();

    return () => observer.disconnect();
  }, [activeTab]);

  // Safety fallback so overflow-visible always restores even if heights match
  useEffect(() => {
    if (!isAnimating) return;
    const timer = setTimeout(() => setIsAnimating(false), 260);
    return () => clearTimeout(timer);
  }, [isAnimating]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(session.orderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleTabChange = (id) => {
    if (id === activeTab) return;
    setIsAnimating(true);
    setActiveTab(id);
    requestAnimationFrame(() => {
      workspaceRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
  };

  return (
    <div
      style={{ overflowAnchor: 'none' }}
      className="lg:hidden min-h-screen w-full px-3.5 py-4 flex flex-col gap-3.5 max-w-[460px] mx-auto"
    >
      {/* 1. Top Purple Merchant Card */}
      <section className="rounded-2xl bg-gradient-to-br from-[#5B1FF6] via-[#4D16E2] to-[#360CB8] text-white p-4 shadow-lg shadow-[#5B1FF6]/15 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-white/10 blur-2xl" />

        <div className="relative z-10 space-y-4">
          {/* Top Bar: Back + Brand */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/15">
            <a
              href={backOrdersUrl}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90 hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('checkout.backToMerchant')}</span>
            </a>
            <div className="inline-flex items-center gap-1.5 text-sm font-bold tracking-tight">
              <BookOpen className="w-4 h-4 text-white/90" />
              <span>{t('brand.name')}</span>
            </div>
          </div>

          {/* Merchant Identity */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white p-1.5 shadow-sm shrink-0 flex items-center justify-center">
              <img
                src="/logo.png"
                alt={t('brand.logoAlt')}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="text-base font-bold leading-tight">
                {t('brand.name')}
              </div>
              <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-300/30 text-[10px] font-semibold text-emerald-200">
                <BadgeCheck className="w-3 h-3 text-emerald-300" />
                <span>{t('brand.verifiedMerchant')}</span>
              </div>
            </div>
          </div>

          {/* Payable Amount */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-white/70">
              {t('merchantRail.payableAmountLabel')}
            </p>
            <div className="mt-0.5 text-3xl font-extrabold tracking-tight tabular-nums">
              ₹{formattedAmount}
            </div>
          </div>

          {/* Order Breakdown Box */}
          <div className="rounded-xl bg-white/10 border border-white/15 divide-y divide-white/10 px-3.5 text-xs">
            <div className="py-2.5 flex items-center justify-between gap-3">
              <span className="text-white/75">{t('merchantRail.packageLabel')}</span>
              <span className="font-semibold text-right truncate">
                {session.packageName}
              </span>
            </div>

            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-white/75">{t('merchantRail.orderIdLabel')}</span>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={t('merchantRail.copyOrderIdAria')}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium cursor-pointer"
              >
                <span>{session.orderId}</span>
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-white/75" />
                )}
              </button>
            </div>

            <div className="py-2.5 flex items-center justify-between gap-2">
              <span className="text-white/75">{t('merchantRail.feeLabel')}</span>
              <span className="font-semibold text-emerald-300">
                {t('merchantRail.feeFree')}
              </span>
            </div>
          </div>

          {/* Student Info + Secured Note */}
          <div className="space-y-2.5 pt-0.5">
            {(session.customerName || session.customerEmail) && (
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-white/20 border border-white/25 text-white font-semibold text-xs flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">
                    {session.customerName || t('brand.defaultCustomerName')}
                  </div>
                  <div className="text-[11px] text-white/75 truncate">
                    {session.customerEmail}
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-[11px] text-white/75">
              <ShieldCheck className="w-3.5 h-3.5 text-white/85 shrink-0" />
              <span>{t('footer.securedBy')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. White Payment Options + Active Workspace Card */}
      <section className="bg-white rounded-2xl border border-[#EAECF4] shadow-sm p-4 space-y-3.5">
        {/* Header + Timer */}
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-sm font-bold text-[#0F172A]">
            {t('checkout.paymentOptionsTitle')}
          </h1>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F2FF] border border-[#E5DBFD] text-[11px] font-semibold text-[#334155] tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#5B1FF6]" />
            <span>
              {t('checkout.sessionTimerLabel', { time: sessionTimeStr })}
            </span>
          </div>
        </div>

        {/* Stacked Full-Width Payment Method Rows */}
        <nav className="flex flex-col gap-2">
          {methods.map(({ id, titleKey, subtitleKey, badgeKey, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleTabChange(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
                  isActive
                    ? 'bg-[#5B1FF6] text-white shadow-sm shadow-[#5B1FF6]/25'
                    : 'bg-white border border-[#EAECF4] text-[#0F172A] hover:border-[#D4D8E8]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'bg-[#F8F5FF] text-[#5B1FF6]'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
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
                    className={`text-[11px] mt-0.5 leading-snug ${
                      isActive ? 'text-white/80' : 'text-[#64748B]'
                    }`}
                  >
                    {t(subtitleKey)}
                  </p>
                </div>

                <ChevronRight
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-[#64748B]'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Nested Active Payment Workspace Card (smooth height glide) */}
        <div
          ref={workspaceRef}
          style={{
            height:
              typeof panelHeight === 'number' ? `${panelHeight}px` : 'auto',
          }}
          onTransitionEnd={(e) => {
            if (e.propertyName === 'height') setIsAnimating(false);
          }}
          className={`rounded-2xl border border-[#EAECF4] bg-white transition-[height] duration-[220ms] ease-out ${
            isAnimating ? 'overflow-hidden' : 'overflow-visible'
          }`}
        >
          <div ref={contentRef} className="p-4">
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

      {/* 3. Compact Mobile Compliance Footer */}
      <footer className="mt-auto pt-1 pb-2 px-1 flex items-center justify-between gap-2 text-[11px] text-[#475569]">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-[#5B1FF6] shrink-0" />
          <span>{t('footer.complianceShort')}</span>
        </span>
        <span className="shrink-0">
          {t('footer.copyright', { year, company: t('brand.name') })}
        </span>
      </footer>
    </div>
  );
}