// import { useEffect, useMemo, useRef, useState } from 'react';
// import {
//   ChevronDown,
//   Loader2,
//   Lock,
//   Search,
//   Check,
//   AlertTriangle,
// } from 'lucide-react';
// import {
//   getBankSlugs,
//   getNetBankingBanks,
//   initiateNetBanking,
// } from '../services/paymentApi';
// import { submitBankRedirect } from '../utils/bankFormRedirect';
// import BankLogo from './BankLogo';
// import { t } from '../utils/i18n';

// export default function NetBankingTab({ sessionId, amount }) {
//   const fallbackBanks = t('netbanking.fallbackBanks');
//   const [topBanks, setTopBanks] = useState(fallbackBanks);
//   const [allBanks, setAllBanks] = useState(fallbackBanks);
//   const [bankSlugs, setBankSlugs] = useState({});
//   const [selectedBank, setSelectedBank] = useState('');
//   const [dropdownOpen, setDropdownOpen] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [loadingBanks, setLoadingBanks] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState('');
//   const dropdownRef = useRef(null);

//   const formattedAmount = Number(amount).toLocaleString('en-IN', {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   });

//   useEffect(() => {
//     let active = true;
//     const fetchBanks = async () => {
//       try {
//         const [banksRes, slugsRes] = await Promise.all([
//           getNetBankingBanks(sessionId).catch(() => null),
//           getBankSlugs().catch(() => ({ slugs: {} })),
//         ]);

//         if (active) {
//           if (banksRes?.topBanks?.length) setTopBanks(banksRes.topBanks);
//           if (banksRes?.allBanks?.length) setAllBanks(banksRes.allBanks);
//           if (slugsRes?.slugs) setBankSlugs(slugsRes.slugs);
//         }
//       } finally {
//         if (active) setLoadingBanks(false);
//       }
//     };
//     fetchBanks();
//     return () => {
//       active = false;
//     };
//   }, [sessionId]);

//   // Close searchable dropdown when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (e) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
//         setDropdownOpen(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   const selectedBankObj = useMemo(
//     () =>
//       allBanks.find((b) => b.code === selectedBank) ||
//       topBanks.find((b) => b.code === selectedBank) ||
//       null,
//     [allBanks, topBanks, selectedBank]
//   );

//   const filteredBanks = useMemo(() => {
//     const q = searchQuery.trim().toLowerCase();
//     if (!q) return allBanks;
//     return allBanks.filter(
//       (bank) =>
//         bank.name.toLowerCase().includes(q) ||
//         bank.code.toLowerCase().includes(q)
//     );
//   }, [allBanks, searchQuery]);

//   const getSlugForBank = (bank) =>
//     bank?.ifscSlug || bankSlugs[bank?.code?.toUpperCase()] || '';

//   const handleSelectBank = (bank) => {
//     if (bank.isDisabled) return;
//     setSelectedBank(bank.code);
//     setDropdownOpen(false);
//     setSearchQuery('');
//     setError('');
//   };

//   const handlePayNetBanking = async () => {
//     if (!selectedBank) {
//       setError(t('netbanking.selectBankError'));
//       return;
//     }

//     setSubmitting(true);
//     setError('');

//     try {
//       const redirectData = await initiateNetBanking(sessionId, selectedBank);
//       submitBankRedirect(redirectData);
//     } catch (err) {
//       setError(err.response?.data?.message || t('netbanking.redirectError'));
//       setSubmitting(false);
//     }
//   };

//   if (loadingBanks) {
//     return (
//       <div className="py-12 flex items-center justify-center text-[#64748B] gap-2">
//         <Loader2 className="w-5 h-5 animate-spin text-[#5B1FF6]" />
//         <span className="text-xs font-medium">
//           {t('netbanking.loadingBanks')}
//         </span>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-3.5">
//       <div>
//         <h3 className="text-sm font-bold text-[#0F172A]">
//           {t('netbanking.heading')}
//         </h3>
//         <p className="text-xs text-[#64748B] mt-0.5">
//           {t('netbanking.subheading')}
//         </p>
//       </div>

//       {/* Popular Banks Grid with Bank Logos */}
//       <div>
//         <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-2">
//           {t('netbanking.popularBanksLabel')}
//         </p>
//         <div className="grid grid-cols-2 gap-2">
//           {topBanks.slice(0, 6).map((bank) => {
//             const isSelected = selectedBank === bank.code;
//             const disabled = Boolean(bank.isDisabled);
//             return (
//               <button
//                 key={bank.code}
//                 type="button"
//                 disabled={disabled}
//                 onClick={() => handleSelectBank(bank)}
//                 className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition flex items-center gap-2.5 ${
//                   disabled
//                     ? 'opacity-45 cursor-not-allowed border-[#EAECF4] bg-[#F8F9FE] text-[#94A3B8]'
//                     : isSelected
//                       ? 'border-[#5B1FF6] bg-[#F2ECFE] text-[#5B1FF6] ring-1 ring-[#5B1FF6]/20 cursor-pointer'
//                       : 'border-[#EAECF4] bg-white hover:border-[#D4D8E8] text-[#334155] cursor-pointer'
//                 }`}
//               >
//                 <BankLogo
//                   name={bank.name}
//                   iconUrl={bank.iconUrl}
//                   ifscSlug={getSlugForBank(bank)}
//                 />
//                 <span className="truncate flex-1">{bank.name}</span>
//                 {bank.hasLowSuccess && !disabled && (
//                   <AlertTriangle
//                     className="w-3.5 h-3.5 text-amber-500 shrink-0"
//                     title={t('netbanking.lowSuccessBadge')}
//                   />
//                 )}
//               </button>
//             );
//           })}
//         </div>
//       </div>

//       {/* Searchable Backend-Populated Dropdown for All Paytm PG Supported Banks */}
//       <div ref={dropdownRef} className="relative">
//         <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
//           {t('netbanking.otherBankLabel')}
//         </label>

//         <button
//           type="button"
//           onClick={() => setDropdownOpen((prev) => !prev)}
//           className={`w-full px-3 py-2.5 text-sm border rounded-xl bg-white flex items-center justify-between gap-2 transition cursor-pointer ${
//             dropdownOpen
//               ? 'border-[#5B1FF6] ring-2 ring-[#5B1FF6]/20'
//               : 'border-[#DCE0EE] hover:border-[#B8C0D8]'
//           }`}
//         >
//           <span className="flex items-center gap-2.5 min-w-0">
//             {selectedBankObj ? (
//               <>
//                 <BankLogo
//                   name={selectedBankObj.name}
//                   iconUrl={selectedBankObj.iconUrl}
//                   ifscSlug={getSlugForBank(selectedBankObj)}
//                   size="sm"
//                 />
//                 <span className="font-medium text-[#0F172A] truncate">
//                   {selectedBankObj.name}
//                 </span>
//               </>
//             ) : (
//               <span className="text-[#64748B]">
//                 {t('netbanking.selectPlaceholder')}
//               </span>
//             )}
//           </span>
//           <ChevronDown
//             className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
//               dropdownOpen ? 'rotate-180 text-[#5B1FF6]' : ''
//             }`}
//           />
//         </button>

//         {dropdownOpen && (
//           <div className="absolute z-30 left-0 right-0 bottom-full mb-1.5 bg-white rounded-xl border border-[#DCE0EE] shadow-xl overflow-hidden">
//             {/* Search Input */}
//             <div className="p-2 border-b border-[#EAECF4] bg-[#FAFBFD]">
//               <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#DCE0EE] focus-within:border-[#5B1FF6]">
//                 <Search className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
//                 <input
//                   type="text"
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   placeholder={t('netbanking.searchPlaceholder')}
//                   className="w-full text-xs text-[#0F172A] focus:outline-none"
//                   autoFocus
//                 />
//               </div>
//             </div>

//             {/* Scrollable Bank List */}
//             <div className="max-h-48 overflow-y-auto divide-y divide-[#F1F3F9]">
//               {filteredBanks.length === 0 ? (
//                 <div className="py-6 text-center text-xs text-[#94A3B8]">
//                   {t('netbanking.noBanksFound')}
//                 </div>
//               ) : (
//                 filteredBanks.map((bank) => {
//                   const isSelected = selectedBank === bank.code;
//                   const disabled = Boolean(bank.isDisabled);
//                   return (
//                     <button
//                       key={bank.code}
//                       type="button"
//                       disabled={disabled}
//                       onClick={() => handleSelectBank(bank)}
//                       className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition ${
//                         disabled
//                           ? 'opacity-45 cursor-not-allowed bg-[#FAFBFD]'
//                           : isSelected
//                             ? 'bg-[#F2ECFE] text-[#5B1FF6] font-semibold cursor-pointer'
//                             : 'hover:bg-[#F8F9FE] text-[#0F172A] cursor-pointer'
//                       }`}
//                     >
//                       <span className="flex items-center gap-2.5 min-w-0">
//                         <BankLogo
//                           name={bank.name}
//                           iconUrl={bank.iconUrl}
//                           ifscSlug={getSlugForBank(bank)}
//                           size="sm"
//                         />
//                         <span className="truncate">{bank.name}</span>
//                       </span>

//                       <span className="flex items-center gap-1.5 shrink-0">
//                         {disabled && (
//                           <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-500">
//                             {t('netbanking.unavailableBadge')}
//                           </span>
//                         )}
//                         {!disabled && bank.hasLowSuccess && (
//                           <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-700">
//                             {t('netbanking.lowSuccessBadge')}
//                           </span>
//                         )}
//                         {isSelected && (
//                           <Check className="w-3.5 h-3.5 text-[#5B1FF6]" />
//                         )}
//                       </span>
//                     </button>
//                   );
//                 })
//               )}
//             </div>
//           </div>
//         )}
//       </div>

//       {error && (
//         <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5">
//           {error}
//         </div>
//       )}

//       <button
//         type="button"
//         onClick={handlePayNetBanking}
//         disabled={submitting || !selectedBank}
//         className="w-full py-3 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
//       >
//         {submitting ? (
//           <>
//             <Loader2 className="w-4 h-4 animate-spin" />
//             {t('netbanking.redirectingButton')}
//           </>
//         ) : (
//           <>
//             <Lock className="w-3.5 h-3.5" />
//             {t('netbanking.payButton', { amount: formattedAmount })}
//           </>
//         )}
//       </button>
//     </div>
//   );
// }

import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Loader2,
  Lock,
  Search,
  Check,
  AlertTriangle,
} from 'lucide-react';
import {
  getBankSlugs,
  getNetBankingBanks,
  getPaymentSession,
  verifyPayment,
} from '../services/paymentApi';
import BankLogo from './BankLogo';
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

function resolveRazorpayBankCode(bankObj, selectedBankCode, bankSlugs) {
  const codeKey = String(selectedBankCode || '').toUpperCase();
  const slugEntry = bankSlugs?.[codeKey];

  if (bankObj?.razorpayCode) return String(bankObj.razorpayCode).trim();
  if (typeof slugEntry === 'string') return slugEntry.trim();
  if (slugEntry?.razorpayCode) return String(slugEntry.razorpayCode).trim();
  if (bankObj?.ifscSlug) return String(bankObj.ifscSlug).toUpperCase().trim();
  return codeKey;
}

function formatNetBankingError(err) {
  const code = String(err?.error?.code || err?.code || '').toUpperCase();
  const reason = String(err?.error?.reason || err?.reason || '').toLowerCase();
  const rawDesc = String(
    err?.error?.description || err?.description || ''
  ).trim();

  if (
    code === 'BAD_REQUEST_ERROR' &&
    /cancel|abort|dismiss|close/i.test(`${rawDesc} ${reason}`)
  ) {
    return t('netbanking.cancelledError');
  }

  if (/bank.*not.*enabled|not supported|invalid.*bank/i.test(rawDesc)) {
    return t('netbanking.bankUnavailableError');
  }

  if (rawDesc) {
    return rawDesc.replace(/\s*\([A-Z0-9_]+\)\s*$/, '');
  }

  return t('netbanking.redirectError');
}

export default function NetBankingTab({ sessionId, orderId, amount }) {
  const navigate = useNavigate();
  const fallbackBanks = t('netbanking.fallbackBanks');
  const [topBanks, setTopBanks] = useState(fallbackBanks);
  const [allBanks, setAllBanks] = useState(fallbackBanks);
  const [bankSlugs, setBankSlugs] = useState({});
  const [selectedBank, setSelectedBank] = useState('');
  const [sessionInfo, setSessionInfo] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingBanks, setLoadingBanks] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const dropdownRef = useRef(null);

  const formattedAmount = Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  useEffect(() => {
    let active = true;
    const fetchBanksAndSession = async () => {
      try {
        const [banksRes, slugsRes, sessionRes] = await Promise.all([
          getNetBankingBanks(sessionId).catch(() => null),
          getBankSlugs().catch(() => ({ slugs: {} })),
          sessionId && typeof getPaymentSession === 'function'
            ? getPaymentSession(sessionId).catch(() => null)
            : Promise.resolve(null),
        ]);

        if (active) {
          if (banksRes?.topBanks?.length) setTopBanks(banksRes.topBanks);
          if (banksRes?.allBanks?.length) setAllBanks(banksRes.allBanks);
          if (slugsRes?.slugs) setBankSlugs(slugsRes.slugs);
          if (sessionRes) setSessionInfo(sessionRes);
        }
      } finally {
        if (active) setLoadingBanks(false);
      }
    };
    fetchBanksAndSession();
    return () => {
      active = false;
    };
  }, [sessionId]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedBankObj = useMemo(
    () =>
      allBanks.find((b) => b.code === selectedBank) ||
      topBanks.find((b) => b.code === selectedBank) ||
      null,
    [allBanks, topBanks, selectedBank]
  );

  const filteredBanks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allBanks;
    return allBanks.filter(
      (bank) =>
        bank.name.toLowerCase().includes(q) ||
        bank.code.toLowerCase().includes(q)
    );
  }, [allBanks, searchQuery]);

  const getSlugForBank = (bank) => {
    const entry = bankSlugs?.[bank?.code?.toUpperCase()];
    if (bank?.ifscSlug) return bank.ifscSlug;
    if (typeof entry === 'string') return entry;
    return entry?.ifscSlug || '';
  };

  const handleSelectBank = (bank) => {
    if (bank.isDisabled) return;
    setSelectedBank(bank.code);
    setDropdownOpen(false);
    setSearchQuery('');
    setError('');
  };

  const handlePayNetBanking = async () => {
    if (!selectedBank) {
      setError(t('netbanking.selectBankError'));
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
        throw new Error(t('netbanking.missingConfigError'));
      }

      const razorpayBankCode = resolveRazorpayBankCode(
        selectedBankObj,
        selectedBank,
        bankSlugs
      );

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
        console.error('Razorpay Custom Checkout payment.error:', {
          bankCode: razorpayBankCode,
          error: err,
        });
        setError(formatNetBankingError(err));
        setSubmitting(false);
      });

      const payload = {
        amount: amountPaise,
        currency: 'INR',
        order_id: razorpayOrderId,
        method: 'netbanking',
        bank: razorpayBankCode,
        notes: {
          orderId: String(targetOrderId || ''),
          uiBankCode: String(selectedBank),
        },
        ...(latestSession?.customerEmail
          ? { email: latestSession.customerEmail }
          : {}),
        ...(cleanContact ? { contact: cleanContact } : {}),
      };

      rzp.createPayment(payload);
    } catch (err) {
      console.error('NetBanking initiation failed:', err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          t('netbanking.redirectError')
      );
      setSubmitting(false);
    }
  };

  if (loadingBanks) {
    return (
      <div className="py-12 flex items-center justify-center text-[#64748B] gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[#5B1FF6]" />
        <span className="text-xs font-medium">
          {t('netbanking.loadingBanks')}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div>
        <h3 className="text-sm font-bold text-[#0F172A]">
          {t('netbanking.heading')}
        </h3>
        <p className="text-xs text-[#64748B] mt-0.5">
          {t('netbanking.subheading')}
        </p>
      </div>

      {/* Popular Banks Grid */}
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-2">
          {t('netbanking.popularBanksLabel')}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {topBanks.slice(0, 6).map((bank) => {
            const isSelected = selectedBank === bank.code;
            const disabled = Boolean(bank.isDisabled);
            return (
              <button
                key={bank.code}
                type="button"
                disabled={disabled}
                onClick={() => handleSelectBank(bank)}
                className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition flex items-center gap-2.5 ${
                  disabled
                    ? 'opacity-45 cursor-not-allowed border-[#EAECF4] bg-[#F8F9FE] text-[#94A3B8]'
                    : isSelected
                      ? 'border-[#5B1FF6] bg-[#F2ECFE] text-[#5B1FF6] ring-1 ring-[#5B1FF6]/20 cursor-pointer'
                      : 'border-[#EAECF4] bg-white hover:border-[#D4D8E8] text-[#334155] cursor-pointer'
                }`}
              >
                <BankLogo
                  name={bank.name}
                  iconUrl={bank.iconUrl}
                  ifscSlug={getSlugForBank(bank)}
                />
                <span className="truncate flex-1">{bank.name}</span>
                {bank.hasLowSuccess && !disabled && (
                  <AlertTriangle
                    className="w-3.5 h-3.5 text-amber-500 shrink-0"
                    title={t('netbanking.lowSuccessBadge')}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Searchable Dropdown */}
      <div ref={dropdownRef} className="relative">
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-1.5">
          {t('netbanking.otherBankLabel')}
        </label>

        <button
          type="button"
          onClick={() => setDropdownOpen((prev) => !prev)}
          className={`w-full px-3 py-2.5 text-sm border rounded-xl bg-white flex items-center justify-between gap-2 transition cursor-pointer ${
            dropdownOpen
              ? 'border-[#5B1FF6] ring-2 ring-[#5B1FF6]/20'
              : 'border-[#DCE0EE] hover:border-[#B8C0D8]'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            {selectedBankObj ? (
              <>
                <BankLogo
                  name={selectedBankObj.name}
                  iconUrl={selectedBankObj.iconUrl}
                  ifscSlug={getSlugForBank(selectedBankObj)}
                  size="sm"
                />
                <span className="font-medium text-[#0F172A] truncate">
                  {selectedBankObj.name}
                </span>
              </>
            ) : (
              <span className="text-[#64748B]">
                {t('netbanking.selectPlaceholder')}
              </span>
            )}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
              dropdownOpen ? 'rotate-180 text-[#5B1FF6]' : ''
            }`}
          />
        </button>

        {dropdownOpen && (
          <div className="absolute z-30 left-0 right-0 bottom-full mb-1.5 bg-white rounded-xl border border-[#DCE0EE] shadow-xl overflow-hidden">
            <div className="p-2 border-b border-[#EAECF4] bg-[#FAFBFD]">
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#DCE0EE] focus-within:border-[#5B1FF6]">
                <Search className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('netbanking.searchPlaceholder')}
                  className="w-full text-xs text-[#0F172A] focus:outline-none"
                  autoFocus
                />
              </div>
            </div>

            <div className="max-h-48 overflow-y-auto divide-y divide-[#F1F3F9]">
              {filteredBanks.length === 0 ? (
                <div className="py-6 text-center text-xs text-[#94A3B8]">
                  {t('netbanking.noBanksFound')}
                </div>
              ) : (
                filteredBanks.map((bank) => {
                  const isSelected = selectedBank === bank.code;
                  const disabled = Boolean(bank.isDisabled);
                  return (
                    <button
                      key={bank.code}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSelectBank(bank)}
                      className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 transition ${
                        disabled
                          ? 'opacity-45 cursor-not-allowed bg-[#FAFBFD]'
                          : isSelected
                            ? 'bg-[#F2ECFE] text-[#5B1FF6] font-semibold cursor-pointer'
                            : 'hover:bg-[#F8F9FE] text-[#0F172A] cursor-pointer'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <BankLogo
                          name={bank.name}
                          iconUrl={bank.iconUrl}
                          ifscSlug={getSlugForBank(bank)}
                          size="sm"
                        />
                        <span className="truncate">{bank.name}</span>
                      </span>

                      <span className="flex items-center gap-1.5 shrink-0">
                        {disabled && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-500">
                            {t('netbanking.unavailableBadge')}
                          </span>
                        )}
                        {!disabled && bank.hasLowSuccess && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-700">
                            {t('netbanking.lowSuccessBadge')}
                          </span>
                        )}
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-[#5B1FF6]" />
                        )}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5 leading-relaxed"
        >
          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handlePayNetBanking}
        disabled={submitting || !selectedBank}
        className="w-full py-3 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] disabled:opacity-50 text-white font-semibold text-sm rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            {t('netbanking.redirectingButton')}
          </>
        ) : (
          <>
            <Lock className="w-3.5 h-3.5" />
            {t('netbanking.payButton', { amount: formattedAmount })}
          </>
        )}
      </button>
    </div>
  );
}