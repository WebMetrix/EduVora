import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const formatRevenueAxis = (val) => {
  const n = Number(val || 0);
  if (n === 0) return '0';
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  return `₹${Math.round(n / 1000)}K`;
};

const CustomPlatformTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-md text-white px-3.5 py-2.5 rounded-xl shadow-xl border border-slate-700/60 space-y-1.5">
      <p className="text-[11px] font-semibold text-slate-300">{label}</p>
      {payload.map((entry) => {
        const isMoney = entry.dataKey === 'revenue';
        return (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-[11.5px]">
            <span className="flex items-center gap-1.5 text-slate-200 font-medium">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-black text-white tabular-nums">
              {isMoney
                ? `₹${Number(entry.value || 0).toLocaleString('en-IN')}`
                : Number(entry.value || 0).toLocaleString('en-IN')}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default function PlatformOverviewChart({ data = [] }) {
  const [visibleSeries, setVisibleSeries] = useState({
    registrations: true,
    purchases: true,
    revenue: true,
  });

  const toggleSeries = (key) => {
    setVisibleSeries((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.registrations && !next.purchases && !next.revenue) return prev;
      return next;
    });
  };

  const legendItems = [
    { key: 'registrations', label: 'Registrations', color: '#7C3AED' },
    { key: 'purchases', label: 'Package Purchases', color: '#0EA5E9' },
    { key: 'revenue', label: 'Revenue (₹)', color: '#22C55E' },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between w-full h-full">
      <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header + Interactive Series Legend */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <BarChart3 className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
            Platform Overview
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {legendItems.map((item) => {
            const active = visibleSeries[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleSeries(item.key)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-50/90 border-slate-200 text-slate-700 shadow-2xs'
                    : 'bg-white border-slate-100 text-slate-400 opacity-60'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-Series Area Chart */}
      <div className="relative z-10 h-[230px] sm:h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 6, left: -12, bottom: 2 }}>
            <defs>
              <linearGradient id="gradReg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradPur" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.16} />
                <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22C55E" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: '#64748B', fontSize: 10.5, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              minTickGap={16}
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: '#64748B', fontSize: 10.5, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickFormatter={formatRevenueAxis}
              domain={[0, 250000]}
              tick={{ fill: '#64748B', fontSize: 10.5, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomPlatformTooltip />} />

            {visibleSeries.registrations && (
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="registrations"
                name="Registrations"
                stroke="#7C3AED"
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#gradReg)"
                dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 2 }}
                activeDot={{ r: 4.5 }}
              />
            )}

            {visibleSeries.purchases && (
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="purchases"
                name="Package Purchases"
                stroke="#0EA5E9"
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#gradPur)"
                dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#0EA5E9', strokeWidth: 2 }}
                activeDot={{ r: 4.5 }}
              />
            )}

            {visibleSeries.revenue && (
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="revenue"
                name="Revenue (₹)"
                stroke="#22C55E"
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#gradRev)"
                dot={{ r: 2.5, fill: '#FFFFFF', stroke: '#22C55E', strokeWidth: 2 }}
                activeDot={{ r: 4.5 }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
