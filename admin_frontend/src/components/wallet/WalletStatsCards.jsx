import React from 'react';
import { Wallet, Coins, PauseCircle, ArrowLeftRight } from 'lucide-react';

const formatINR = (num) =>
  `₹ ${Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');

const SparklineWave = ({ id, strokeColor, pathD, areaD }) => (
  <svg
    viewBox="0 0 110 42"
    fill="none"
    className="w-[74px] sm:w-[88px] h-[34px] sm:h-[38px] shrink-0 opacity-85 group-hover:scale-105 transition-transform duration-500"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={strokeColor} stopOpacity="0.24" />
        <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
      </linearGradient>
    </defs>
    <path d={areaD} fill={`url(#${id})`} />
    <path
      d={pathD}
      stroke={strokeColor}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function WalletStatsCards({ kpis = {} }) {
  const cards = [
    {
      id: 'total-wallet-balance',
      title: 'Total Wallet Balance',
      value: formatINR(kpis.totalBalance),
      changePct: Number(kpis.totalBalanceChangePct ?? 0),
      icon: Wallet,
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
      sparkColor: '#6366F1',
      sparkPath: 'M4 34 C 16 34, 22 21, 32 23 C 42 25, 48 31, 58 26 C 68 21, 76 10, 88 12 C 96 13, 102 18, 106 20',
      sparkArea: 'M4 34 C 16 34, 22 21, 32 23 C 42 25, 48 31, 58 26 C 68 21, 76 10, 88 12 C 96 13, 102 18, 106 20 L 106 42 L 4 42 Z',
    },
    {
      id: 'available-balance',
      title: 'Available Balance',
      value: formatINR(kpis.availableBalance),
      changePct: Number(kpis.availableBalanceChangePct ?? 0),
      icon: Coins,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
      sparkColor: '#10B981',
      sparkPath: 'M4 35 C 16 34, 24 27, 34 25 C 44 23, 52 29, 62 24 C 72 19, 80 12, 90 14 C 98 15, 102 11, 106 9',
      sparkArea: 'M4 35 C 16 34, 24 27, 34 25 C 44 23, 52 29, 62 24 C 72 19, 80 12, 90 14 C 98 15, 102 11, 106 9 L 106 42 L 4 42 Z',
    },
    {
      id: 'on-hold-balance',
      title: 'On Hold Balance',
      value: formatINR(kpis.onHoldBalance),
      changePct: Number(kpis.onHoldBalanceChangePct ?? 0),
      icon: PauseCircle,
      iconBg: 'bg-orange-50',
      iconColor: 'text-orange-500',
      flareColor: 'bg-orange-400/12',
      sparkColor: '#F97316',
      sparkPath: 'M4 33 C 15 33, 22 25, 32 27 C 42 29, 48 21, 58 23 C 68 25, 76 15, 88 12 C 97 10, 102 17, 106 20',
      sparkArea: 'M4 33 C 15 33, 22 25, 32 27 C 42 29, 48 21, 58 23 C 68 25, 76 15, 88 12 C 97 10, 102 17, 106 20 L 106 42 L 4 42 Z',
    },
    {
      id: 'total-transactions',
      title: 'Total Transactions',
      value: formatInt(kpis.totalTransactions),
      changePct: Number(kpis.transactionsChangePct ?? 0),
      icon: ArrowLeftRight,
      iconBg: 'bg-violet-50',
      iconColor: 'text-violet-600',
      flareColor: 'bg-violet-400/12',
      sparkColor: '#8B5CF6',
      sparkPath: 'M4 34 C 14 33, 22 22, 32 25 C 42 28, 50 18, 60 20 C 70 22, 78 13, 88 11 C 96 10, 102 15, 106 18',
      sparkArea: 'M4 34 C 14 33, 22 22, 32 25 C 42 28, 50 18, 60 20 C 70 22, 78 13, 88 11 C 96 10, 102 15, 106 18 L 106 42 L 4 42 Z',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between gap-2.5 h-full"
          >
            {/* Decorative hover gradient flare */}
            <div
              className={`absolute top-0 right-0 w-48 h-48 ${card.flareColor} rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
            />

            {/* Top section: Icon Circle + Title + Main Amount/Count */}
            <div className="relative z-10 flex items-center gap-3 sm:gap-3.5">
              <div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300`}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300 group-hover:rotate-3" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11.5px] sm:text-[12.5px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                  {card.title}
                </p>
                <h3 className="text-[19px] sm:text-[22px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums truncate">
                  {card.value}
                </h3>
              </div>
            </div>

            {/* Bottom section: Delta label + Mini Sparkline wave */}
            <div className="relative z-10 flex items-end justify-between gap-2 pt-0.5">
              {(() => {
                const isNeg = card.changePct < 0;
                const isZero = card.changePct === 0;
                const pctText = `${isNeg ? '↓ ' : '↑ +'}${Math.abs(card.changePct).toFixed(1)}%`;
                const pctClass = isNeg
                  ? 'text-rose-600'
                  : isZero
                  ? 'text-slate-500'
                  : 'text-emerald-600';
                return (
                  <p className="text-[11px] sm:text-[11.5px] font-medium text-slate-500 leading-tight truncate">
                    <span className={`font-bold ${pctClass}`}>{pctText}</span>{' '}
                    <span>vs previous 30 days</span>
                  </p>
                );
              })()}

              <SparklineWave
                id={`spark-${card.id}`}
                strokeColor={card.sparkColor}
                pathD={card.sparkPath}
                areaD={card.sparkArea}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
