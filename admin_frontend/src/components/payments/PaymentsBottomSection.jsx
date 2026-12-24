import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  Layers, Clock, ArrowRight, Crown, Diamond, Star, Sparkles
} from 'lucide-react';

const PACKAGE_VISUALS = [
  { icon: Crown, badgeCls: 'bg-rose-50 text-rose-600 border-rose-200/80' },
  { icon: Diamond, badgeCls: 'bg-amber-50 text-amber-600 border-amber-200/80' },
  { icon: Star, badgeCls: 'bg-sky-50 text-sky-600 border-sky-200/80' },
  { icon: Sparkles, badgeCls: 'bg-indigo-50 text-indigo-600 border-indigo-200/80' },
];

const getPackageVisual = (name = '', idx = 0) => {
  const lower = String(name).toLowerCase();
  if (lower.includes('diamond')) return PACKAGE_VISUALS[0];
  if (lower.includes('gold')) return PACKAGE_VISUALS[1];
  if (lower.includes('silver')) return PACKAGE_VISUALS[2];
  if (lower.includes('bronze')) return PACKAGE_VISUALS[3];
  return PACKAGE_VISUALS[idx % PACKAGE_VISUALS.length];
};

const STATUS_BADGES = {
  Paid: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', dot: 'bg-emerald-500' },
  Successful: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', dot: 'bg-emerald-500' },
  Pending: { pill: 'bg-amber-50 text-amber-700 border-amber-200/70', dot: 'bg-amber-500' },
  Failed: { pill: 'bg-rose-50 text-rose-700 border-rose-200/70', dot: 'bg-rose-500' },
  Refunded: { pill: 'bg-sky-50 text-sky-700 border-sky-200/70', dot: 'bg-sky-500' },
};

const renderStatusPill = (status) => {
  const cfg = STATUS_BADGES[status] || STATUS_BADGES.Pending;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] xl:text-[10.5px] font-bold border whitespace-nowrap shadow-2xs ${cfg.pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      <span>{status}</span>
    </span>
  );
};

const splitDateTime = (val = '') => {
  const parts = String(val).split(',');
  if (parts.length >= 2) {
    return { date: `${parts[0].trim()},`, time: parts.slice(1).join(',').trim() };
  }
  return { date: val, time: '' };
};

// Minimum container width required for side-by-side 5/7 layout without horizontal scroll on either table
const SIDE_BY_SIDE_MIN_WIDTH = 980;

export function PaymentsOverviewBottom({
  packageBreakdown = [],
  recentPayments = [],
  onViewAll,
  onSelectPayment,
}) {
  const containerRef = useRef(null);
  const [stackTables, setStackTables] = useState(false);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return undefined;

    const updateLayout = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0) {
        setStackTables(width < SIDE_BY_SIDE_MIN_WIDTH);
      }
    };

    updateLayout();
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(updateLayout);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateLayout);
    return () => window.removeEventListener('resize', updateLayout);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`grid grid-cols-1 gap-4 sm:gap-5 items-stretch ${
        stackTables ? '' : 'lg:grid-cols-12'
      }`}
    >
      {/* Left: Payments by Package */}
      <div
        className={`${
          stackTables ? '' : 'lg:col-span-5'
        } relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.10)] hover:border-indigo-300 transition-all duration-300 group flex flex-col`}
      >
        <div className="absolute top-0 right-0 w-44 h-44 bg-indigo-400/8 rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        <div className="relative z-10 px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
            <Layers className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-slate-900 tracking-tight">
            Payments by Package
          </h3>
        </div>

        {/* Desktop Table */}
        <div className="relative z-10 hidden sm:flex flex-col flex-1 overflow-x-auto">
          <table className="w-full h-full text-left text-[10.5px] xl:text-[11px]">
            <thead>
              <tr className="h-[48px] border-b border-slate-200/60 text-slate-600 font-bold bg-slate-50/50">
                <th className="py-2.5 pl-4 pr-2 whitespace-nowrap">Package</th>
                <th className="py-2.5 px-2 text-center whitespace-nowrap">Transactions</th>
                <th className="py-2.5 px-2 leading-tight whitespace-nowrap">
                  <span className="block">Amount</span>
                  <span className="block">(₹)</span>
                </th>
                <th className="py-2.5 pl-2 pr-4 text-right leading-tight whitespace-nowrap">
                  <span className="block">Success</span>
                  <span className="block">Rate</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35">
              {packageBreakdown.length > 0 ? (
                packageBreakdown.map((pkg, idx) => {
                  const visual = getPackageVisual(pkg.name, idx);
                  const PkgIcon = visual.icon;
                  return (
                    <tr
                      key={pkg.packageId || pkg.name}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-3.5 pl-3.5 pr-1.5">
                        <div className="flex items-center gap-1.5 xl:gap-2">
                          <span
                            className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${visual.badgeCls}`}
                          >
                            <PkgIcon className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-bold text-slate-800 whitespace-nowrap">{pkg.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-1.5 text-center font-bold text-slate-700">{pkg.txns}</td>
                      <td className="py-3.5 px-1.5 font-black text-slate-900 whitespace-nowrap tabular-nums">{pkg.amount}</td>
                      <td className="py-3.5 pl-1.5 pr-3.5 text-right">
                        <span className="inline-flex px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[10px] xl:text-[10.5px] font-bold">
                          {pkg.rate}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400 font-semibold">
                    No package payment summary available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile List */}
        <div className="relative z-10 sm:hidden p-3 space-y-2">
          {packageBreakdown.length > 0 ? (
            packageBreakdown.map((pkg, idx) => {
              const visual = getPackageVisual(pkg.name, idx);
              const PkgIcon = visual.icon;
              return (
                <div
                  key={pkg.packageId || pkg.name}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-100 bg-slate-50/50"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${visual.badgeCls}`}
                    >
                      <PkgIcon className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold text-slate-900 truncate">{pkg.name}</p>
                      <p className="text-[10.5px] text-slate-500 font-medium">{pkg.txns} txns</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[12.5px] font-black text-slate-900">{pkg.amount}</p>
                    <span className="inline-flex px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold mt-0.5">
                      {pkg.rate}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-6 text-center text-[12px] font-semibold text-slate-400">
              No package payment summary available.
            </div>
          )}
        </div>
      </div>

      {/* Right: Recent Payments */}
      <div
        className={`${
          stackTables ? '' : 'lg:col-span-7'
        } relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.10)] hover:border-indigo-300 transition-all duration-300 group flex flex-col`}
      >
        <div className="absolute top-0 right-0 w-52 h-52 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        <div className="relative z-10 px-4 sm:px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs">
              <Clock className="w-4 h-4 stroke-[2.2]" />
            </div>
            <h3 className="text-[14.5px] sm:text-[15.5px] font-black text-slate-900 tracking-tight">
              Recent Payments
            </h3>
          </div>

          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-[12px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Desktop Table */}
        <div className="relative z-10 hidden md:block flex-1 overflow-x-auto">
          <table className="w-full text-left text-[10.5px] xl:text-[11px]">
            <thead>
              <tr className="h-[48px] border-b border-slate-200/60 text-slate-600 font-bold bg-slate-50/50">
                <th className="py-2.5 pl-3 pr-1.5 whitespace-nowrap">Txn ID</th>
                <th className="py-2.5 px-1.5 whitespace-nowrap">Order ID</th>
                <th className="py-2.5 px-1.5 whitespace-nowrap">User</th>
                <th className="py-2.5 px-1.5 leading-tight whitespace-nowrap">
                  <span className="block">Amount</span>
                  <span className="block">(₹)</span>
                </th>
                <th className="py-2.5 px-1.5 text-center whitespace-nowrap">Status</th>
                <th className="py-2.5 pl-1.5 pr-3.5 leading-tight whitespace-nowrap">
                  <span className="block">Date &amp;</span>
                  <span className="block">Time</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35">
              {recentPayments.length > 0 ? (
                recentPayments.slice(0, 5).map((row) => {
                  const dt = splitDateTime(row.orderDate);
                  return (
                    <tr
                      key={row.paymentId || row.txnId}
                      onClick={() => onSelectPayment?.(row)}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer"
                    >
                      <td
                        className={`py-2.5 pl-3 pr-1.5 font-bold text-indigo-600 group-hover/row:text-indigo-800 underline underline-offset-2 decoration-indigo-300 ${
                          row.txnId ? 'max-w-[78px] xl:max-w-[96px] 2xl:max-w-[125px] truncate' : 'min-w-[105px] whitespace-normal no-underline'
                        }`}
                        title={row.txnId || 'Not generated yet'}
                      >
                        {row.txnId || <span className="italic text-slate-400 font-semibold text-[11px]">Not generated yet</span>}
                      </td>
                      <td
                        className="py-2.5 px-1.5 font-semibold text-slate-700 max-w-[98px] xl:max-w-[122px] 2xl:max-w-[155px] truncate"
                        title={row.orderId}
                      >
                        {row.orderId}
                      </td>
                      <td
                        className="py-2.5 px-1.5 font-bold text-slate-900 max-w-[95px] xl:max-w-[115px] 2xl:max-w-[145px] truncate"
                        title={row.name}
                      >
                        {row.name}
                      </td>
                      <td className="py-2.5 px-1.5 font-black text-slate-900 whitespace-nowrap tabular-nums">
                        ₹{row.amount}
                      </td>
                      <td className="py-2.5 px-1.5 text-center">{renderStatusPill(row.paymentStatus)}</td>
                      <td className="py-2.5 pl-1.5 pr-3.5 font-medium leading-tight whitespace-nowrap">
                        <span className="block font-semibold text-slate-700">{dt.date}</span>
                        {dt.time && (
                          <span className="block text-[10px] text-slate-400">{dt.time}</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">
                    No recent payments found for the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="relative z-10 md:hidden p-3 space-y-2.5">
          {recentPayments.length > 0 ? (
            recentPayments.slice(0, 5).map((row) => (
              <div
                key={row.paymentId || row.txnId}
                onClick={() => onSelectPayment?.(row)}
                className="p-3 rounded-xl border border-slate-200/80 bg-white hover:border-indigo-300 transition-all space-y-2 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className={`text-[12px] font-extrabold text-indigo-600 truncate ${row.txnId ? 'underline underline-offset-2' : ''}`}>
                      {row.txnId || <span className="italic text-slate-400 font-semibold">Not generated yet</span>}
                    </p>
                    <p className="text-[10.5px] font-semibold text-slate-400">{row.orderId}</p>
                  </div>
                  {renderStatusPill(row.paymentStatus)}
                </div>
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-bold text-slate-800">{row.name}</span>
                  <span className="font-black text-slate-900">₹{row.amount}</span>
                </div>
                <p className="text-[10.5px] text-slate-400 font-medium">{row.orderDate}</p>
              </div>
            ))
          ) : (
            <div className="py-6 text-center text-[12px] font-semibold text-slate-400">
              No recent payments found for the selected filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
