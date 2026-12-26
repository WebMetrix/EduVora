import React, { useState } from 'react';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const formatAxisTick = (value) => {
  const num = Number(value || 0);
  if (num === 0) return '₹0';
  if (num >= 100000) return `${(num / 100000).toFixed(num % 100000 === 0 ? 0 : 1)}L`;
  if (num >= 1000) return `${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}K`;
  return `₹${Math.round(num)}`;
};

const formatINR = (num) =>
  `₹ ${Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const CustomBalanceTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2.5 rounded-xl shadow-xl border border-slate-700/60 space-y-1.5">
      <p className="text-[10.5px] font-semibold text-slate-300">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-3.5 text-[11.5px]">
          <span className="flex items-center gap-1.5 text-slate-200 font-medium">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-black text-white tabular-nums">{formatINR(entry.value)}</span>
        </div>
      ))}
    </div>
  );
};

const CustomDonutTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3 py-2 rounded-xl shadow-xl border border-slate-700/60 text-[11.5px]">
      <div className="flex items-center gap-1.5 font-semibold text-slate-200">
        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
        <span>{item.name}</span>
      </div>
      <p className="font-black mt-0.5 tabular-nums">
        {item.lakhsLabel} ({item.pct}%)
      </p>
    </div>
  );
};

export default function WalletCharts({ trendData = [], distribution = {} }) {
  const [visibleSeries, setVisibleSeries] = useState({
    totalBalance: true,
    available: true,
    onHold: true,
  });

  const toggleSeries = (key) => {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.totalBalance && !next.available && !next.onHold) {
        return prev;
      }
      return next;
    });
  };

  const seriesMeta = [
    { key: 'totalBalance', label: 'Total Balance', color: '#4F6DF5' },
    { key: 'available', label: 'Available', color: '#22C55E' },
    { key: 'onHold', label: 'On Hold', color: '#F97316' },
  ];

  const availableAmount = Number(distribution.availableAmount ?? 0);
  const onHoldAmount = Number(distribution.onHoldAmount ?? 0);
  const hasAnyBalance = availableAmount + onHoldAmount > 0;

  const donutData = [
    {
      name: 'Available',
      value: availableAmount,
      lakhsLabel: distribution.availableLakhs ?? '₹ 0.00',
      pct: distribution.availablePct ?? 0,
      color: '#4F7CF6',
    },
    {
      name: 'On Hold',
      value: onHoldAmount,
      lakhsLabel: distribution.onHoldLakhs ?? '₹ 0.00',
      pct: distribution.onHoldPct ?? 0,
      color: '#F59E42',
    },
  ];

  const pieRenderData = hasAnyBalance
    ? donutData
    : [{ name: 'No Balance', value: 1, lakhsLabel: '₹ 0.00', pct: 0, color: '#E2E8F0' }];

  const lastIndex = trendData.length - 1;

  const renderEndpointDot = (color) => (props) => {
    const { cx, cy, index } = props;
    if (index !== lastIndex || cx === undefined || cy === undefined) return null;
    return (
      <circle
        key={`end-${color}-${index}`}
        cx={cx}
        cy={cy}
        r={4.5}
        fill="#FFFFFF"
        stroke={color}
        strokeWidth={2.2}
      />
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
      {/* Left: Wallet Balance Trend Line Chart */}
      <div className="lg:col-span-8 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between h-full w-full">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400/8 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Header + Series Legend */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 mb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <BarChart3 className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
              Wallet Balance Trend
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            {seriesMeta.map((s) => {
              const active = visibleSeries[s.key];
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => toggleSeries(s.key)}
                  className={`inline-flex items-center gap-1.5 text-[11px] sm:text-[11.5px] font-bold transition-opacity cursor-pointer ${
                    active ? 'text-slate-700 opacity-100' : 'text-slate-400 opacity-45 line-through'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: s.color }}
                  />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Multi-Line Chart */}
        <div className="relative z-10 w-full flex-1 min-h-[225px] sm:min-h-[245px]">
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={trendData} margin={{ top: 12, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid stroke="#E2E8F0" opacity={0.65} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tick={{ fill: '#64748B', fontSize: 11, fontWeight: 600 }}
                  dy={8}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 'auto']}
                  tickFormatter={formatAxisTick}
                  tick={{ fill: '#64748B', fontSize: 11, fontWeight: 600 }}
                />
                <Tooltip content={<CustomBalanceTooltip />} />
                {visibleSeries.totalBalance && (
                  <Line
                    type="monotone"
                    dataKey="totalBalance"
                    name="Total Balance"
                    stroke="#4F6DF5"
                    strokeWidth={2.2}
                    dot={renderEndpointDot('#4F6DF5')}
                    activeDot={{ r: 5, fill: '#4F6DF5', stroke: '#FFFFFF', strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                )}
                {visibleSeries.available && (
                  <Line
                    type="monotone"
                    dataKey="available"
                    name="Available"
                    stroke="#22C55E"
                    strokeWidth={2.2}
                    dot={renderEndpointDot('#22C55E')}
                    activeDot={{ r: 5, fill: '#22C55E', stroke: '#FFFFFF', strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                )}
                {visibleSeries.onHold && (
                  <Line
                    type="monotone"
                    dataKey="onHold"
                    name="On Hold"
                    stroke="#F97316"
                    strokeWidth={2.2}
                    dot={renderEndpointDot('#F97316')}
                    activeDot={{ r: 5, fill: '#F97316', stroke: '#FFFFFF', strokeWidth: 2 }}
                    isAnimationActive={false}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[240px] flex items-center justify-center text-[12px] font-semibold text-slate-400">
              No wallet trend data available.
            </div>
          )}
        </div>
      </div>

      {/* Right: Balance Distribution Donut Card */}
      <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between h-full w-full">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        <div className="relative z-10 flex items-center gap-2.5 mb-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <PieChartIcon className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
            Balance Distribution
          </h3>
        </div>

        <div className="relative z-10 flex-1 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center sm:justify-between lg:justify-center xl:justify-between gap-4 sm:gap-5 my-auto py-2">
          {/* Donut Container */}
          <div className="relative w-[158px] h-[158px] sm:w-[166px] sm:h-[166px] shrink-0 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieRenderData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={74}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {pieRenderData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                {hasAnyBalance && <Tooltip content={<CustomDonutTooltip />} />}
              </PieChart>
            </ResponsiveContainer>

            {/* Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
              <span className="text-[14px] sm:text-[15px] font-black text-slate-900 leading-tight tabular-nums">
                {distribution.totalLakhs ?? '₹ 0.00'}
              </span>
              <span className="text-[11px] font-bold text-slate-500 mt-0.5">Total</span>
            </div>
          </div>

          {/* Right Legend Stack */}
          <div className="flex flex-row flex-wrap sm:flex-col lg:flex-row xl:flex-col justify-center gap-3 sm:gap-2.5 lg:gap-4 xl:gap-2.5 shrink-0 w-full sm:w-auto lg:w-full xl:w-auto">
            {donutData.map((item) => (
              <div
                key={item.name}
                className="flex items-start gap-2.5 group/item hover:bg-slate-50/80 px-2 py-1.5 rounded-xl transition-colors"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 mt-1 shadow-2xs group-hover/item:scale-125 transition-transform"
                  style={{ backgroundColor: item.color }}
                />
                <div>
                  <p className="text-[12px] font-bold text-slate-700 leading-tight">{item.name}</p>
                  <p className="text-[14px] sm:text-[15px] font-black text-slate-900 leading-snug mt-0.5 tabular-nums">
                    {item.lakhsLabel}
                  </p>
                  <p className="text-[11.5px] font-semibold text-slate-500 tabular-nums">
                    ({item.pct}%)
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
