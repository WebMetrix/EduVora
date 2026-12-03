import React from 'react';
import { ShieldCheck } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function CommissionTransactionDetailsModal({
  transaction,
  onClose,
  onVerifySingle,
}) {
  if (!transaction) return null;

  return (
    <ModalShell
      isOpen={Boolean(transaction)}
      onClose={onClose}
      icon={ShieldCheck}
      title="Commission Transaction Details"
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
          {transaction.status === 'Pending' && (
            <button
              type="button"
              onClick={() => onVerifySingle?.(transaction.id)}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[12.5px] font-bold cursor-pointer"
            >
              Verify &amp; Mark Paid
            </button>
          )}
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
        <div>
          <p className="text-slate-400 font-medium">Beneficiary Member</p>
          <p className="font-bold text-slate-900">{transaction.memberName}</p>
          <p className="text-[11px] text-slate-500">{transaction.userId}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Referred Buyer / Sponsor</p>
          <p className="font-bold text-slate-900">{transaction.sponsorName}</p>
          <p className="text-[11px] text-slate-500">{transaction.sponsorId}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Purchase Order</p>
          <p className="font-bold text-slate-900">{transaction.orderId}</p>
          <p className="text-[11px] text-slate-500">{transaction.pkg}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Commission ({transaction.level})</p>
          <p className="font-black text-emerald-700 text-[15px]">{transaction.amount}</p>
        </div>
        <div className="sm:col-span-2 pt-2 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
          <span className="text-slate-500">Credited On: {transaction.creditedOn}</span>
          <span className="font-bold text-slate-800">Status: {transaction.status}</span>
        </div>
      </div>
    </ModalShell>
  );
}

export default CommissionTransactionDetailsModal;
