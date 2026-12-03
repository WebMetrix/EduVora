import React from 'react';
import { AlertTriangle } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function DeleteCommissionRuleModal({ target, onClose, onConfirm }) {
  if (!target) return null;

  return (
    <ModalShell
      isOpen={Boolean(target)}
      onClose={onClose}
      icon={AlertTriangle}
      iconBoxTone="bg-rose-50 border-rose-100 text-rose-600"
      borderTone="border-rose-100"
      title="Delete Commission Rule"
      subtitle="Confirm removal"
      size="compact"
      zIndexClass="z-[10020]"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12.5px] font-bold cursor-pointer hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12.5px] font-bold cursor-pointer"
          >
            Delete Rule
          </button>
        </div>
      }
    >
      <p className="text-[12.5px] text-slate-600 py-1 leading-relaxed">
        Are you sure you want to delete{' '}
        <span className="font-bold text-slate-900">{target.name}</span>? This action removes the
        rule from future commission calculations.
      </p>
    </ModalShell>
  );
}

export default DeleteCommissionRuleModal;
