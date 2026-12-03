import React from 'react';
import { ShieldCheck } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function CommissionHistoryDetailsModal({ record, onClose }) {
  if (!record) return null;

  return (
    <ModalShell
      isOpen={Boolean(record)}
      onClose={onClose}
      icon={ShieldCheck}
      title="Commission History Details"
      subtitle={record.id}
      size="standard"
      zIndexClass="z-[10020]"
      footer={
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold cursor-pointer"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
        <div>
          <p className="text-slate-400 font-medium">Member</p>
          <p className="font-bold text-slate-900">{record.memberName}</p>
          <p className="text-[11px] text-slate-500">{record.userId}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Source Order</p>
          <p className="font-bold text-slate-900">{record.sourceOrder}</p>
          <p className="text-[11px] text-slate-500">{record.pkg}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Type &amp; Level</p>
          <p className="font-bold text-slate-900">
            {record.type} · {record.level}
          </p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Amount</p>
          <p
            className={`font-black text-[15px] ${
              record.negative ? 'text-rose-600' : 'text-emerald-700'
            }`}
          >
            {record.amount}
          </p>
        </div>
        <div className="sm:col-span-2 pt-2 border-t border-slate-200/70">
          <p className="text-slate-400 font-medium mb-0.5">Remarks</p>
          <p className="font-semibold text-slate-800">{record.remarks}</p>
        </div>
      </div>
    </ModalShell>
  );
}

export default CommissionHistoryDetailsModal;
