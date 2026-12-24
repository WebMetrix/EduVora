import React from 'react';
import { Trophy, ArrowLeft } from 'lucide-react';

export default function RankSectionPlaceholder({ title, subtitle, onBackToOverview }) {
  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-8 sm:p-12 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 flex flex-col items-center justify-center text-center gap-3">
      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
        <Trophy className="w-6 h-6" />
      </div>
      <h2 className="text-[16px] sm:text-[18px] font-black text-slate-900">{title}</h2>
      <p className="text-[12.5px] sm:text-[13.5px] text-slate-500 max-w-md font-medium">
        {subtitle}
      </p>
      <button
        type="button"
        onClick={onBackToOverview}
        className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold transition-colors shadow-sm cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Ranks &amp; Achievements Overview</span>
      </button>
    </div>
  );
}
