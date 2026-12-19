import React from 'react';
import { PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip } from 'recharts';

const CustomStatusTooltip = ({ active, payload }) => {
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
        {item.value} ({item.pct}%)
      </p>
    </div>
  );
};

export default function ContentStatusCard({ distribution = {} }) {
  const published = Number(distribution.published ?? 27);
  const draft = Number(distribution.draft ?? 5);
  const pendingApproval = Number(distribution.pendingApproval ?? 2);
  const archived = Number(distribution.archived ?? 2);
  const totalItems = Number(
    distribution.totalItems ?? published + draft + pendingApproval + archived
  );

  const calcPct = (val) => (totalItems > 0 ? Math.round((val * 100) / totalItems) : 0);

  const rows = [
    { name: 'Published', value: published, pct: calcPct(published), color: '#22C55E' },
    { name: 'Draft', value: draft, pct: calcPct(draft), color: '#2563EB' },
    { name: 'Pending Approval', value: pendingApproval, pct: calcPct(pendingApproval), color: '#FACC15' },
    { name: 'Archived', value: archived, pct: calcPct(archived), color: '#F472B6' },
  ];

  const pieData = rows.some((r) => r.value > 0)
    ? rows.filter((r) => r.value > 0)
    : [{ name: 'Empty', value: 1, pct: 100, color: '#E2E8F0' }];

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between w-full">
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-2.5 mb-3 shrink-0">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
          <PieChartIcon className="w-4 h-4 stroke-[2.2]" />
        </div>
        <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
          Content Status
        </h3>
      </div>

      {/* Donut & Legend Breakdown */}
      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 py-1">
        <div className="relative w-[160px] h-[160px] min-w-[160px] min-h-[160px] shrink-0 flex items-center justify-center">
          <PieChart width={160} height={160}>
            <Pie
              data={pieData}
              cx={80}
              cy={80}
              innerRadius={48}
              outerRadius={72}
              startAngle={90}
              endAngle={-270}
              dataKey="value"
              stroke="none"
              isAnimationActive={false}
            >
              {pieData.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomStatusTooltip />} />
          </PieChart>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
            <span className="text-[21px] sm:text-[22px] font-black text-slate-900 leading-tight tabular-nums">
              {totalItems.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] font-bold text-slate-500 mt-0.5 whitespace-nowrap">
              Total Items
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0 w-full space-y-1.5 sm:space-y-2">
          {rows.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-3 text-[12px] sm:text-[12.5px] group/item hover:bg-slate-50/90 px-2.5 py-1.5 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0 shadow-2xs group-hover/item:scale-125 transition-transform"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-semibold text-slate-700 truncate group-hover/item:text-slate-900 transition-colors">
                  {item.name}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
                <span className="font-black text-slate-900">{item.value}</span>
                <span className="text-slate-500 font-semibold">({item.pct}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
