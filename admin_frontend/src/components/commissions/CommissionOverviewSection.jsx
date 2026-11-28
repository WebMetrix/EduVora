import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search,
  RotateCcw,
  Coins,
  Banknote,
  Clock,
  RefreshCw,
  TrendingUp,
  Layers,
  Box,
  List,
  Check,
  Crown,
  Star,
  Gem,
  Shield,
  X,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';
import { isDateWithinRange } from '../../utils/dateFilterUtils';

const DEFAULT_DATE_RANGE = {
  preset: 'this_month',
  label: 'This Month',
  startDate: new Date(2026, 9, 1),
  endDate: new Date(2026, 9, 31),
};

const TREND_SERIES = [
  { date: '01 Oct', l1: 18500, l2: 8800 },
  { date: '02 Oct', l1: 24200, l2: 10900 },
  { date: '04 Oct', l1: 33800, l2: 14600 },
  { date: '05 Oct', l1: 34900, l2: 14200 },
  { date: '07 Oct', l1: 34600, l2: 13800 },
  { date: '08 Oct', l1: 42100, l2: 16900 },
  { date: '10 Oct', l1: 36800, l2: 15200 },
  { date: '11 Oct', l1: 44600, l2: 18100 },
  { date: '13 Oct', l1: 44900, l2: 17600 },
  { date: '14 Oct', l1: 37900, l2: 18500 },
  { date: '16 Oct', l1: 43200, l2: 20400 },
  { date: '17 Oct', l1: 50600, l2: 22900 },
  { date: '19 Oct', l1: 59100, l2: 26300 },
  { date: '21 Oct', l1: 55400, l2: 24100 },
  { date: '22 Oct', l1: 53200, l2: 22600 },
  { date: '24 Oct', l1: 66800, l2: 27900 },
  { date: '25 Oct', l1: 72400, l2: 30600 },
  { date: '27 Oct', l1: 64200, l2: 26800 },
  { date: '28 Oct', l1: 68500, l2: 28400 },
  { date: '30 Oct', l1: 78900, l2: 32900 },
  { date: '31 Oct', l1: 81600, l2: 33400 },
];

const PACKAGE_ROWS = [
  {
    name: 'Starter Package',
    salesCount: 312,
    commission: 93600,
    pct: '19.2%',
    share: 0.192,
    Icon: Crown,
    badgeClass: 'bg-rose-50 text-rose-500 border-rose-200/70',
  },
  {
    name: 'Growth Package',
    salesCount: 184,
    commission: 110400,
    pct: '22.7%',
    share: 0.227,
    Icon: Star,
    badgeClass: 'bg-indigo-50 text-indigo-600 border-indigo-200/70',
  },
  {
    name: 'Pro Package',
    salesCount: 98,
    commission: 132300,
    pct: '27.2%',
    share: 0.272,
    Icon: Gem,
    badgeClass: 'bg-amber-50 text-amber-500 border-amber-200/70',
  },
  {
    name: 'Elite Package',
    salesCount: 76,
    commission: 150450,
    pct: '30.9%',
    share: 0.309,
    Icon: Layers,
    badgeClass: 'bg-violet-50 text-violet-600 border-violet-200/70',
  },
];

const RECENT_TRANSACTIONS = [
  {
    id: 'COM202610280546',
    member: 'USR100234',
    memberName: 'Priya Sharma',
    level: 'L1',
    pkg: 'Elite Package',
    sourceOrder: 'ORD-202610280954',
    amount: '₹999.00',
    status: 'Paid',
    date: '28 Oct 2026',
    dateTime: '28 Oct 2026, 10:12 AM',
  },
  {
    id: 'COM202610280545',
    member: 'USR100233',
    memberName: 'Rahul Verma',
    level: 'L2',
    pkg: 'Pro Package',
    sourceOrder: 'ORD-202610280952',
    amount: '₹349.65',
    status: 'Paid',
    date: '28 Oct 2026',
    dateTime: '28 Oct 2026, 10:11 AM',
  },
  {
    id: 'COM202610280544',
    member: 'USR100232',
    memberName: 'Neha Singh',
    level: 'L1',
    pkg: 'Growth Package',
    sourceOrder: 'ORD-202610280949',
    amount: '₹799.00',
    status: 'Paid',
    date: '28 Oct 2026',
    dateTime: '28 Oct 2026, 09:56 AM',
  },
  {
    id: 'COM202610280543',
    member: 'USR100231',
    memberName: 'Vikram Das',
    level: 'L2',
    pkg: 'Starter Package',
    sourceOrder: 'ORD-202610280948',
    amount: '₹279.65',
    status: 'Pending',
    date: '28 Oct 2026',
    dateTime: '28 Oct 2026, 09:41 AM',
  },
  {
    id: 'COM202610280542',
    member: 'USR100230',
    memberName: 'Suman Roy',
    level: 'L1',
    pkg: 'Elite Package',
    sourceOrder: 'ORD-202610280946',
    amount: '₹999.00',
    status: 'Paid',
    date: '28 Oct 2026',
    dateTime: '28 Oct 2026, 09:30 AM',
  },
];

const formatINR = (num) => `₹${Math.round(num).toLocaleString('en-IN')}`;

const CustomCommissionTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900 text-white px-3 py-2.5 rounded-xl shadow-xl border border-slate-700/60 space-y-1">
      <p className="text-[10.5px] font-semibold text-slate-300">{label} 2026</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-3 text-[12px]">
          <span className="flex items-center gap-1.5 text-slate-200 font-medium">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-black text-white tabular-nums">
            ₹{Number(entry.value).toLocaleString('en-IN')}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function CommissionOverviewSection({ onViewAll }) {
  const [draftFilters, setDraftFilters] = useState({
    dateRange: DEFAULT_DATE_RANGE,
    packageName: 'all',
    level: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [selectedTxn, setSelectedTxn] = useState(null);

  const handleApply = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
  };

  const handleReset = () => {
    const reset = {
      dateRange: DEFAULT_DATE_RANGE,
      packageName: 'all',
      level: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
  };

  const { kpis, trendData, donutData, totalCommission, packageRows, recentTxns } = useMemo(() => {
    const selectedPkg = PACKAGE_ROWS.find((p) => p.name === appliedFilters.packageName);
    const pkgScale = selectedPkg ? selectedPkg.share : 1;
    const levelScale =
      appliedFilters.level === 'L1' ? 0.6506 : appliedFilters.level === 'L2' ? 0.3494 : 1;
    const scale = pkgScale * levelScale;

    const total = Math.round(486750 * scale);
    const paid = Math.round(372600 * scale);
    const pending = Math.round(92350 * scale);
    const adjusted = Math.round(21800 * scale);

    const l1Total = appliedFilters.level === 'L2' ? 0 : Math.round(316680 * pkgScale);
    const l2Total = appliedFilters.level === 'L1' ? 0 : Math.round(170070 * pkgScale);
    const levelSum = Math.max(1, l1Total + l2Total);
    const l1Pct = ((l1Total / levelSum) * 100).toFixed(1);
    const l2Pct = ((l2Total / levelSum) * 100).toFixed(1);

    const scaledTrend = TREND_SERIES.map((pt) => ({
      date: pt.date,
      l1: appliedFilters.level === 'L2' ? 0 : Math.round(pt.l1 * pkgScale),
      l2: appliedFilters.level === 'L1' ? 0 : Math.round(pt.l2 * pkgScale),
    }));

    const scaledPackages = (selectedPkg ? [selectedPkg] : PACKAGE_ROWS).map((row) => {
      const scaledComm = Math.round(row.commission * levelScale);
      const scaledSales = Math.max(1, Math.round(row.salesCount * levelScale));
      return {
        ...row,
        salesCount: scaledSales,
        commission: scaledComm,
        pct: selectedPkg ? '100.0%' : row.pct,
      };
    });

    const filteredTxns = RECENT_TRANSACTIONS.filter((tx) => {
      if (appliedFilters.packageName !== 'all' && tx.pkg !== appliedFilters.packageName) return false;
      if (appliedFilters.level !== 'all' && tx.level !== appliedFilters.level) return false;
      if (
        appliedFilters.dateRange?.preset !== 'this_month' &&
        !isDateWithinRange(tx.date, appliedFilters.dateRange)
      ) {
        return false;
      }
      return true;
    });

    return {
      totalCommission: total,
      kpis: [
        {
          id: 'total-generated',
          title: 'Total Commission Generated',
          value: formatINR(total),
          delta: '▲ +12.8%',
          deltaSub: 'vs. previous period',
          deltaColor: 'text-emerald-600',
          icon: Coins,
          iconBg: 'bg-indigo-100/80',
          iconColor: 'text-indigo-600',
          flareColor: 'bg-indigo-400/12',
        },
        {
          id: 'commission-paid',
          title: 'Commission Paid',
          value: formatINR(paid),
          delta: '▲ +10.4%',
          deltaSub: 'vs. previous period',
          deltaColor: 'text-emerald-600',
          icon: Banknote,
          iconBg: 'bg-emerald-100/80',
          iconColor: 'text-emerald-600',
          flareColor: 'bg-emerald-400/12',
        },
        {
          id: 'pending-payout',
          title: 'Pending Payout',
          value: formatINR(pending),
          delta: '▲ +18.6%',
          deltaSub: 'vs. previous period',
          deltaColor: 'text-amber-600',
          icon: Clock,
          iconBg: 'bg-amber-100/80',
          iconColor: 'text-amber-600',
          flareColor: 'bg-amber-400/12',
        },
        {
          id: 'adjusted-commission',
          title: 'Adjusted Commission',
          value: formatINR(adjusted),
          delta: '▲ +5.2%',
          deltaSub: 'vs. previous period',
          deltaColor: 'text-rose-600',
          icon: RefreshCw,
          iconBg: 'bg-rose-100/80',
          iconColor: 'text-rose-500',
          flareColor: 'bg-rose-400/12',
        },
      ],
      trendData: scaledTrend,
      donutData: [
        { name: 'Level 1 Commission', value: l1Total, pct: `${l1Pct}%`, amount: formatINR(l1Total), color: '#4F46E5' },
        { name: 'Level 2 Commission', value: l2Total, pct: `${l2Pct}%`, amount: formatINR(l2Total), color: '#C4B5FD' },
      ].filter((d) => d.value > 0),
      packageRows: scaledPackages,
      recentTxns: filteredTxns,
    };
  }, [appliedFilters]);

  const totalPkgSales = packageRows.reduce((acc, r) => acc + r.salesCount, 0);
  const totalPkgCommission = packageRows.reduce((acc, r) => acc + r.commission, 0);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Row 1: Filters Card */}
      <form
        onSubmit={handleApply}
        className="relative z-20 rounded-2xl sm:rounded-3xl bg-white/95 backdrop-blur-xl border border-indigo-100/70 p-3.5 sm:p-4 shadow-[0_6px_24px_-6px_rgba(79,70,229,0.08)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
      >
        <div className="lg:col-span-4">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Date Range
          </label>
          <DateRangePicker
            variant="modal"
            value={draftFilters.dateRange}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, dateRange: val }))}
            placeholder="01 Oct 2026 - 31 Oct 2026"
            initialMonth={new Date(2026, 9, 1)}
            className="w-full"
          />
        </div>

        <div className="lg:col-span-3">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Package
          </label>
          <CustomSelect
            value={draftFilters.packageName}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, packageName: val }))}
            options={[
              { value: 'all', label: 'All Packages' },
              { value: 'Starter Package', label: 'Starter Package' },
              { value: 'Growth Package', label: 'Growth Package' },
              { value: 'Pro Package', label: 'Pro Package' },
              { value: 'Elite Package', label: 'Elite Package' },
            ]}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="lg:col-span-3">
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Commission Level
          </label>
          <CustomSelect
            value={draftFilters.level}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, level: val }))}
            options={[
              { value: 'all', label: 'All Levels' },
              { value: 'L1', label: 'Level 1 Commission' },
              { value: 'L2', label: 'Level 2 Commission' },
            ]}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-2 flex items-center gap-2">
          <button
            type="submit"
            className="flex-1 h-10 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs shadow-indigo-600/20 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Apply</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 lg:flex-none h-10 px-3.5 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-slate-700 text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
            <span>Reset</span>
          </button>
        </div>
      </form>

      {/* Row 2: 4 KPI Stat Cards (Dashboard StatCard style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-4 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3.5 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-44 h-44 ${card.flareColor} rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />

              <div
                className={`relative z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300`}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300 group-hover:rotate-3" />
              </div>

              <div className="relative z-10 flex-1 min-w-0">
                <span className="block text-[11.5px] sm:text-[12px] font-semibold text-slate-600 truncate">
                  {card.title}
                </span>
                <h3 className="text-[20px] sm:text-[24px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 whitespace-nowrap group-hover:text-indigo-950 transition-colors">
                  {card.value}
                </h3>
                <p className="text-[11px] font-bold mt-1 leading-tight flex items-center gap-1 flex-wrap">
                  <span className={card.deltaColor}>{card.delta}</span>
                  <span className="font-medium text-slate-500">{card.deltaSub}</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 3: Commission Trend + Commission by Level */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left: Commission Trend */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between h-full">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
                <TrendingUp className="w-4 h-4 stroke-[2.2]" />
              </div>
              <h3 className="text-[14.5px] sm:text-[16px] font-black text-slate-900 tracking-tight">
                Commission Trend
              </h3>
            </div>

            <div className="flex items-center gap-4 text-[11.5px] font-bold text-slate-600">
              {appliedFilters.level !== 'L2' && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                  Level 1 Commission
                </span>
              )}
              {appliedFilters.level !== 'L1' && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-300" />
                  Level 2 Commission
                </span>
              )}
            </div>
          </div>

          <div className="relative z-10 w-full flex-1 min-h-[225px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="commTrendL1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="commTrendL2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#A78BFA" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.7} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={{ stroke: '#CBD5E1' }}
                  interval={1}
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                  dy={6}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100000]}
                  ticks={[0, 20000, 40000, 60000, 80000, 100000]}
                  tickFormatter={(v) => (v === 0 ? '₹0' : v.toLocaleString('en-IN'))}
                  tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                />
                <Tooltip content={<CustomCommissionTooltip />} />
                {appliedFilters.level !== 'L2' && (
                  <Area
                    type="monotone"
                    dataKey="l1"
                    name="Level 1 Commission"
                    stroke="#4F46E5"
                    strokeWidth={2.3}
                    fillOpacity={1}
                    fill="url(#commTrendL1)"
                    dot={{ stroke: '#4F46E5', strokeWidth: 2, fill: '#FFFFFF', r: 3 }}
                    activeDot={{ stroke: '#4F46E5', strokeWidth: 2, fill: '#4F46E5', r: 5 }}
                    isAnimationActive={false}
                  />
                )}
                {appliedFilters.level !== 'L1' && (
                  <Area
                    type="monotone"
                    dataKey="l2"
                    name="Level 2 Commission"
                    stroke="#A78BFA"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#commTrendL2)"
                    dot={{ stroke: '#A78BFA', strokeWidth: 2, fill: '#FFFFFF', r: 2.8 }}
                    activeDot={{ stroke: '#A78BFA', strokeWidth: 2, fill: '#A78BFA', r: 4.5 }}
                    isAnimationActive={false}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Commission by Level Donut */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between h-full">
          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

          <div className="relative z-10 flex items-center gap-2.5 mb-2 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
              <Layers className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h3 className="text-[14.5px] sm:text-[16px] font-black text-slate-900 tracking-tight">
              Commission by Level
            </h3>
          </div>

          <div className="relative z-10 flex-1 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center sm:justify-between gap-4 sm:gap-5 my-auto py-2">
            <div className="relative w-[154px] h-[154px] sm:w-[164px] sm:h-[164px] shrink-0 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={70}
                    startAngle={90}
                    endAngle={-270}
                    paddingAngle={donutData.length > 1 ? 2.5 : 0}
                    dataKey="value"
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {donutData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span className="text-[14px] sm:text-[15.5px] font-black text-slate-900 leading-tight">
                  {formatINR(totalCommission)}
                </span>
                <span className="text-[11px] font-bold text-slate-400 mt-0.5">Total</span>
              </div>
            </div>

            <div className="flex-1 min-w-0 w-full space-y-3">
              {donutData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-50/90 transition-colors"
                >
                  <span
                    className="w-3 h-3 rounded-sm shrink-0 mt-1"
                    style={{ backgroundColor: item.color }}
                  />
                  <div className="min-w-0">
                    <p className="text-[12px] sm:text-[12.5px] font-semibold text-slate-700">
                      {item.name}
                    </p>
                    <p className="text-[13.5px] sm:text-[14.5px] font-black text-slate-900 tabular-nums mt-0.5">
                      {item.amount}{' '}
                      <span className="text-[12px] font-bold text-slate-500">({item.pct})</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Commission by Package + Recent Commission Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left: Commission by Package */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 flex flex-col">
          <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Box className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h3 className="text-[14.5px] sm:text-[16px] font-black text-slate-900 tracking-tight">
              Commission by Package
            </h3>
          </div>

          {/* Desktop / Tablet Table */}
          <div className="hidden sm:block overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-indigo-100/60 bg-slate-50/70 text-[11px] font-bold text-slate-700">
                  <th className="py-2.5 px-4">Package</th>
                  <th className="py-2.5 px-3 text-right">Sales Count</th>
                  <th className="py-2.5 px-3 text-right">Commission (₹)</th>
                  <th className="py-2.5 px-4 text-right">% of Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12.5px]">
                {packageRows.map((pkg) => {
                  const PkgIcon = pkg.Icon;
                  return (
                    <tr key={pkg.name} className="hover:bg-indigo-50/35 transition-colors">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${pkg.badgeClass}`}
                          >
                            <PkgIcon className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-bold text-slate-800 whitespace-nowrap">
                            {pkg.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-700 tabular-nums">
                        {pkg.salesCount}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900 tabular-nums">
                        {formatINR(pkg.commission)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-800 tabular-nums">
                        {pkg.pct}
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-slate-50/90 border-t border-indigo-100/80 font-black text-slate-900">
                  <td className="py-3 px-4">Total</td>
                  <td className="py-3 px-3 text-right tabular-nums">{totalPkgSales}</td>
                  <td className="py-3 px-3 text-right tabular-nums">{formatINR(totalPkgCommission)}</td>
                  <td className="py-3 px-4 text-right tabular-nums">100%</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Package Cards */}
          <div className="sm:hidden divide-y divide-slate-100">
            {packageRows.map((pkg) => {
              const PkgIcon = pkg.Icon;
              return (
                <div key={pkg.name} className="p-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${pkg.badgeClass}`}
                    >
                      <PkgIcon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-slate-900 truncate">{pkg.name}</p>
                      <p className="text-[11px] font-medium text-slate-500">{pkg.salesCount} sales</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[13px] font-black text-slate-900 tabular-nums">
                      {formatINR(pkg.commission)}
                    </p>
                    <p className="text-[11px] font-bold text-indigo-600">{pkg.pct}</p>
                  </div>
                </div>
              );
            })}
            <div className="p-3.5 bg-slate-50 flex items-center justify-between text-[13px] font-black text-slate-900">
              <span>Total ({totalPkgSales} sales)</span>
              <span>{formatINR(totalPkgCommission)} · 100%</span>
            </div>
          </div>
        </div>

        {/* Right: Recent Commission Transactions */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 flex flex-col">
          <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-indigo-100/60 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <List className="w-4 h-4 stroke-[2.2]" />
              </div>
              <h3 className="text-[14.5px] sm:text-[16px] font-black text-slate-900 tracking-tight">
                Recent Commission Transactions
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onViewAll?.()}
              className="text-[12px] font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer whitespace-nowrap"
            >
              View All →
            </button>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-indigo-100/60 bg-slate-50/70 text-[11px] font-bold text-slate-700">
                  <th className="py-2.5 px-3.5">Txn ID</th>
                  <th className="py-2.5 px-3">Member</th>
                  <th className="py-2.5 px-2.5 text-center">Level</th>
                  <th className="py-2.5 px-3">Source Order</th>
                  <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3.5">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12px]">
                {recentTxns.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 font-semibold">
                      No transactions match the selected filters.
                    </td>
                  </tr>
                ) : (
                  recentTxns.map((tx) => (
                    <tr key={tx.id} className="hover:bg-indigo-50/35 transition-colors">
                      <td className="py-2.5 px-3.5">
                        <button
                          type="button"
                          onClick={() => setSelectedTxn(tx)}
                          className="font-bold text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-700 cursor-pointer whitespace-nowrap"
                        >
                          {tx.id}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800 whitespace-nowrap">
                        {tx.member}
                      </td>
                      <td className="py-2.5 px-2.5 text-center">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${
                            tx.level === 'L1'
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200/70'
                              : 'bg-sky-50 text-sky-700 border-sky-200/70'
                          }`}
                        >
                          {tx.level}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-700 whitespace-nowrap">
                        {tx.sourceOrder}
                      </td>
                      <td className="py-2.5 px-3 text-right font-black text-slate-900 tabular-nums whitespace-nowrap">
                        {tx.amount}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {tx.status === 'Paid' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                            <Check className="w-3 h-3" /> Paid
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-50 text-amber-700 border border-amber-200/70">
                            <Clock className="w-3 h-3" /> Pending
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3.5 text-slate-600 whitespace-nowrap">
                        {tx.dateTime}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden divide-y divide-slate-100">
            {recentTxns.length === 0 ? (
              <div className="p-6 text-center text-[12.5px] text-slate-400 font-semibold">
                No transactions match the selected filters.
              </div>
            ) : (
              recentTxns.map((tx) => (
                <div key={tx.id} className="p-3.5 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedTxn(tx)}
                      className="text-[12px] font-bold text-indigo-600 underline decoration-indigo-300 underline-offset-2 text-left"
                    >
                      {tx.id}
                    </button>
                    {tx.status === 'Paid' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70 shrink-0">
                        <Check className="w-3 h-3" /> Paid
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-50 text-amber-700 border border-amber-200/70 shrink-0">
                        <Clock className="w-3 h-3" /> Pending
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-bold text-slate-800">
                      {tx.member} ·{' '}
                      <span className={tx.level === 'L1' ? 'text-indigo-600' : 'text-sky-600'}>
                        {tx.level}
                      </span>
                    </span>
                    <span className="font-black text-slate-900 tabular-nums">{tx.amount}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{tx.sourceOrder}</span>
                    <span>{tx.dateTime}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Commission Transaction Modal */}
      {selectedTxn &&
        createPortal(
          <div className="fixed inset-0 z-[10020] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-[3px] animate-fade-in">
            <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-indigo-100 p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-[15.5px] font-black text-slate-900">Commission Details</h4>
                    <p className="text-[12px] font-bold text-indigo-600">{selectedTxn.id}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedTxn(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[12.5px] bg-slate-50/90 rounded-xl p-3.5 border border-slate-100">
                <div>
                  <p className="text-slate-400 font-medium">Member</p>
                  <p className="font-bold text-slate-900">{selectedTxn.memberName}</p>
                  <p className="text-[11px] text-slate-500">{selectedTxn.member}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Source Order</p>
                  <p className="font-bold text-slate-900">{selectedTxn.sourceOrder}</p>
                  <p className="text-[11px] text-slate-500">{selectedTxn.pkg}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Commission Level</p>
                  <p className="font-bold text-indigo-700">{selectedTxn.level}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-medium">Amount</p>
                  <p className="font-black text-emerald-700 text-[15px]">{selectedTxn.amount}</p>
                </div>
                <div className="col-span-2 pt-1 border-t border-slate-200/70 flex items-center justify-between text-[11.5px]">
                  <span className="text-slate-500">Recorded At</span>
                  <span className="font-semibold text-slate-800">{selectedTxn.dateTime}</span>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTxn(null);
                    onViewAll?.();
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold cursor-pointer"
                >
                  Open in Transactions
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTxn(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12.5px] font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
