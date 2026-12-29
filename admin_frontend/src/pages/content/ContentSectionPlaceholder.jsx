import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowLeft } from 'lucide-react';

export default function ContentSectionPlaceholder({ title, subtitle }) {
  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            {title}
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            {subtitle}
          </p>
        </div>

        <nav className="hidden sm:flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap shrink-0 sm:pt-1">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            to="/content/overview"
            className="hover:text-indigo-600 transition-colors cursor-pointer"
          >
            Content &amp; Legal
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">{title}</span>
        </nav>
      </div>

      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-8 sm:p-12 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 flex flex-col items-center justify-center text-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
          <BookOpen className="w-6 h-6" />
        </div>
        <h2 className="text-[16px] sm:text-[18px] font-black text-slate-900">{title}</h2>
        <p className="text-[12.5px] sm:text-[13.5px] text-slate-500 max-w-md font-medium">
          {subtitle}
        </p>
        <Link
          to="/content/overview"
          className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Content &amp; Legal Overview</span>
        </Link>
      </div>
    </div>
  );
}
