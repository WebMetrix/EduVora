import React from 'react';
import { BarChart3, ShoppingCart, CheckCircle2, Clock, XCircle, RotateCcw } from 'lucide-react';

export default function OrderStatsCards({ stats }) {
  const fmt = (val) => Number(val ?? 0).toLocaleString('en-IN');

  const cards = [
    {
      id: 'total',
      label: 'Total',
      value: fmt(stats?.total),
      icon: ShoppingCart,
      cardBg: 'from-white to-indigo-50/60',
      borderColor: 'border-indigo-100/80',
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'completed',
      label: 'Successful',
      value: fmt(stats?.completed),
      icon: CheckCircle2,
      cardBg: 'from-white to-emerald-50/65',
      borderColor: 'border-emerald-100/90',
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'pending',
      label: 'Pending',
      value: fmt(stats?.pending),
      icon: Clock,
      cardBg: 'from-white to-amber-50/65',
      borderColor: 'border-amber-100/90',
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'failed',
      label: 'Failed',
      value: fmt(stats?.failed),
      icon: XCircle,
      cardBg: 'from-white to-rose-50/65',
      borderColor: 'border-rose-100/90',
      iconBg: 'bg-rose-50',
      iconColor: 'text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
    {
      id: 'refunded',
      label: 'Refunded',
      value: fmt(stats?.refunded),
      icon: RotateCcw,
      cardBg: 'from-white to-sky-50/65',
      borderColor: 'border-sky-100/90',
      iconBg: 'bg-sky-50',
      iconColor: 'text-sky-600',
      flareColor: 'bg-sky-400/12',
    },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 2xl:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-indigo-200/80 transition-all duration-300">
      <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-400/8 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />

      {/* Outer Section Header */}
      <div className="relative z-10 flex items-center gap-2.5 mb-3 sm:mb-3.5">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
          <BarChart3 className="w-4 h-4 stroke-[2.2]" />
        </div>
        <h2 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
          Order Statistics
        </h2>
      </div>

      {/* 5 Stat Cards Mounted on Top of the Outer Card */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-3.5 items-stretch">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className={`relative overflow-hidden rounded-2xl bg-linear-to-br ${card.cardBg} border ${card.borderColor} p-3.5 sm:p-4 shadow-[0_4px_16px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgb(99,102,241,0.14)] hover:border-indigo-300 hover:-translate-y-0.5 transition-all duration-300 group flex items-center gap-3 h-full`}
            >
              {/* Decorative hover gradient flare */}
              <div
                className={`absolute top-0 right-0 w-40 h-40 ${card.flareColor} rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />

              {/* Left Icon Logo */}
              <div
                className={`relative z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300`}
              >
                <Icon className="w-5 h-5 sm:w-5.5 sm:h-5.5 transition-transform duration-300 group-hover:rotate-3" />
              </div>

              {/* Right Column: Single-Word Label + Value */}
              <div className="relative z-10 flex-1 min-w-0">
                <p className="text-[12px] sm:text-[12.5px] font-semibold text-slate-500 leading-tight tracking-tight group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3 className="text-[21px] sm:text-[23px] font-black text-slate-900 tracking-tight leading-none mt-1 group-hover:text-indigo-950 transition-colors tabular-nums">
                  {card.value}
                </h3>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
