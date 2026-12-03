import React from 'react';
import { AlertTriangle } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function DisputeCommissionModal({
  target,
  reason,
  error,
  onReasonChange,
  onClose,
  onSubmit,
}) {
  if (!target) return null;

  return (
    <ModalShell
      isOpen={Boolean(target)}
      onClose={onClose}
      onSubmit={onSubmit}
      icon={AlertTriangle}
      iconBoxTone="bg-rose-50 border-rose-100 text-rose-600"
      borderTone="border-rose-100"
      title="Mark as Disputed / Flagged"
      subtitle={`Target: ${target.label}`}
      size="compact"
      zIndexClass="z-[10030]"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold cursor-pointer hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-bold cursor-pointer"
          >
            Confirm Flag
          </button>
        </div>
      }
    >
      <div>
        <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
          Dispute / Audit Reason <span className="text-rose-500">*</span>
        </label>
        <textarea
          rows={3}
          value={reason}
          onChange={(e) => onReasonChange?.(e.target.value)}
          placeholder="Specify calculation mismatch, sponsor eligibility issue, or fraud indicator..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-[12.5px] focus:outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-500/15 resize-none"
        />
        {error && <p className="text-[11.5px] font-bold text-rose-600 mt-1">{error}</p>}
      </div>
    </ModalShell>
  );
}

export default DisputeCommissionModal;
