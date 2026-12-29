import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Info, Settings, AlertCircle } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { BankTransferIcon } from './PayoutIcons';

export default function PayoutSidebar({
  profileData,
  kycData,
  onManageMethods,
  onRequestPayout
}) {
  const { t } = useTranslation();

  const hasBankDetails = Boolean(profileData?.AccountNumber && profileData?.IFSCCode);
  const isKycVerified = Number(kycData?.KYCStatusId) === 2 || /verified|approved/i.test(String(kycData?.StatusName || ''));
  const maskedAccount = hasBankDetails
    ? `${profileData.BankName ? `${profileData.BankName} • ` : ''}•••• ${String(profileData.AccountNumber).slice(-4)}`
    : null;

  const payoutMethods = hasBankDetails
    ? [
        {
          id: 'bank',
          name: t('payouts.methods.bankTransfer'),
          detail: maskedAccount,
          status: isKycVerified ? t('payouts.methods.verified') : t('payouts.methods.notVerified'),
          isVerified: isKycVerified
        }
      ]
    : [];

  return (
    <div className="flex flex-col gap-4 sm:gap-5 w-full">
      {/* Payout Methods Card */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-white/95 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-4 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col gap-3.5 group/card transition-all duration-300 hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#1a1446] font-extrabold text-[14px]">
            <Info className="w-4 h-4 text-indigo-500" />
            <span>{t('payouts.sidebar.payoutMethods')}</span>
          </div>
        </div>

        {/* Methods List or Empty Setup Prompt */}
        {payoutMethods.length > 0 ? (
          <div className="space-y-2">
            {payoutMethods.map((method) => (
              <div
                key={method.id}
                onClick={() => onManageMethods && onManageMethods()}
                className="flex items-center justify-between p-2.5 rounded-2xl border border-indigo-100/50 bg-white/70 hover:bg-white hover:border-indigo-200 hover:shadow-xs transition-all cursor-pointer group/item"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center shrink-0 shadow-2xs group-hover/item:scale-105 transition-transform">
                    <BankTransferIcon className="w-5 h-5 text-slate-800 shrink-0" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-bold text-slate-800 leading-tight truncate group-hover/item:text-[#4f3bf3] transition-colors">
                      {method.name}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">
                      {method.detail}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {method.isVerified ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-600 border border-white/40 shadow-xs">
                      {t('payouts.methods.verified')}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-white/40 shadow-xs">
                      {t('payouts.methods.notVerified')}
                    </span>
                  )}
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover/item:text-slate-700 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-3 rounded-2xl border border-amber-200/80 bg-amber-50/50 text-[12px] text-amber-800 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">No bank account configured</p>
              <p className="text-[11px] text-amber-700 mt-0.5">
                Add your bank account and IFSC in your profile to receive withdrawals.
              </p>
              <Link
                to="/completeprofile"
                className="inline-block mt-1.5 font-bold text-indigo-600 hover:text-indigo-700 underline"
              >
                Configure Bank Details →
              </Link>
            </div>
          </div>
        )}

        <button
          onClick={onManageMethods}
          className="w-full mt-0.5 py-2.5 px-3 bg-white/80 border border-indigo-200 text-[#4f3bf3] hover:bg-[#4f3bf3] hover:text-white rounded-xl text-[12.5px] font-bold transition-all shadow-2xs hover:shadow-md hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-2"
        >
          <Settings className="w-3.5 h-3.5 text-inherit" />
          <span>{t('payouts.sidebar.manageMethodsBtn')}</span>
        </button>
      </div>

      {/* Important Information Card */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-white/95 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-4 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col gap-2.5 transition-all duration-300 hover:border-indigo-200">
        <div className="flex items-center gap-2 text-[#1a1446] font-extrabold text-[14px]">
          <Info className="w-4 h-4 text-indigo-500" />
          <span>{t('payouts.sidebar.importantInfo')}</span>
        </div>

        <ul className="space-y-2 text-[12px] text-slate-600 font-medium pl-0.5">
          <li className="flex items-start gap-2 leading-snug">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
            <span>{t('payouts.sidebar.infoMinAmount')}</span>
          </li>
          <li className="flex items-start gap-2 leading-snug">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
            <span>{t('payouts.sidebar.infoProcessing')}</span>
          </li>
          <li className="flex items-start gap-2 leading-snug">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
            <span>{t('payouts.sidebar.infoVerified')}</span>
          </li>
          <li className="flex items-start gap-2 leading-snug">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
            <span>{t('payouts.sidebar.infoEmail')}</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
