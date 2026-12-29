import React from 'react';
import { Percent, Layers } from 'lucide-react';

export default function CommissionRulesCard({ rules = [], loading = false }) {
  const activeRules = Array.isArray(rules) ? rules : [];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm transition-shadow duration-300 hover:shadow-md hover:border-indigo-200">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-[#4f3bf3] shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-[15px] font-extrabold text-[#1a1446]">Active Commission Rules</h3>
            <p className="text-[12px] text-slate-500 font-medium">
              Live referral payout tiers configured per package and level
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
          {activeRules.length} {activeRules.length === 1 ? 'Rule' : 'Rules'}
        </span>
      </div>

      {loading ? (
        <div className="py-6 text-center text-[13px] font-medium text-slate-400">
          Loading commission rules...
        </div>
      ) : activeRules.length === 0 ? (
        <div className="py-6 px-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 text-center">
          <p className="text-[13px] font-bold text-slate-700">No active commission rules configured</p>
          <p className="text-[12px] text-slate-500 mt-1">
            Commission rates will appear here as soon as rules are published.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {activeRules.map((rule) => {
            const hasPct = Number(rule.CommissionPercentage || 0) > 0;
            const rateDisplay = hasPct
              ? `${Number(rule.CommissionPercentage)}%`
              : `₹${Number(rule.CommissionFlatAmount || 0).toLocaleString('en-IN')}`;
            return (
              <div
                key={rule.RuleID || `${rule.PackageName}-${rule.LevelNumber}`}
                className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 hover:bg-white hover:border-indigo-200 transition-all flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-slate-800 truncate">
                    {rule.PackageName || 'All Packages'}
                  </p>
                  <p className="text-[11.5px] font-semibold text-slate-500 mt-0.5">
                    Level {rule.LevelNumber ?? 1}
                    {rule.MinPackagePrice ? ` • Min ₹${Number(rule.MinPackagePrice).toLocaleString('en-IN')}` : ''}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-50 text-[#4f3bf3] border border-indigo-100 text-[13px] font-extrabold shrink-0">
                  {hasPct && <Percent className="w-3 h-3" />}
                  <span>{rateDisplay}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
