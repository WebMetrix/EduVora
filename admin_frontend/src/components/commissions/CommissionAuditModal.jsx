import React from 'react';
import { ShieldCheck } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function CommissionAuditModal({
  row,
  onClose,
  onMarkCorrect,
  onMarkDisputed,
}) {
  if (!row) return null;

  return (
    <ModalShell
      isOpen={Boolean(row)}
      onClose={onClose}
      icon={ShieldCheck}
      title="Commission Calculation Audit"
      subtitle={row.id}
      size="standard"
      zIndexClass="z-[10020]"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold cursor-pointer hover:bg-slate-50"
          >
            Close
          </button>
          {row.status !== 'Flagged' && (
            <button
              type="button"
              onClick={() => onMarkDisputed?.(row)}
              className="w-full sm:w-auto px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[12px] font-bold cursor-pointer"
            >
              Mark as Disputed
            </button>
          )}
          {row.status !== 'Verified' && (
            <button
              type="button"
              onClick={() => onMarkCorrect?.(row)}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-bold cursor-pointer"
            >
              Mark as Correct
            </button>
          )}
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
        <div>
          <p className="text-slate-400 font-medium">Buyer (Member)</p>
          <p className="font-bold text-slate-900">{row.buyerName}</p>
          <p className="text-[11px] text-slate-500">{row.buyerId}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Sponsor Beneficiary</p>
          <p className="font-bold text-slate-900">{row.sponsorName}</p>
          <p className="text-[11px] text-slate-500">{row.sponsorId}</p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Order &amp; Tier</p>
          <p className="font-bold text-slate-900">{row.orderId}</p>
          <p className="text-[11px] text-slate-500">
            {row.pkg} · {row.level}
          </p>
        </div>
        <div>
          <p className="text-slate-400 font-medium">Credited vs Calculated</p>
          <p className="font-black text-slate-900">
            {row.commission} / <span className="text-emerald-700">{row.calculated}</span>
          </p>
          <p className="text-[11px] font-semibold text-emerald-600">Exact formula match</p>
        </div>
        <div className="sm:col-span-2 pt-2 border-t border-slate-200/70">
          <p className="text-slate-400 font-medium mb-0.5">Verification Notes</p>
          <p className="font-semibold text-slate-800">{row.notes}</p>
        </div>
      </div>
    </ModalShell>
  );
}

export default CommissionAuditModal;
