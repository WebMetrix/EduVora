import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2, Clock, XCircle, FileText, Download, Landmark } from 'lucide-react';
import { toast } from 'react-toastify';
import { useTranslation } from '../../hooks/useTranslation';
import { BankTransferIcon } from './PayoutIcons';

export default function PayoutDetailsModal({ isOpen, onClose, payout, profileData }) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !payout) return null;

  const statusLower = (payout.status || 'paid').toLowerCase();
  const isPaid = statusLower === 'paid' || statusLower === 'approved';
  const isPending = statusLower === 'pending';
  const isRejected = statusLower === 'rejected';

  const requestId = payout.transactionId || t('common.notAvailable');
  const transactionRef = payout.transactionId ? `TXN-${payout.transactionId}` : t('common.notAvailable');
  const accountHolder = profileData?.AccountHolderName || profileData?.FullName || t('common.notAvailable');
  const ifscCode = profileData?.IFSCCode || t('common.notAvailable');
  const accountDisplay = profileData?.AccountNumber
    ? `•••• ${String(profileData.AccountNumber).slice(-4)}`
    : payout.methodDetail || t('common.notAvailable');

  const adminRemarks =
    payout.remarks && payout.remarks !== t('common.notAvailable')
      ? payout.remarks
      : isRejected
      ? t('payouts.detailsModal.adminRemarkRejected')
      : isPending
      ? t('payouts.detailsModal.adminRemarkPending')
      : t('payouts.detailsModal.adminRemarkSuccess');

  const handleDownloadReceipt = () => {
    const content = `======================================================
          ${t('payouts.detailsModal.receipt.headerTitle')}          
======================================================
${t('payouts.detailsModal.receipt.requestIdLabel')}           ${requestId}
${t('payouts.detailsModal.receipt.txnRefLabel')}${transactionRef}
${t('payouts.detailsModal.receipt.reqDateLabel')}      ${payout.requestDate || t('common.notAvailable')}
${t('payouts.detailsModal.receipt.procDateLabel')}       ${payout.processedDate || t('common.notAvailable')}
${t('payouts.detailsModal.receipt.statusLabel')}               ${(payout.status || t('common.notAvailable')).toUpperCase()}

------------------------------------------------------
${t('payouts.detailsModal.receipt.paymentDetailsTitle')}
------------------------------------------------------
${t('payouts.detailsModal.receipt.methodLabel')}        ${payout.method || t('payouts.methods.bankTransfer')}
${t('payouts.detailsModal.receipt.accNumLabel')}       ${accountDisplay}
${t('payouts.detailsModal.receipt.accHolderLabel')}       ${accountHolder}
${t('payouts.detailsModal.receipt.ifscLabel')}            ${ifscCode}
${t('payouts.detailsModal.receipt.reqAmountLabel')}     ₹ ${payout.amount}
${t('payouts.detailsModal.receipt.feeLabel')}       ${t('payouts.detailsModal.zeroFee')}
${t('payouts.detailsModal.receipt.totalAmountLabel')}         ₹ ${payout.amount}

------------------------------------------------------
${t('payouts.detailsModal.receipt.remarksTitle')}
------------------------------------------------------
${t('payouts.detailsModal.receipt.userRemarksLabel')}         ${payout.userRemarks || t('common.notAvailable')}
${t('payouts.detailsModal.receipt.adminRemarksLabel')}        ${adminRemarks}

======================================================
${t('payouts.detailsModal.receipt.footerThanks')}
${t('payouts.detailsModal.receipt.footerSupport')}
======================================================`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EduVora_Receipt_${requestId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(t('payouts.detailsModal.receiptDownloadedToast', { requestId }));
  };

  const timelineSteps = [
    {
      title: t('payouts.detailsModal.timeline.step1Title'),
      time: payout.requestDate || t('common.notAvailable'),
      desc: t('payouts.detailsModal.timeline.step1Desc'),
      state: 'done'
    },
    {
      title: t('payouts.detailsModal.timeline.step2Title'),
      time: isPending ? t('payouts.detailsModal.timeline.step2InProgress') : payout.processedDate || t('common.notAvailable'),
      desc: isPending ? t('payouts.detailsModal.timeline.step2DescPending') : t('payouts.detailsModal.timeline.step2DescDone'),
      state: isPending ? 'active' : 'done'
    },
    {
      title: isRejected ? t('payouts.detailsModal.timeline.step3Rejected') : t('payouts.detailsModal.timeline.step3Approved'),
      time: isPending ? t('common.notAvailable') : payout.processedDate || t('common.notAvailable'),
      desc: isRejected
        ? t('payouts.detailsModal.timeline.step3DescRejected', { reason: adminRemarks })
        : isPaid
        ? t('payouts.detailsModal.timeline.step3DescPaid')
        : t('payouts.detailsModal.timeline.step3DescPending'),
      state: isRejected ? 'error' : isPaid ? 'done' : 'pending'
    },
    {
      title: t('payouts.detailsModal.timeline.step4Title'),
      time: isPaid ? payout.processedDate || t('common.notAvailable') : t('common.notAvailable'),
      desc: isPaid
        ? t('payouts.detailsModal.timeline.step4DescPaid')
        : isRejected
        ? t('payouts.detailsModal.timeline.step4DescRejected')
        : t('payouts.detailsModal.timeline.step4DescPending'),
      state: isPaid ? 'done' : isRejected ? 'error' : 'pending'
    },
    {
      title: t('payouts.detailsModal.timeline.step5Title'),
      time: isPaid ? payout.processedDate || t('common.notAvailable') : t('common.notAvailable'),
      desc: isPaid
        ? t('payouts.detailsModal.timeline.step5DescPaid')
        : isRejected
        ? t('payouts.detailsModal.timeline.step5DescRejected')
        : t('payouts.detailsModal.timeline.step5DescPending'),
      state: isPaid ? 'done' : isRejected ? 'error' : 'pending'
    }
  ];

  return createPortal(
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="w-full h-[92vh] md:h-auto md:max-h-[90vh] md:max-w-[780px] bg-white rounded-t-3xl md:rounded-[28px] flex flex-col shadow-2xl relative mt-auto md:mt-0 overflow-hidden animate-slide-up md:animate-fade-in">
        {/* Mobile Drag Bar */}
        <div className="w-full flex justify-center pt-3 pb-1 md:hidden">
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between px-5 md:px-7 pt-3 md:pt-5 pb-3 border-b border-slate-100 shrink-0">
          <div>
            <h2 className="text-[19px] md:text-[21px] font-extrabold text-[#1a1446] tracking-tight">
              {t('payouts.detailsModal.title')}
            </h2>
            <p className="text-[12.5px] md:text-[13px] text-slate-500 font-medium mt-0.5">
              {t('payouts.detailsModal.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700 cursor-pointer"
            aria-label={t('payouts.detailsModal.closeAria')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-5 md:px-7 py-4">
          <div className="space-y-4">
            {/* Top Request Info Banner */}
            <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[12.5px] font-bold text-slate-500">
                    {t('payouts.detailsModal.requestId')}
                  </span>
                  <span className="text-[15px] font-extrabold text-slate-900 font-mono">
                    {requestId}
                  </span>

                  {isPaid && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      <span className="capitalize">{payout.status || t('payouts.detailsModal.paidStatus')}</span>
                    </span>
                  )}
                  {isPending && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      <Clock className="w-3 h-3" />
                      {t('payouts.detailsModal.pendingStatus')}
                    </span>
                  )}
                  {isRejected && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      <XCircle className="w-3 h-3" />
                      {t('payouts.detailsModal.rejectedStatus')}
                    </span>
                  )}
                </div>

                <p className="text-[12px] font-medium text-slate-500">
                  {t('payouts.detailsModal.requestedOnTime', { date: payout.requestDate || t('common.notAvailable') })}
                </p>

                <div className="pt-1 flex items-center gap-2 text-[12px] font-bold text-slate-700">
                  <BankTransferIcon className="w-4 h-4 text-slate-800 shrink-0" />
                  <span>{payout.method || t('payouts.methods.bankTransfer')}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600 font-mono text-[11.5px]">{accountDisplay}</span>
                </div>
              </div>

              <div className="bg-white px-4 py-3 rounded-xl border border-slate-200/80 shadow-2xs sm:text-right shrink-0">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                  {t('payouts.detailsModal.payoutAmount')}
                </span>
                <span className="text-[22px] font-black text-slate-900">
                  ₹ {payout.amount}
                </span>
              </div>
            </div>

            {/* Grid: Information + Remarks & Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-3">
                  <div className="flex items-center gap-2 font-bold text-[13.5px] text-slate-800 border-b border-slate-100 pb-2.5">
                    <Landmark className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>{t('payouts.detailsModal.payoutInfoTitle')}</span>
                  </div>

                  <div className="space-y-2.5 text-[12.5px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 font-medium">{t('payouts.detailsModal.payoutMethod')}</span>
                      <span className="font-bold text-slate-800">{payout.method || t('payouts.methods.bankTransfer')}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 font-medium">{t('payouts.detailsModal.accountNumber')}</span>
                      <span className="font-bold text-slate-800 font-mono text-[12px]">{accountDisplay}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 font-medium">{t('payouts.detailsModal.ifscCode')}</span>
                      <span className="font-bold text-slate-800 font-mono text-[11.5px]">{ifscCode}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 font-medium">{t('payouts.detailsModal.accountHolderName')}</span>
                      <span className="font-bold text-slate-800">{accountHolder}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <span className="text-slate-500 font-medium">{t('payouts.detailsModal.requestedAmount')}</span>
                      <span className="font-bold text-slate-800">₹ {payout.amount}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 font-medium">{t('payouts.detailsModal.processingFee')}</span>
                      <span className="font-bold text-slate-800">{t('payouts.detailsModal.zeroFee')}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <span className="text-slate-700 font-bold">{t('payouts.detailsModal.totalAmount')}</span>
                      <span className="font-extrabold text-indigo-600 text-[14px]">₹ {payout.amount}</span>
                    </div>
                  </div>
                </div>

                {/* Remarks */}
                <div className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-3">
                  <div className="flex items-center gap-2 font-bold text-[13.5px] text-slate-800 border-b border-slate-100 pb-2.5">
                    <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>{t('payouts.detailsModal.remarksTitle')}</span>
                  </div>

                  <div className="space-y-2.5 text-[12.5px]">
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-slate-500 font-medium shrink-0">{t('payouts.detailsModal.userRemarks')}</span>
                      <span className="font-semibold text-slate-700 text-right">{payout.userRemarks || t('common.notAvailable')}</span>
                    </div>

                    <div className="flex items-start justify-between gap-4">
                      <span className="text-slate-500 font-medium shrink-0">{t('payouts.detailsModal.adminRemarks')}</span>
                      <span className="font-semibold text-slate-800 text-right">{adminRemarks}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <span className="text-slate-500 font-medium">{t('payouts.detailsModal.transactionReference')}</span>
                      <span className="font-bold text-slate-800 font-mono text-[11.5px]">{transactionRef}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Timeline + Download */}
              <div className="flex flex-col justify-between gap-4">
                <div className="p-4 rounded-2xl border border-slate-200/80 bg-white space-y-3 flex-1">
                  <div className="flex items-center gap-2 font-bold text-[13.5px] text-slate-800 border-b border-slate-100 pb-2.5">
                    <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>{t('payouts.detailsModal.statusTimeline')}</span>
                  </div>

                  <div className="space-y-4 pt-1">
                    {timelineSteps.map((step, idx) => (
                      <div key={idx} className="relative flex items-start gap-3">
                        {idx < timelineSteps.length - 1 && (
                          <div className={`absolute left-3 top-6 bottom-[-16px] w-0.5 ${
                            step.state === 'done' ? 'bg-emerald-200' : step.state === 'error' ? 'bg-rose-200' : 'bg-slate-200'
                          }`} />
                        )}
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold z-10 ${
                          step.state === 'done'
                            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                            : step.state === 'active'
                            ? 'bg-amber-100 text-amber-700 border border-amber-200'
                            : step.state === 'error'
                            ? 'bg-rose-100 text-rose-700 border border-rose-200'
                            : 'bg-slate-100 text-slate-400 border border-slate-200'
                        }`}>
                          {step.state === 'done' ? '✓' : step.state === 'error' ? '✕' : idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12.5px] font-bold text-slate-800">{step.title}</span>
                            <span className="text-[11px] font-medium text-slate-400 shrink-0">{step.time}</span>
                          </div>
                          <p className="text-[11.5px] text-slate-500 mt-0.5">{step.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  className="w-full py-3 px-4 rounded-xl bg-indigo-50/80 hover:bg-indigo-100 border border-indigo-200 text-[#4f3bf3] font-bold text-[13px] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{t('payouts.detailsModal.downloadReceipt')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 md:px-7 py-3 border-t border-slate-100 flex justify-end shrink-0 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl border border-slate-200 text-slate-700 text-[13px] font-bold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {t('payouts.detailsModal.closeBtn')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
