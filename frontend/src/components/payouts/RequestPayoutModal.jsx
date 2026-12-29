import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { X, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { useTranslation } from '../../hooks/useTranslation';
import { BankTransferIcon } from './PayoutIcons';

export default function RequestPayoutModal({
  isOpen,
  onClose,
  availableBalance = 0,
  profileData,
  kycData,
  onSubmit
}) {
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const minPayout = 500;
  const hasBankDetails = Boolean(profileData?.AccountNumber && profileData?.IFSCCode);
  const isKycVerified = Number(kycData?.KYCStatusId) === 2 || /verified|approved/i.test(String(kycData?.StatusName || ''));

  const bankMethod = useMemo(() => {
    if (!hasBankDetails) return null;
    const maskedAcc = `•••• ${String(profileData.AccountNumber).slice(-4)}`;
    return {
      id: 'bank',
      name: t('payouts.methods.bankTransfer'),
      desc: t('payouts.methods.bankDesc'),
      detail: `${profileData.BankName ? `${profileData.BankName} (` : ''}${maskedAcc}${profileData.BankName ? ')' : ''} • IFSC: ${profileData.IFSCCode}`,
      accountDisplay: maskedAcc,
      status: isKycVerified ? t('payouts.methods.verified') : t('payouts.methods.notVerified'),
      isVerified: isKycVerified
    };
  }, [hasBankDetails, profileData, isKycVerified, t]);

  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setRemarks('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const numAmount = parseFloat(amount) || 0;

  const handleMaxClick = () => {
    if (availableBalance > 0) {
      setAmount(String(availableBalance.toFixed(2)));
    } else {
      setAmount('0');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!bankMethod) {
      toast.error('Please configure your bank account details in your profile before requesting a payout.');
      return;
    }

    if (!amount || Number.isNaN(numAmount) || numAmount <= 0) {
      toast.error(t('payouts.requestModal.toasts.invalidAmount'));
      return;
    }

    if (numAmount < minPayout) {
      toast.error(t('payouts.requestModal.toasts.minAmountError', { amount: minPayout.toFixed(2) }));
      return;
    }

    if (numAmount > availableBalance) {
      toast.error(t('payouts.requestModal.toasts.exceedsBalance'));
      return;
    }

    if (!bankMethod.isVerified) {
      toast.warning(t('payouts.requestModal.toasts.notVerifiedWarning'));
    }

    setIsSubmitting(true);
    try {
      if (onSubmit) {
        await onSubmit({
          amount: numAmount,
          method: bankMethod,
          remarks: remarks.trim() || t('payouts.requestModal.defaultRemarks')
        });
      }
      onClose();
    } catch (err) {
      // withdrawFunds thunk already shows API error toast; avoid duplicate error toasts
      if (err && typeof err !== 'string' && !err?.response) {
        toast.error(err?.message || t('payouts.requestModal.toasts.submitFailed'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="w-full h-[92vh] md:h-auto md:max-h-[88vh] md:max-w-[560px] bg-white rounded-t-3xl md:rounded-[28px] flex flex-col shadow-2xl relative mt-auto md:mt-0 overflow-hidden animate-slide-up md:animate-fade-in">
        {/* Mobile drag bar */}
        <div className="w-full flex justify-center pt-3 pb-1 md:hidden">
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between px-5 md:px-7 pt-3 md:pt-5 pb-3 border-b border-slate-100 shrink-0">
          <div>
            <h2 className="text-[19px] md:text-[21px] font-extrabold text-[#1a1446] tracking-tight">
              {t('payouts.requestModal.title')}
            </h2>
            <p className="text-[12.5px] md:text-[13px] text-slate-500 font-medium mt-0.5">
              {t('payouts.requestModal.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700 cursor-pointer"
            aria-label={t('payouts.requestModal.closeAria')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar px-5 md:px-7 pt-3 md:pt-3.5 pb-5">
          <div className="space-y-4">
            {/* Step 1: Payout Amount */}
            <div>
              <h3 className="text-[13.5px] font-bold text-slate-800 mb-2">
                {t('payouts.requestModal.step1Title')}
              </h3>

              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50/70 border border-slate-200/80 rounded-xl mb-2.5">
                <span className="text-[12.5px] font-bold text-slate-700">{t('payouts.requestModal.availableBalance')}</span>
                <span className="text-[16px] font-extrabold text-slate-900">
                  ₹ {availableBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-[12.5px] font-bold text-slate-700 block">
                  {t('payouts.requestModal.enterAmountLabel')} <span className="text-rose-500">*</span>
                </label>

                <div className="relative flex items-center">
                  <div className="flex items-center w-full border border-slate-200 rounded-xl bg-white focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/15 transition-all overflow-hidden pr-2">
                    <span className="pl-3.5 pr-1 text-[16px] font-bold text-slate-800 select-none">₹</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder={t('payouts.requestModal.amountPlaceholder')}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full py-2 px-1 text-[15px] font-bold text-slate-900 placeholder:text-slate-300 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={handleMaxClick}
                      className="px-3.5 py-1 bg-indigo-50/80 hover:bg-indigo-100/90 text-[#4f3bf3] font-bold text-[11.5px] rounded-lg border border-indigo-200/80 transition-colors shrink-0 cursor-pointer"
                    >
                      {t('payouts.requestModal.maxBtn')}
                    </button>
                  </div>
                </div>
                <p className="text-[11.5px] font-medium text-slate-500 pt-0.5">
                  {t('payouts.requestModal.minHint', { amount: Number(minPayout).toFixed(2) })}
                </p>
              </div>
            </div>

            {/* Step 2: Connected Payout Method */}
            <div>
              <h3 className="text-[13.5px] font-bold text-slate-800 mb-2">
                {t('payouts.requestModal.step2Title')}
              </h3>

              {bankMethod ? (
                <div className="w-full flex items-center justify-between p-3 rounded-xl border border-[#4f3bf3] bg-indigo-50/30 ring-2 ring-indigo-500/10 text-left">
                  <div className="flex items-center gap-3">
                    <div className="w-4.5 h-4.5 rounded-full border-2 border-[#4f3bf3] bg-white flex items-center justify-center shrink-0">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#4f3bf3]" />
                    </div>
                    <div className="w-9 h-9 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center shrink-0 shadow-2xs">
                      <BankTransferIcon className="w-5 h-5 text-slate-800 shrink-0" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-bold text-slate-900">{bankMethod.name}</span>
                        {bankMethod.isVerified ? (
                          <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                            {t('payouts.methods.verified')}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-amber-50 text-amber-700 border border-amber-200/60">
                            {t('payouts.methods.notVerified')}
                          </span>
                        )}
                      </div>
                      <p className="text-[11.5px] font-medium text-slate-500 mt-0.5">
                        {bankMethod.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/60 text-amber-800 text-[12px] flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Bank details missing</p>
                    <p className="text-[11.5px] text-amber-700 mt-0.5">
                      Please save your bank account number and IFSC code in your profile first.
                    </p>
                    <Link
                      to="/completeprofile"
                      onClick={onClose}
                      className="inline-block mt-1.5 font-bold text-indigo-600 underline"
                    >
                      Go to Bank Details →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Remarks */}
            <div>
              <h3 className="text-[13.5px] font-bold text-slate-800 mb-2">
                {t('payouts.requestModal.step3Title')}
              </h3>
              <input
                type="text"
                placeholder={t('payouts.requestModal.remarksPlaceholder')}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-[13px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all"
              />
            </div>

            {/* Summary */}
            <div className="border-t border-slate-100 pt-3">
              <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-[13.5px] text-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>{t('payouts.requestModal.summaryTitle')}</span>
                </div>

                <div className="space-y-2 text-[12.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">{t('payouts.requestModal.requestedAmount')}</span>
                    <span className="font-extrabold text-slate-900 text-[13.5px]">
                      ₹ {numAmount > 0 ? numAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : t('payouts.requestModal.zeroAmount')}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">{t('payouts.requestModal.payoutMethod')}</span>
                    <span className="font-bold text-slate-800">{bankMethod ? bankMethod.name : '-'}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">{t('payouts.requestModal.account')}</span>
                    <span className="font-bold text-slate-800 font-mono text-[12px]">{bankMethod ? bankMethod.accountDisplay : '-'}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-medium">{t('payouts.requestModal.processingTime')}</span>
                    <span className="font-bold text-slate-800 text-[12px]">{t('payouts.requestModal.processingTimeVal')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Important Information */}
            <div className="border-t border-slate-100 pt-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-bold text-[13.5px] text-slate-800">
                  <Info className="w-4 h-4 text-slate-600 shrink-0" />
                  <span>{t('payouts.requestModal.importantTitle')}</span>
                </div>

                <ul className="space-y-1.5 text-[12px] text-slate-500 font-medium pl-1">
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                    <span>{t('payouts.requestModal.infoMin')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                    <span>{t('payouts.requestModal.infoProcessing')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                    <span>{t('payouts.requestModal.infoVerified')}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                    <span>{t('payouts.requestModal.infoEmail')}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Footer Action Buttons */}
          <div className="flex items-center justify-end gap-3 mt-5 pt-3 border-t border-slate-100 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-[13px] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {t('payouts.requestModal.cancelBtn')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !hasBankDetails}
              className="px-6 py-2.5 rounded-xl bg-[#4f3bf3] hover:bg-indigo-700 text-white font-bold text-[13px] shadow-md shadow-indigo-600/20 hover:shadow-lg transition-all cursor-pointer active:scale-95 flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? t('payouts.requestModal.submittingBtn') : t('payouts.requestModal.submitBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
