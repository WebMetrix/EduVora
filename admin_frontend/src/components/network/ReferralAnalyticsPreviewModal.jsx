import React from 'react';
import { Trophy, AlertTriangle, ExternalLink } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function ReferralAnalyticsPreviewModal({ previewModal, onClose, onNavigate }) {
  if (!previewModal) return null;
  const isSponsor = previewModal.kind === 'sponsor';

  return (
    <ModalShell
      isOpen={Boolean(previewModal)}
      onClose={onClose}
      icon={isSponsor ? Trophy : AlertTriangle}
      iconBoxTone={
        isSponsor
          ? 'bg-indigo-50 border-indigo-100/80 text-indigo-600'
          : 'bg-rose-50 border-rose-100 text-rose-500'
      }
      title={isSponsor ? 'Sponsor Performance Details' : 'Referral Exception Summary'}
      size="compact"
      zIndexClass="z-[10000]"
      footer={
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold shadow-2xs transition-all cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              const target = isSponsor
                ? '/network/referral-details'
                : '/network/referral-exceptions';
              onClose();
              onNavigate?.(target);
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs transition-all cursor-pointer"
          >
            <span>{isSponsor ? 'Open Referral Details' : 'Review Exceptions'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      }
    >
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-3 text-[12.5px]">
        {isSponsor ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Sponsor ID</span>
              <span className="font-black text-slate-900">{previewModal.data.id}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Sponsor Name</span>
              <span className="font-bold text-slate-900">{previewModal.data.name}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Direct Referrals (Level 1)</span>
              <span className="font-black text-indigo-700">{previewModal.data.direct}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Level 2 Members</span>
              <span className="font-bold text-slate-900">{previewModal.data.level2}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Activated Referrals</span>
              <span className="font-bold text-slate-900">{previewModal.data.activated}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Activation Rate</span>
              <span className="font-black text-emerald-600">{previewModal.data.rate}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Registration Date</span>
              <span className="font-semibold text-slate-700">{previewModal.data.period}</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Issue Type</span>
              <span className="font-black text-slate-900">{previewModal.data.issueType}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Flagged Count</span>
              <span className="font-black text-rose-600">{previewModal.data.count} cases</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Priority</span>
              <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold">
                {previewModal.data.severity}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <span className="text-slate-500 font-medium block mb-1">Description</span>
              <p className="text-slate-700 font-medium leading-relaxed">
                {previewModal.data.description}
              </p>
            </div>
          </>
        )}
      </div>
    </ModalShell>
  );
}

export default ReferralAnalyticsPreviewModal;
