import React from 'react';
import { Award } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip } from 'recharts';

const CustomDistributionTooltip = ({ active, payload }) => {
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
        {Number(item.count || 0).toLocaleString('en-IN')} ({item.pct}%)
      </p>
    </div>
  );
};

export default function RankDistributionCard({ distribution = {} }) {
  const rows = distribution.items || [
    { name: 'Bronze', count: 4820, pct: 39.1, color: '#7C3AED' },
    { name: 'Silver', count: 3210, pct: 26.0, color: '#2563EB' },
    { name: 'Gold', count: 2430, pct: 19.7, color: '#84CC16' },
    { name: 'Platinum', count: 1420, pct: 11.5, color: '#FACC15' },
    { name: 'Diamond', count: 460, pct: 3.7, color: '#F97316' },
  ];

  const totalMembers = Number(
    distribution.totalMembers ?? rows.reduce((sum, item) => sum + Number(item.count || 0), 0)
  );

  const pieData = rows.some((r) => Number(r.count) > 0)
    ? rows.filter((r) => Number(r.count) > 0)
    : [{ name: 'Empty', count: 1, pct: 100, color: '#E2E8F0' }];

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between w-full h-full">
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-2.5 mb-3 shrink-0">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
          <Award className="w-4 h-4 stroke-[2.2]" />
        </div>
        <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
          Rank Distribution
        </h3>
      </div>

      {/* Donut & Legend */}
      <div className="relative z-10 flex flex-col sm:flex-row xl:flex-row items-center justify-between gap-4 py-1 my-auto">
        <div className="relative w-[154px] h-[154px] min-w-[154px] min-h-[154px] shrink-0 flex items-center justify-center">
          <PieChart width={154} height={154}>
            <Pie
              data={pieData}
              cx={77}
              cy={77}
              innerRadius={47}
              outerRadius={70}
              startAngle={90}
              endAngle={-270}
              dataKey="count"
              stroke="none"
              isAnimationActive={false}
            >
              {pieData.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomDistributionTooltip />} />
          </PieChart>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
            <span className="text-[19px] sm:text-[20px] font-black text-slate-900 leading-tight tabular-nums">
              {totalMembers.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] font-bold text-slate-500 mt-0.5 whitespace-nowrap">
              Members
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0 w-full space-y-1">
          {rows.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-2 text-[11.5px] sm:text-[12px] group/item hover:bg-slate-50/90 px-2 py-1.5 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs group-hover/item:scale-125 transition-transform"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-semibold text-slate-700 truncate group-hover/item:text-slate-900 transition-colors">
                  {item.name}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0 tabular-nums">
                <span className="font-black text-slate-900">
                  {Number(item.count || 0).toLocaleString('en-IN')}
                </span>
                <span className="text-slate-500 font-semibold text-[11px]">
                  ({Number(item.pct || 0).toFixed(1)}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
