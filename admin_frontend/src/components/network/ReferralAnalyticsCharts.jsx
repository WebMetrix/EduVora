import React, { useState } from 'react';
import { BarChart2, PieChart as PieIcon, Filter } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import CustomSelect from '../common/CustomSelect';

const TrendTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white text-[11.5px] font-semibold px-3 py-2 rounded-xl shadow-xl border border-slate-700/60">
        <p className="text-slate-400 font-medium">{label}</p>
        <p className="text-white font-black text-[13px] mt-0.5">
          {Number(payload[0].value).toLocaleString()} Registrations
        </p>
      </div>
    );
  }
  return null;
};

const FunnelTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white text-[11.5px] font-semibold px-3 py-2 rounded-xl shadow-xl border border-slate-700/60">
        <p className="text-slate-400 font-medium">{item.shortName}</p>
        <p className="text-white font-black text-[13px] mt-0.5">
          {item.count.toLocaleString()} Members
        </p>
      </div>
    );
  }
  return null;
};

export default function ReferralAnalyticsCharts({ kpis = {}, trend = [] }) {
  const [period, setPeriod] = useState('daily');

  const trendData = React.useMemo(() => {
    if (!trend || trend.length === 0) return [];
    if (period === 'monthly') {
      const grouped = new Map();
      for (const pt of trend) {
        const parts = (pt.label || '').split(' ');
        const monthKey = parts.length >= 3 ? `${parts[1]} ${parts[2]}` : pt.label;
        const val = Number(pt.usersCount || 0);
        grouped.set(monthKey, (grouped.get(monthKey) || 0) + val);
      }
      return Array.from(grouped.entries()).map(([label, value]) => ({ label, value }));
    }
    return trend.map((pt) => ({
      label: pt.label,
      value: Number(pt.usersCount || 0),
    }));
  }, [trend, period]);

  const l1 = Number(kpis.directReferrals || 0);
  const l2 = Number(kpis.indirectReferrals || 0);
  const totalLevels = l1 + l2;
  const pct = (n) => (totalLevels > 0 ? `${((n * 100) / totalLevels).toFixed(1)}%` : '0.0%');

  const levelDonutData = [
    { name: 'Level 1 (Direct)', count: l1.toLocaleString('en-IN'), value: l1, percentage: pct(l1), color: '#3B82F6' },
    { name: 'Level 2 (Indirect)', count: l2.toLocaleString('en-IN'), value: l2, percentage: pct(l2), color: '#8B5CF6' },
  ];
  const pieDisplayData = totalLevels > 0 ? levelDonutData : [{ name: 'No Referrals', value: 1, color: '#E2E8F0' }];

  const funnel = kpis.funnel || {};
  const fReg = Number(funnel.registered || 0);
  const fOrd = Number(funnel.ordered || 0);
  const fAct = Number(funnel.activated || 0);
  const step1Pct = fReg > 0 ? `${Math.round((fOrd * 100) / fReg)}%` : '0%';
  const step2Pct = fOrd > 0 ? `${Math.round((fAct * 100) / fOrd)}%` : '0%';

  const funnelData = [
    { stage: 'Registered\nReferrals', shortName: 'Registered Referrals', count: fReg, color: '#3B82F6' },
    { stage: 'Package\nOrdered', shortName: 'Package Ordered', count: fOrd, color: '#8B5CF6' },
    { stage: 'Package\nActivated', shortName: 'Package Activated', count: fAct, color: '#10B981' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
      {/* Chart 1: Referral Registration Trend */}
      <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between h-full">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Header */}
        <div className="relative z-10 flex items-start justify-between gap-2 mb-3 shrink-0">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
              <BarChart2 className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[14px] sm:text-[15px] font-black text-slate-900 tracking-tight leading-tight">
                Referral Registration Trend
              </h3>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5 leading-snug">
                Platform-wide referral registrations over time.
              </p>
            </div>
          </div>

          <div className="relative shrink-0">
            <CustomSelect
              options={[
                { label: 'Daily', value: 'daily' },
                { label: 'Monthly', value: 'monthly' },
              ]}
              value={period}
              onChange={(val) => setPeriod(val)}
              align="right"
              buttonClassName="flex items-center justify-between gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-indigo-300 transition-all shadow-2xs min-w-[96px]"
              textClassName="text-[11px] font-bold text-slate-700"
              iconClassName="w-3 h-3 text-slate-500"
            />
          </div>
        </div>

        {/* Area Chart */}
        <div className="relative z-10 w-full flex-1 min-h-[210px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="analyticsAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.7} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={{ stroke: '#CBD5E1' }}
                tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
                dy={6}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                domain={[0, (dataMax) => Math.max(4, Math.ceil((dataMax || 0) * 1.25))]}
                tickFormatter={(v) => v.toLocaleString()}
                tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
              />
              <Tooltip content={<TrendTooltip />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#6366F1"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#analyticsAreaGradient)"
                dot={{ stroke: '#6366F1', strokeWidth: 2, fill: '#FFFFFF', r: 3.5 }}
                activeDot={{ stroke: '#6366F1', strokeWidth: 2, fill: '#6366F1', r: 5.5 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Referral Level Distribution */}
      <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between h-full">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Header */}
        <div className="relative z-10 flex items-start gap-2.5 mb-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <PieIcon className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-[14px] sm:text-[15px] font-black text-slate-900 tracking-tight leading-tight">
              Referral Level Distribution
            </h3>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5 leading-snug">
              Distribution of referred members by level.
            </p>
          </div>
        </div>

        {/* Donut + Legend */}
        <div className="relative z-10 flex-1 flex flex-col sm:flex-row lg:flex-col 2xl:flex-row items-center justify-between gap-3.5 2xl:gap-4 my-auto py-2">
          {/* Donut */}
          <div className="relative w-[138px] h-[138px] sm:w-[144px] sm:h-[144px] shrink-0 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieDisplayData}
                  cx="50%"
                  cy="50%"
                  innerRadius={43}
                  outerRadius={63}
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={2.5}
                  dataKey="value"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {pieDisplayData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="text-[17px] font-black text-slate-900 leading-tight">
                {totalLevels.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] font-bold text-slate-400 mt-0.5">
                Total Referrals
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex-1 min-w-0 w-full space-y-2.5">
            {levelDonutData.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-slate-50/70 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-bold text-slate-700 leading-tight">{item.name}</p>
                    <p className="text-[13px] font-black text-slate-900 mt-0.5">{item.count}</p>
                  </div>
                </div>
                <span className="text-[11.5px] font-bold text-slate-500 shrink-0 tabular-nums">
                  {item.percentage}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart 3: Registration to Activation Funnel */}
      <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between h-full">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Header */}
        <div className="relative z-10 flex items-start gap-2.5 mb-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <Filter className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-[14px] sm:text-[15px] font-black text-slate-900 tracking-tight leading-tight">
              Registration to Activation Funnel
            </h3>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5 leading-snug">
              Conversion from registration to package activation.
            </p>
          </div>
        </div>

        {/* Conversion Step Badges */}
        <div className="relative z-10 flex items-center justify-around px-8 pt-1 -mb-1 text-[10.5px] font-black">
          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-2xs">
            {step1Pct} ↘
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs">
            {step2Pct} ↘
          </span>
        </div>

        {/* Funnel Bar Chart */}
        <div className="relative z-10 w-full flex-1 min-h-[195px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={funnelData}
              margin={{ top: 24, right: 8, left: -18, bottom: 10 }}
              barSize={46}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.7} />
              <XAxis
                dataKey="shortName"
                tickLine={false}
                axisLine={{ stroke: '#CBD5E1' }}
                interval={0}
                tick={({ x, y, payload }) => {
                  const words = (payload.value || '').split(' ');
                  return (
                    <g transform={`translate(${x},${y})`}>
                      <text
                        x={0}
                        y={0}
                        dy={12}
                        textAnchor="middle"
                        fill="#475569"
                        fontSize={10}
                        fontWeight={700}
                      >
                        <tspan x={0} dy={10}>{words[0]}</tspan>
                        <tspan x={0} dy={12}>{words.slice(1).join(' ')}</tspan>
                      </text>
                    </g>
                  );
                }}
                height={38}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                domain={[0, (dataMax) => Math.max(4, Math.ceil((dataMax || 0) * 1.25))]}
                tickFormatter={(v) => v.toLocaleString()}
                tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
              />
              <Tooltip content={<FunnelTooltip />} />
              <Bar
                dataKey="count"
                radius={[8, 8, 0, 0]}
                isAnimationActive={false}
                label={{
                  position: 'top',
                  fill: '#0F172A',
                  fontSize: 11.5,
                  fontWeight: 900,
                  offset: 6,
                  formatter: (v) => v.toLocaleString(),
                }}
              >
                {funnelData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
