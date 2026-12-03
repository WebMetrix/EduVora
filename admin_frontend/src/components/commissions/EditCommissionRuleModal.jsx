import React from 'react';
import { Percent } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function EditCommissionRuleModal({
  editingRule,
  onChangeRule,
  onClose,
  onSave,
}) {
  if (!editingRule) return null;

  return (
    <ModalShell
      isOpen={Boolean(editingRule)}
      onClose={onClose}
      onSubmit={onSave}
      icon={Percent}
      title={`Edit ${editingRule.pkg}`}
      subtitle="Adjust L1/L2 percentage splits and holding window"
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
            type="submit"
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold cursor-pointer"
          >
            Save Changes
          </button>
        </div>
      }
    >
      <div className="space-y-3 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-[12px] font-bold text-slate-700">
            Level 1 Rate (%)
            <input
              type="number"
              min="1"
              max="50"
              value={editingRule.l1Rate}
              onChange={(e) =>
                onChangeRule({ ...editingRule, l1Rate: Number(e.target.value) })
              }
              className="h-9.5 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 text-[13px]"
            />
          </label>
          <label className="flex flex-col gap-1 text-[12px] font-bold text-slate-700">
            Level 2 Rate (%)
            <input
              type="number"
              min="0"
              max="30"
              value={editingRule.l2Rate}
              onChange={(e) =>
                onChangeRule({ ...editingRule, l2Rate: Number(e.target.value) })
              }
              className="h-9.5 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 text-[13px]"
            />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-[12px] font-bold text-slate-700">
          Hold Window (Days)
          <input
            type="number"
            min="0"
            max="30"
            value={editingRule.holdDays}
            onChange={(e) =>
              onChangeRule({ ...editingRule, holdDays: Number(e.target.value) })
            }
            className="h-9.5 px-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 text-[13px]"
          />
        </label>
      </div>
    </ModalShell>
  );
}

export default EditCommissionRuleModal;
