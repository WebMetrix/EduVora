import React from 'react';

const getInitials = (name = '') => {
  const parts = String(name || 'U').trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0]?.slice(0, 2) || 'U').toUpperCase();
};

export function DashboardAvatar({ src, name = 'User', className = 'w-7 h-7' }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${className} rounded-full object-cover shrink-0 border border-slate-200/80 transition-transform duration-300 group-hover:scale-110 group-hover:shadow-xs`}
      />
    );
  }
  return (
    <span
      className={`${className} rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-extrabold shrink-0 border border-indigo-200/60 transition-transform duration-300 group-hover:scale-110`}
    >
      {getInitials(name)}
    </span>
  );
}

export function DynamicPackageBadge({ pkg }) {
  const label = pkg || 'No Package';
  const lower = label.toLowerCase();
  let cls = 'bg-indigo-50 text-indigo-700 border-indigo-200/60';
  if (lower.includes('bronze')) cls = 'bg-amber-50 text-amber-800 border-amber-200/70';
  else if (lower.includes('silver')) cls = 'bg-slate-100 text-slate-700 border-slate-300/70';
  else if (lower.includes('gold')) cls = 'bg-yellow-50 text-yellow-700 border-yellow-200/70';
  else if (lower.includes('diamond')) cls = 'bg-purple-50 text-purple-700 border-purple-200/70';
  else if (lower.includes('no package')) cls = 'bg-slate-50 text-slate-500 border-slate-200/70';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap ${cls}`}
    >
      {label}
    </span>
  );
}
