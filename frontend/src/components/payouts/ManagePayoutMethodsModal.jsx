import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { X, AlertCircle, ArrowUpRight } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { BankTransferIcon } from './PayoutIcons';

export default function ManagePayoutMethodsModal({ isOpen, onClose, profileData, kycData }) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasBankDetails = Boolean(profileData?.AccountNumber && profileData?.IFSCCode);
  const isKycVerified = Number(kycData?.KYCStatusId) === 2 || /verified|approved/i.test(String(kycData?.StatusName || ''));

  const bankMethod = hasBankDetails
    ? {
        id: 'bank',
        title: t('payouts.methods.bankTransfer'),
        detail: `${profileData.BankName ? `${profileData.BankName} • ` : ''}•••• ${String(profileData.AccountNumber).slice(-4)} (IFSC: ${profileData.IFSCCode})`,
        holder: profileData.AccountHolderName || profileData.FullName || '-',
        isPrimary: true,
        isVerified: isKycVerified
      }
    : null;

  return createPortal(
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="w-full h-auto max-h-[90vh] md:max-w-[560px] bg-white rounded-t-3xl md:rounded-[24px] flex flex-col shadow-2xl relative mt-auto md:mt-0 overflow-hidden animate-slide-up md:animate-fade-in">
        {/* Mobile Drag Handle */}
        <div className="w-full flex justify-center pt-3 pb-1 md:hidden">
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <div>
            <h2 className="text-[18px] md:text-[20px] font-extrabold text-[#1a1446]">{t('payouts.manageMethods.title')}</h2>
            <p className="text-[12.5px] text-slate-500 font-medium mt-0.5">{t('payouts.manageMethods.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-5 space-y-4">
          {bankMethod ? (
            <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 shadow-2xs">
                    <BankTransferIcon className="w-5 h-5 text-slate-800 shrink-0" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-bold text-slate-900">{bankMethod.title}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 border border-indigo-200">
                        {t('payouts.manageMethods.primaryBadge')}
                      </span>
                    </div>
                    <p className="text-[12px] font-semibold text-slate-600 truncate mt-0.5">{bankMethod.detail}</p>
                    <p className="text-[11px] font-medium text-slate-400 mt-0.5">{bankMethod.holder}</p>
                  </div>
                </div>

                <div className="shrink-0">
                  {bankMethod.isVerified ? (
                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                      {t('payouts.methods.verified')}
                    </span>
                  ) : (
                    <Link
                      to="/kyc"
                      onClick={onClose}
                      className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/60 hover:bg-amber-100 transition-colors"
                    >
                      Verify KYC
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/60 text-[12px]">
                <span className="text-slate-400">{t('payouts.manageMethods.defaultDesc')}</span>
                <Link
                  to="/completeprofile"
                  onClick={onClose}
                  className="font-bold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1"
                >
                  <span>Update Bank Account</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <h4 className="text-[14px] font-bold text-amber-900">No Payout Bank Account Saved</h4>
                <p className="text-[12.5px] text-amber-800 leading-relaxed">
                  EduVora transfers withdrawals via IMPS/NEFT directly to the verified bank account saved in your profile.
                </p>
                <Link
                  to="/completeprofile"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4f3bf3] text-white text-[12.5px] font-bold hover:bg-indigo-700 transition-colors"
                >
                  <span>Add Bank Account</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 flex justify-end shrink-0 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl border border-slate-200 text-slate-700 text-[13px] font-bold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {t('payouts.manageMethods.closeBtn')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
