import React from 'react';
import {
  BarChart2,
  Users,
  Layers,
  Share2,
  Percent,
  Wallet,
  CreditCard,
  ShieldCheck,
  Trophy,
  BookOpen,
  Sliders,
  Zap,
  ArrowRight,
} from 'lucide-react';

const REPORT_CARDS = [
  {
    id: 'overview',
    title: 'Business Overview',
    desc: 'Key platform KPIs, trends and summary.',
    path: '/reports/overview',
    icon: BarChart2,
  },
  {
    id: 'users',
    title: 'User & Growth Reports',
    desc: 'User registrations, activity and growth.',
    path: '/reports/users',
    icon: Users,
  },
  {
    id: 'sales',
    title: 'Sales & Revenue Reports',
    desc: 'Orders, package sales and revenue analysis.',
    path: '/reports/sales',
    icon: Layers,
  },
  {
    id: 'network',
    title: 'Network & Referral Reports',
    desc: 'Referral performance and network growth.',
    path: '/reports/network',
    icon: Share2,
  },
  {
    id: 'commissions',
    title: 'Commission Reports',
    desc: 'Commission earned, level-wise and payouts.',
    path: '/reports/commissions',
    icon: Percent,
  },
  {
    id: 'wallet',
    title: 'Wallet & Payout Reports',
    desc: 'Wallet transactions and payout requests.',
    path: '/reports/wallet',
    icon: Wallet,
  },
  {
    id: 'payments',
    title: 'Payment & Refund Reports',
    desc: 'Payment status, refunds and settlements.',
    path: '/reports/payments',
    icon: CreditCard,
  },
  {
    id: 'kyc',
    title: 'KYC & Compliance Reports',
    desc: 'KYC submissions, verification and compliance.',
    path: '/reports/kyc',
    icon: ShieldCheck,
  },
  {
    id: 'ranks',
    title: 'Rank & Achievement Reports',
    desc: 'Rank progress and achievement activity.',
    path: '/reports/ranks',
    icon: Trophy,
  },
  {
    id: 'products',
    title: 'Product & Engagement Reports',
    desc: 'Package performance and content engagement.',
    path: '/reports/products',
    icon: BookOpen,
  },
  {
    id: 'custom',
    title: 'Custom Reports',
    desc: 'Create and generate custom reports.',
    path: '/reports/custom',
    icon: Sliders,
  },
  {
    id: 'future',
    title: 'Future',
    desc: 'Placeholder for upcoming reports and analytics.',
    path: '/reports/future',
    icon: Zap,
  },
];

export default function ReportDirectoryGrid({ onNavigate }) {
  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.10)] hover:border-indigo-200 transition-all duration-300">
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
          Reports
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {REPORT_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate?.(card.path, card.id)}
              className="group/item flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-slate-200/80 bg-white hover:bg-indigo-50/40 hover:border-indigo-300 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] transition-all duration-200 cursor-pointer text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-indigo-50/90 border border-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover/item:scale-105 group-hover/item:bg-indigo-600 group-hover/item:text-white transition-all duration-200">
                  <Icon className="w-4.5 h-4.5" />
                </div>

                <div className="min-w-0">
                  <p className="text-[13px] font-extrabold text-indigo-950 group-hover/item:text-indigo-700 transition-colors truncate leading-snug">
                    {card.title}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 truncate mt-0.5">
                    {card.desc}
                  </p>
                </div>
              </div>

              <ArrowRight className="w-4 h-4 text-indigo-500 shrink-0 group-hover/item:translate-x-1 transition-transform" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
