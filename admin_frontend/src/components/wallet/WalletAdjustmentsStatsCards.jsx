import React from 'react';
import { SlidersHorizontal, ArrowUp, ArrowDown, Coins } from 'lucide-react';

const formatINR = (num) =>
  `₹ ${Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');

export default function WalletAdjustmentsStatsCards({ summary = {} }) {
  const cards = [
    {
      id: 'total-adjustments',
      title: 'Total Adjustments',
      value: formatInt(summary.totalAdjustments ?? 3462),
      icon: SlidersHorizontal,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'total-credit-adjustments',
      title: 'Total Credit Adjustments',
      value: formatINR(summary.totalCreditAdjustments ?? 1876500),
      icon: ArrowUp,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'total-debit-adjustments',
      title: 'Total Debit Adjustments',
      value: formatINR(summary.totalDebitAdjustments ?? 492350),
      icon: ArrowDown,
      iconBg: 'bg-rose-50',
      iconColor: 'text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
    {
      id: 'net-adjustment',
      title: 'Net Adjustment',
      value: formatINR(summary.netAdjustment ?? 1384150),
      icon: Coins,
      iconBg: 'bg-teal-50',
      iconColor: 'text-teal-600',
      flareColor: 'bg-teal-400/12',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3 sm:gap-4 h-full"
          >
            {/* Decorative hover gradient flare */}
            <div
              className={`absolute top-0 right-0 w-48 h-48 ${card.flareColor} rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
            />

            {/* Icon Circle */}
            <div
              className={`relative z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300`}
            >
              <Icon className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300 group-hover:rotate-3" />
            </div>

            {/* Stats Body */}
            <div className="relative z-10 min-w-0 flex-1">
              <p className="text-[11.5px] sm:text-[12.5px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                {card.title}
              </p>
              <h3 className="text-[19px] sm:text-[22px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums truncate">
                {card.value}
              </h3>
            </div>
          </div>
        );
      })}
    </div>
  );
}
