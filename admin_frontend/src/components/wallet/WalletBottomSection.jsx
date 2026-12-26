import React from 'react';
import { List, ArrowRight, Lightbulb, CheckCircle2 } from 'lucide-react';

const formatINR = (num) =>
  `₹ ${Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const STATUS_BADGES = {
  Success: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    dot: 'bg-emerald-500',
  },
  Pending: {
    pill: 'bg-amber-50 text-amber-700 border-amber-200/70',
    dot: 'bg-amber-500',
  },
  Failed: {
    pill: 'bg-rose-50 text-rose-700 border-rose-200/70',
    dot: 'bg-rose-500',
  },
};

export default function WalletBottomSection({
  recentTransactions = [],
  insights = [],
  onViewAll,
  onSelectTransaction,
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
      {/* Left: Recent Wallet Transactions */}
      <div className="lg:col-span-8 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-400/8 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-all duration-700" />

        {/* Card Header */}
        <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <List className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
              Recent Wallet Transactions
            </h3>
          </div>

          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-[12px] sm:text-[12.5px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer transition-colors shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Desktop Table */}
        <div className="relative z-10 hidden md:block flex-1 overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-[12px]">
            <thead>
              <tr className="h-[44px] border-b border-slate-200/60 text-slate-400 font-bold bg-slate-50/50">
                <th className="py-2.5 pl-4 sm:pl-5 pr-2 whitespace-nowrap font-semibold">Date &amp; Time</th>
                <th className="py-2.5 px-2 whitespace-nowrap font-semibold">Member ID</th>
                <th className="py-2.5 px-2 whitespace-nowrap font-semibold">Transaction Type</th>
                <th className="py-2.5 px-2 whitespace-nowrap font-semibold">Amount</th>
                <th className="py-2.5 px-2 whitespace-nowrap font-semibold">Balance After</th>
                <th className="py-2.5 pl-2 pr-4 sm:pr-5 whitespace-nowrap font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/30">
              {recentTransactions.length > 0 ? (
                recentTransactions.map((txn) => {
                  const statusCfg = STATUS_BADGES[txn.status] || STATUS_BADGES.Success;
                  return (
                    <tr
                      key={txn.id}
                      onClick={() => onSelectTransaction?.(txn)}
                      className="group/row border-b border-indigo-100/30 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer"
                    >
                      <td className="py-3 pl-4 sm:pl-5 pr-2 font-medium text-slate-700 whitespace-nowrap">
                        {txn.dateTime}
                      </td>
                      <td className="py-3 px-2 font-extrabold text-slate-900 whitespace-nowrap group-hover/row:text-indigo-600 transition-colors">
                        {txn.memberId}
                      </td>
                      <td className="py-3 px-2 font-semibold text-slate-700 whitespace-nowrap">
                        {txn.transactionType}
                      </td>
                      <td
                        className={`py-3 px-2 font-bold whitespace-nowrap tabular-nums ${
                          txn.isCredit ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                      >
                        {txn.isCredit ? '+ ' : '- '}
                        {formatINR(txn.amount)}
                      </td>
                      <td className="py-3 px-2 font-bold text-slate-800 whitespace-nowrap tabular-nums">
                        {formatINR(txn.balanceAfter)}
                      </td>
                      <td className="py-3 pl-2 pr-4 sm:pr-5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusCfg.pill}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                          <span>{txn.status}</span>
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">
                    No recent wallet transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="relative z-10 md:hidden p-3.5 space-y-3">
          {recentTransactions.length > 0 ? (
            recentTransactions.map((txn) => {
              const statusCfg = STATUS_BADGES[txn.status] || STATUS_BADGES.Success;
              return (
                <div
                  key={txn.id}
                  onClick={() => onSelectTransaction?.(txn)}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white/90 shadow-2xs space-y-2.5 hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-extrabold text-slate-900 truncate">
                        {txn.memberId}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-600 truncate">
                        {txn.transactionType}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 ${statusCfg.pill}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                      <span>{txn.status}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[12px] pt-1 border-t border-slate-200/60">
                    <span
                      className={`font-bold tabular-nums ${
                        txn.isCredit ? 'text-emerald-600' : 'text-rose-500'
                      }`}
                    >
                      {txn.isCredit ? '+ ' : '- '}
                      {formatINR(txn.amount)}
                    </span>
                    <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                      Bal: {formatINR(txn.balanceAfter)}
                    </span>
                  </div>

                  <p className="text-[10.5px] text-slate-400 font-medium">{txn.dateTime}</p>
                </div>
              );
            })
          ) : (
            <div className="py-6 text-center text-[12px] font-semibold text-slate-400">
              No recent wallet transactions found.
            </div>
          )}
        </div>
      </div>

      {/* Right: Key Insights */}
      <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col w-full h-full">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        <div className="relative z-10 flex items-center gap-2.5 pb-3 border-b border-slate-100 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <Lightbulb className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
            Key Insights
          </h3>
        </div>

        <ul className="relative z-10 flex-1 flex flex-col justify-between gap-2.5 pt-3.5">
          {insights.length > 0 ? (
            insights.map((text, idx) => (
              <li
                key={idx}
                className="group/item flex items-start gap-2.5 p-2 -mx-2 rounded-xl hover:bg-slate-50/80 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5 group-hover/item:scale-110 transition-transform" />
                <span className="text-[12px] sm:text-[12.5px] font-medium text-slate-700 group-hover/item:text-slate-900 transition-colors leading-relaxed">
                  {text}
                </span>
              </li>
            ))
          ) : (
            <li className="py-8 text-center text-[12px] font-semibold text-slate-400">
              Insights will populate once wallet activity is recorded.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
