import React from 'react';
import {
  SlidersHorizontal,
  User,
  Calendar,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import ModalShell from '../common/ModalShell';

const formatINR = (num) =>
  `₹ ${Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function WalletAdjustmentDetailsModal({
  adjustment,
  onClose,
  onMarkCompleted,
}) {
  if (!adjustment) return null;

  const isCredit = adjustment.adjustmentType === 'Credit';
  const isPending = adjustment.status === 'Pending';

  return (
    <ModalShell
      isOpen={Boolean(adjustment)}
      onClose={onClose}
      title="Wallet Adjustment Details"
      subtitle={adjustment.adjustmentId}
      icon={SlidersHorizontal}
      size="standard"
      zIndexClass="z-[10000]"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12.5px] font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
          {isPending && onMarkCompleted && (
            <button
              type="button"
              onClick={() => {
                onMarkCompleted(adjustment.adjustmentId);
                onClose?.();
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[12.5px] font-bold transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark Completed</span>
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-3.5">
        {/* Highlight Banner */}
        <div
          className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
            isCredit
              ? 'bg-emerald-50/60 border-emerald-200/70'
              : 'bg-rose-50/60 border-rose-200/70'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isCredit
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-rose-100 text-rose-600'
              }`}
            >
              {isCredit ? (
                <ArrowDownRight className="w-5 h-5" />
              ) : (
                <ArrowUpRight className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {adjustment.adjustmentType} Adjustment
              </p>
              <p
                className={`text-[19px] sm:text-[20px] font-black tabular-nums ${
                  isCredit ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {isCredit ? '+ ' : '- '}
                {formatINR(adjustment.amount)}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border shadow-2xs shrink-0 ${
              isPending
                ? 'bg-amber-50 border-amber-200 text-amber-700'
                : 'bg-white border-emerald-200 text-emerald-700'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isPending ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
            {adjustment.status}
          </span>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <User className="w-3.5 h-3.5" />
              <span>Member</span>
            </div>
            <p className="text-[13px] font-extrabold text-slate-900 mt-1">
              {adjustment.memberName} ({adjustment.memberId})
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" />
              <span>Adjusted On</span>
            </div>
            <p className="text-[13px] font-bold text-slate-800 mt-1">{adjustment.adjustedOn}</p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Wallet Source</span>
            </div>
            <p className="text-[13px] font-bold text-indigo-700 mt-1">
              {adjustment.walletSource}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <User className="w-3.5 h-3.5" />
              <span>Adjusted By</span>
            </div>
            <p className="text-[13px] font-bold text-slate-800 mt-1">{adjustment.adjustedBy}</p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3 sm:col-span-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <FileText className="w-3.5 h-3.5" />
              <span>Reason / Remarks</span>
            </div>
            <p className="text-[13px] font-semibold text-slate-800 mt-1">{adjustment.reason}</p>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
