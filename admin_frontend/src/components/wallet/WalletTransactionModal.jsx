import React from 'react';
import { Wallet, Calendar, User, ArrowUpRight, ArrowDownRight, ShieldCheck, Package, FileText, Pause } from 'lucide-react';
import ModalShell from '../common/ModalShell';

const formatINR = (num) =>
  `₹ ${Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const STATUS_BADGES = {
  Success: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  'On Hold': 'bg-amber-50 border-amber-200 text-amber-700',
  Reversed: 'bg-rose-50 border-rose-200 text-rose-700',
};

export default function WalletTransactionModal({ transaction, onClose }) {
  if (!transaction) return null;

  const txnRef = transaction.txnId || transaction.id;
  const isHold = transaction.isHold || transaction.transactionType === 'Hold';
  const signPrefix = transaction.sign !== undefined ? (transaction.sign ? `${transaction.sign} ` : '') : transaction.isCredit ? '+ ' : '- ';
  const statusCls = STATUS_BADGES[transaction.status] || STATUS_BADGES.Success;

  return (
    <ModalShell
      isOpen={Boolean(transaction)}
      onClose={onClose}
      title="Wallet Transaction Details"
      subtitle={txnRef}
      icon={Wallet}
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
            isHold
              ? 'bg-amber-50/60 border-amber-200/70'
              : transaction.isCredit
              ? 'bg-emerald-50/60 border-emerald-200/70'
              : 'bg-rose-50/60 border-rose-200/70'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isHold
                  ? 'bg-amber-100 text-amber-700'
                  : transaction.isCredit
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-rose-100 text-rose-600'
              }`}
            >
              {isHold ? (
                <Pause className="w-5 h-5" />
              ) : transaction.isCredit ? (
                <ArrowDownRight className="w-5 h-5" />
              ) : (
                <ArrowUpRight className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {transaction.transactionType}
              </p>
              <p
                className={`text-[19px] sm:text-[20px] font-black tabular-nums ${
                  isHold
                    ? 'text-slate-800'
                    : transaction.isCredit
                    ? 'text-emerald-700'
                    : 'text-rose-600'
                }`}
              >
                {signPrefix}
                {formatINR(transaction.amount)}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border shadow-2xs shrink-0 ${statusCls}`}
          >
            {transaction.status}
          </span>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <User className="w-3.5 h-3.5" />
              <span>Member</span>
            </div>
            <p className="text-[13.5px] font-extrabold text-slate-900 mt-1">
              {transaction.memberName ? `${transaction.memberName} (${transaction.memberId})` : transaction.memberId}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" />
              <span>Date &amp; Time</span>
            </div>
            <p className="text-[13.5px] font-bold text-slate-800 mt-1">{transaction.dateTime}</p>
          </div>

          {transaction.description && (
            <div className="rounded-xl border border-slate-200/80 bg-white p-3 sm:col-span-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5" />
                <span>Description</span>
              </div>
              <p className="text-[13px] font-semibold text-slate-800 mt-1">{transaction.description}</p>
            </div>
          )}

          {(transaction.packageName || transaction.source) && (
            <div className="rounded-xl border border-slate-200/80 bg-white p-3 sm:col-span-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-500">
                <Package className="w-3.5 h-3.5 text-indigo-600" />
                <span>Source / Package</span>
              </div>
              <span className="text-[12.5px] font-bold text-slate-800">
                {[transaction.source, transaction.packageName].filter(Boolean).join(' • ')}
              </span>
            </div>
          )}

          <div className="rounded-xl border border-slate-200/80 bg-white p-3 sm:col-span-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[12px] font-bold text-slate-600">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Closing Balance After Transaction</span>
            </div>
            <span className="text-[14.5px] font-black text-slate-900 tabular-nums">
              {formatINR(transaction.balanceAfter)}
            </span>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
