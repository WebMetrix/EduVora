import React from 'react';
import { Wallet, Coins, CheckCircle2, Clock, XCircle, RotateCcw } from 'lucide-react';

const formatINR = (num) => `₹${Math.round(Number(num || 0)).toLocaleString('en-IN')}`;
const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');

export default function PaymentStatsCards({ kpis = {} }) {
  const deltas = kpis.deltas || {};

  const cards = [
    {
      id: 'total-txns',
      title: 'Total Transactions',
      value: formatInt(kpis.totalTransactions),
      delta: deltas.totalTransactions?.label || null,
      deltaPositive: deltas.totalTransactions?.positive ?? true,
      subtitle: 'All recorded checkouts',
      icon: Wallet,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'total-amount',
      title: 'Total Payment Amount',
      value: formatINR(kpis.totalPaymentAmount),
      delta: deltas.totalPaymentAmount?.label || null,
      deltaPositive: deltas.totalPaymentAmount?.positive ?? true,
      subtitle: 'Confirmed gateway volume',
      icon: Coins,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'success',
      title: 'Successful Payments',
      value: formatInt(kpis.successfulCount),
      subPct: `(${kpis.successfulPct || '0.0%'})`,
      delta: deltas.successfulCount?.label || null,
      deltaPositive: deltas.successfulCount?.positive ?? true,
      subtitle: 'Completed settlements',
      icon: CheckCircle2,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'pending',
      title: 'Pending Payments',
      value: formatInt(kpis.pendingCount),
      subPct: `(${kpis.pendingPct || '0.0%'})`,
      delta: deltas.pendingCount?.label || null,
      deltaPositive: deltas.pendingCount?.positive ?? false,
      subtitle: 'Awaiting gateway confirmation',
      icon: Clock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'failed',
      title: 'Failed Payments',
      value: formatInt(kpis.failedCount),
      subPct: `(${kpis.failedPct || '0.0%'})`,
      delta: deltas.failedCount?.label || null,
      deltaPositive: deltas.failedCount?.positive ?? false,
      subtitle: 'Declined or abandoned',
      icon: XCircle,
      iconBg: 'bg-rose-50',
      iconColor: 'text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
    {
      id: 'refunded',
      title: 'Refunded Amount',
      value: formatINR(kpis.refundedAmount),
      subtitle: `(${formatInt(kpis.refundedCount)} Transactions)`,
      icon: RotateCcw,
      iconBg: 'bg-sky-50',
      iconColor: 'text-sky-600',
      flareColor: 'bg-sky-400/12',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-3 items-stretch">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-start gap-3 h-full"
          >
            <div
              className={`absolute top-0 right-0 w-44 h-44 ${card.flareColor} rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
            />

            <div
              className={`relative z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 mt-0.5`}
            >
              <Icon className="w-5 h-5 transition-transform duration-300 group-hover:rotate-3" />
            </div>

            <div className="relative z-10 flex-1 min-w-0">
              <span className="block text-[11px] sm:text-[11.5px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                {card.title}
              </span>

              <div className="flex items-baseline gap-1 mt-0.5 flex-wrap">
                <h3 className="text-[17px] sm:text-[19px] font-black text-slate-900 tracking-tight leading-tight whitespace-nowrap group-hover:text-indigo-950 transition-colors">
                  {card.value}
                </h3>
                {card.subPct && (
                  <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
                    {card.subPct}
                  </span>
                )}
              </div>

              {card.delta ? (
                <p
                  className={`text-[10.5px] font-bold mt-1 leading-tight ${
                    card.deltaPositive ? 'text-emerald-600' : 'text-rose-500'
                  }`}
                >
                  {card.delta}
                </p>
              ) : (
                <p className="text-[10.5px] font-medium text-slate-400 mt-1 leading-tight">
                  {card.subtitle}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
