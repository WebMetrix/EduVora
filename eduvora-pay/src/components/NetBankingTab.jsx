import { useEffect, useMemo, useRef, useState } from 'react';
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
  initiateNetBanking,
} from '../services/paymentApi';
import { submitBankRedirect } from '../utils/bankFormRedirect';
import BankLogo from './BankLogo';
import { t } from '../utils/i18n';

export default function NetBankingTab({ sessionId, amount }) {
  const fallbackBanks = t('netbanking.fallbackBanks');
  const [topBanks, setTopBanks] = useState(fallbackBanks);
  const [allBanks, setAllBanks] = useState(fallbackBanks);
  const [bankSlugs, setBankSlugs] = useState({});
  const [selectedBank, setSelectedBank] = useState('');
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
    const fetchBanks = async () => {
      try {
        const [banksRes, slugsRes] = await Promise.all([
          getNetBankingBanks(sessionId).catch(() => null),
          getBankSlugs().catch(() => ({ slugs: {} })),
        ]);

        if (active) {
          if (banksRes?.topBanks?.length) setTopBanks(banksRes.topBanks);
          if (banksRes?.allBanks?.length) setAllBanks(banksRes.allBanks);
          if (slugsRes?.slugs) setBankSlugs(slugsRes.slugs);
        }
      } finally {
        if (active) setLoadingBanks(false);
      }
    };
    fetchBanks();
    return () => {
      active = false;
    };
  }, [sessionId]);

  // Close searchable dropdown when clicking outside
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

  const getSlugForBank = (bank) =>
    bank?.ifscSlug || bankSlugs[bank?.code?.toUpperCase()] || '';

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
      const redirectData = await initiateNetBanking(sessionId, selectedBank);
      submitBankRedirect(redirectData);
    } catch (err) {
      setError(err.response?.data?.message || t('netbanking.redirectError'));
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

      {/* Popular Banks Grid with Bank Logos */}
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

      {/* Searchable Backend-Populated Dropdown for All Paytm PG Supported Banks */}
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
            {/* Search Input */}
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

            {/* Scrollable Bank List */}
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
        <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5">
          {error}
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