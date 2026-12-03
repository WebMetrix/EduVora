import React from 'react';
import { ShieldCheck } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function CommissionTabTransactionModal({
  transaction,
  onClose,
  onUpdateStatus,
}) {
  if (!transaction) return null;

  return (
    <ModalShell
      isOpen={Boolean(transaction)}
      onClose={onClose}
      icon={ShieldCheck}
      title="Commission Entry Details"
      subtitle={transaction.id}
      size="standard"
      zIndexClass="z-[10020]"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12.5px] font-bold cursor-pointer hover:bg-slate-50"
          >
            Close
          </button>
          {transaction.status !== 'Flagged' && (
            <button
              type="button"
              onClick={() => onUpdateStatus?.(transaction.id, 'Flagged')}
              className="w-full sm:w-auto px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[12.5px] font-bold cursor-pointer"
            >
              Flag for Review
            </button>
          )}
          {transaction.status !== 'Verified' && (
            <button
              type="button"
              onClick={() => onUpdateStatus?.(transaction.id, 'Verified')}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[12.5px] font-bold cursor-pointer"
            >
              Approve &amp; Verify
            </button>
          )}
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
        <div>
          <p className="text-slate-400 font-medium">Beneficiary</p>
          <p className="font-bold text-slate-900">{transaction.member}</p>
          <p className="text-[11px] text-slate-500">{transaction.userId}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Referred Buyer</p>
          <p className="font-bold text-slate-900">{transaction.sourceUser}</p>
          <p className="text-[11px] text-slate-500">{transaction.orderId}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Tier &amp; Package</p>
          <p className="font-bold text-slate-900">
            {transaction.level} ({transaction.rate}) · {transaction.pkg}
          </p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Commission Amount</p>
          <p className="font-black text-emerald-700 text-[15px]">{transaction.amount}</p>
        </div>
      </div>
    </ModalShell>
  );
}

export default CommissionTabTransactionModal;
