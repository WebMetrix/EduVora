import React from 'react';
import { PieChart as PieChartIcon, ArrowRight } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip } from 'recharts';

const CustomUserTooltip = ({ active, payload }) => {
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
        {Number(item.count || 0).toLocaleString('en-IN')} ({Number(item.pct || 0).toFixed(1)}%)
      </p>
    </div>
  );
};

export default function UserDistributionCard({ distribution = {}, onViewReport }) {
  const items = distribution.items || [];
  const totalUsers = Number(
    distribution.totalUsers ?? items.reduce((s, r) => s + Number(r.count || 0), 0)
  );

  const pieData = items.some((i) => Number(i.count) > 0)
    ? items.filter((i) => Number(i.count) > 0)
    : [{ name: 'Empty', count: 1, pct: 100, color: '#E2E8F0' }];

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between w-full h-full">
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 mb-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <PieChartIcon className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
            User Distribution
          </h3>
        </div>

        <button
          type="button"
          onClick={onViewReport}
          className="inline-flex items-center gap-1 text-[12px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer transition-colors shrink-0"
        >
          <span>View Report</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Donut & Legend */}
      <div className="relative z-10 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-between gap-3 sm:gap-4 py-1 my-auto">
        <div className="relative w-[154px] h-[154px] min-w-[154px] min-h-[154px] shrink-0 flex items-center justify-center">
          <PieChart width={154} height={154}>
            <Pie
              data={pieData}
              cx={77}
              cy={77}
              innerRadius={48}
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
            <Tooltip content={<CustomUserTooltip />} />
          </PieChart>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
            <span className="text-[19px] font-black text-slate-900 leading-tight tabular-nums">
              {totalUsers.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] font-bold text-slate-500 mt-0.5 whitespace-nowrap">
              Total Users
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0 w-full space-y-1">
          {items.map((item) => (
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

              <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                <span className="font-black text-slate-900">
                  {Number(item.count || 0).toLocaleString('en-IN')}
                </span>
                <span className="text-slate-500 font-semibold text-[11px]">
                  {Number(item.pct || 0).toFixed(1)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
