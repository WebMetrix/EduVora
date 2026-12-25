import React from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export default function DeleteAchievementRuleModal({ rule, onClose, onConfirm }) {
  return (
    <ModalShell
      isOpen={Boolean(rule)}
      onClose={onClose}
      title="Delete Achievement Rule"
      subtitle="Confirm permanent removal of this achievement rule"
      icon={Trash2}
      iconBoxTone="bg-rose-50 border-rose-100 text-rose-600"
      borderTone="border-rose-200/80"
      size="compact"
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-600 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm?.(rule);
              onClose?.();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-bold shadow-sm shadow-rose-600/20 cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Rule</span>
          </button>
        </div>
      }
    >
      {rule && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-1">
            <p className="text-[14px] font-black text-slate-900">{rule.name}</p>
            <p className="text-[11.5px] font-semibold text-slate-500">
              {rule.type} • {rule.criteriaText} • {rule.reward}
            </p>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/90 border border-amber-200/80 text-amber-800 text-[11.5px] font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Deleting <strong>{rule.name}</strong> stops automated milestone triggers for this
              rule. You can recreate it anytime via Add Rule.
            </span>
          </div>
        </div>
      )}
    </ModalShell>
  );
}
