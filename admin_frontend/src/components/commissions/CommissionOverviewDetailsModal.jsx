import React from 'react';
import { Shield } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function CommissionOverviewDetailsModal({ transaction, onClose, onViewAll }) {
  if (!transaction) return null;

  return (
    <ModalShell
      isOpen={Boolean(transaction)}
      onClose={onClose}
      icon={Shield}
      title="Commission Details"
      subtitle={transaction.id}
      size="standard"
      zIndexClass="z-[10020]"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12.5px] font-bold cursor-pointer hover:bg-slate-50 transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onViewAll?.();
            }}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold cursor-pointer transition-colors"
          >
            Open in Transactions
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
        <div>
          <p className="text-slate-400 font-medium">Member</p>
          <p className="font-bold text-slate-900">{transaction.memberName}</p>
          <p className="text-[11px] text-slate-500">{transaction.member}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Source Order</p>
          <p className="font-bold text-slate-900">{transaction.sourceOrder}</p>
          <p className="text-[11px] text-slate-500">{transaction.pkg}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Commission Level</p>
          <p className="font-bold text-indigo-700">{transaction.level}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Amount</p>
          <p className="font-black text-emerald-700 text-[15px]">{transaction.amount}</p>
        </div>
        <div className="sm:col-span-2 pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11.5px]">
          <span className="text-slate-500">Recorded At</span>
          <span className="font-semibold text-slate-800">{transaction.dateTime}</span>
        </div>
      </div>
    </ModalShell>
  );
}

export default CommissionOverviewDetailsModal;
