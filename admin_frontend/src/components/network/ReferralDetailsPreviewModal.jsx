import React from 'react';
import { UserCheck, Eye } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function ReferralDetailsPreviewModal({ previewModal, onClose }) {
  if (!previewModal) return null;
  const isMember = previewModal.kind === 'member';

  return (
    <ModalShell
      isOpen={Boolean(previewModal)}
      onClose={onClose}
      icon={isMember ? UserCheck : Eye}
      title={isMember ? 'Referred Member Details' : 'Commission Record'}
      size="compact"
      zIndexClass="z-[10000]"
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold shadow-2xs transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-3 text-[12.5px]">
        {isMember ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">User ID</span>
              <span className="font-black text-slate-900">{previewModal.data.id}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Name</span>
              <span className="font-bold text-slate-900">{previewModal.data.name}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Email</span>
              <span className="font-semibold text-slate-800 truncate">
                {previewModal.data.email || '-'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Mobile</span>
              <span className="font-semibold text-slate-800">
                {previewModal.data.mobile || '-'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Package</span>
              <span className="font-bold text-indigo-700">{previewModal.data.package}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Registration Date</span>
              <span className="font-semibold text-slate-800">{previewModal.data.date}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Account Status</span>
              <span className="font-bold text-emerald-700">{previewModal.data.status}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">KYC Status</span>
              <span className="font-bold text-slate-900">{previewModal.data.kycStatus}</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Commission ID</span>
              <span className="font-black text-slate-900">{previewModal.data.id}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Date</span>
              <span className="font-semibold text-slate-800">{previewModal.data.date}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Type</span>
              <span className="font-bold text-slate-800">{previewModal.data.type}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">From User</span>
              <span className="font-bold text-slate-900">{previewModal.data.fromUser}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Tier Level</span>
              <span className="font-bold text-indigo-700">
                Level {previewModal.data.level}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Amount</span>
              <span className="font-black text-emerald-600 text-[14px]">
                {previewModal.data.amount}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 font-medium">Status</span>
              <span className="font-bold text-slate-900">{previewModal.data.status}</span>
            </div>
          </>
        )}
      </div>
    </ModalShell>
  );
}

export default ReferralDetailsPreviewModal;
