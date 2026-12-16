import React from 'react';
import {
  FileText,
  User,
  Calendar,
  ShieldCheck,
  Hash,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
} from 'lucide-react';
import ModalShell from '../common/ModalShell';

const formatINR = (num) =>
  `₹ ${Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export default function WalletAuditDetailsModal({ log, onClose }) {
  if (!log) return null;

  const isCredit = log.actionType === 'Credit';

  return (
    <ModalShell
      isOpen={Boolean(log)}
      onClose={onClose}
      title="Wallet Audit Log Details"
      subtitle={log.logId}
      icon={FileText}
      size="standard"
      zIndexClass="z-[10000]"
      footer={
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12.5px] font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="space-y-3.5">
        {/* Highlight Amount Box */}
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
                {log.actionType} Action
              </p>
              <p
                className={`text-[19px] sm:text-[20px] font-black tabular-nums ${
                  isCredit ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {isCredit ? '+ ' : '- '}
                {formatINR(log.amount)}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border bg-white border-indigo-200/80 text-indigo-700 shadow-2xs shrink-0">
            {log.walletSource}
          </span>
        </div>

        {/* Balance Transition Card */}
        <div className="rounded-2xl border border-indigo-100/80 bg-white p-3.5 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Balance Impact
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-11 gap-2 items-center">
            <div className="sm:col-span-5 rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2">
              <span className="text-[10.5px] font-semibold text-slate-500 block">
                Balance Before
              </span>
              <span className="text-[14px] font-black text-slate-800 tabular-nums">
                {formatINR(log.balanceBefore)}
              </span>
            </div>

            <div className="sm:col-span-1 flex items-center justify-center text-indigo-500">
              <ArrowRight className="w-4 h-4 rotate-90 sm:rotate-0" />
            </div>

            <div className="sm:col-span-5 rounded-xl bg-indigo-50/60 border border-indigo-200/70 px-3 py-2">
              <span className="text-[10.5px] font-semibold text-indigo-600 block">
                Balance After
              </span>
              <span className="text-[14px] font-black text-indigo-950 tabular-nums">
                {formatINR(log.balanceAfter)}
              </span>
            </div>
          </div>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <User className="w-3.5 h-3.5" />
              <span>Member</span>
            </div>
            <p className="text-[13px] font-extrabold text-slate-900 mt-1">
              {log.memberName} ({log.memberId})
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" />
              <span>Date &amp; Time</span>
            </div>
            <p className="text-[13px] font-bold text-slate-800 mt-1">{log.dateTime}</p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Performed By</span>
            </div>
            <p className="text-[13px] font-bold text-slate-800 mt-1">{log.performedBy}</p>
          </div>

          {log.adjustmentId && (
            <div className="rounded-xl border border-slate-200/80 bg-white p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <Hash className="w-3.5 h-3.5" />
                <span>Reference / Adjustment ID</span>
              </div>
              <p className="text-[13px] font-bold text-indigo-700 mt-1">{log.adjustmentId}</p>
            </div>
          )}

          <div className="rounded-xl border border-slate-200/80 bg-white p-3 sm:col-span-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <FileText className="w-3.5 h-3.5" />
              <span>Remarks</span>
            </div>
            <p className="text-[13px] font-semibold text-slate-800 mt-1">{log.remarks}</p>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
