import React from 'react';
import { Users, ShoppingCart, Coins, Share2 } from 'lucide-react';

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');
const formatINR = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;

export default function ReportStatsCards({ kpis = {} }) {
  const compareLabel = kpis.compareLabel || 'all time total';

  const cards = [
    {
      id: 'total-users',
      title: 'Total Users',
      value: formatInt(kpis.totalUsers ?? 0),
      growth: Number(kpis.usersGrowthPct ?? 0),
      sublabel: compareLabel,
      icon: Users,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'total-orders',
      title: 'Total Orders',
      value: formatInt(kpis.totalOrders ?? 0),
      growth: Number(kpis.ordersGrowthPct ?? 0),
      sublabel: compareLabel,
      icon: ShoppingCart,
      iconBg: 'bg-violet-50',
      iconColor: 'text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
    {
      id: 'total-revenue',
      title: 'Total Revenue',
      value: formatINR(kpis.totalRevenue ?? 0),
      growth: Number(kpis.revenueGrowthPct ?? 0),
      sublabel: compareLabel,
      icon: Coins,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'total-referrals',
      title: 'Total Referrals',
      value: formatInt(kpis.totalReferrals ?? 0),
      growth: Number(kpis.referralsGrowthPct ?? 0),
      sublabel: compareLabel,
      icon: Share2,
      iconBg: 'bg-purple-50',
      iconColor: 'text-purple-600',
      flareColor: 'bg-purple-400/12',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
      {cards.map((card) => {
        const Icon = card.icon;
        const isNegative = card.growth < 0;
        const growthCls = isNegative ? 'text-rose-600' : 'text-emerald-600';
        const growthArrow = isNegative ? '↓' : '↑';
        const growthSign = card.growth > 0 ? '+' : '';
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

              <div className="flex items-end justify-between gap-2 mt-0.5 flex-wrap">
                <h3 className="text-[19px] sm:text-[21px] font-black text-slate-900 tracking-tight leading-tight group-hover:text-indigo-950 transition-colors tabular-nums">
                  {card.value}
                </h3>

                <div className="text-right leading-tight shrink-0">
                  <span className={`block text-[11.5px] font-extrabold tabular-nums ${growthCls}`}>
                    {growthArrow} {growthSign}
                    {card.growth.toFixed(1)}%
                  </span>
                  {card.sublabel && (
                    <span className="block text-[10px] font-medium text-slate-400 whitespace-nowrap">
                      {card.sublabel}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
