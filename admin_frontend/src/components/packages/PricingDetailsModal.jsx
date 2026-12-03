import React from 'react';
import { BadgePercent, Tag, Calendar } from 'lucide-react';
import PackageModalShell from './PackageModalShell';

export function PricingDetailsModal({ detail, isOpen, onClose, onEdit }) {
  if (!detail) return null;
  const isPackage = detail.kind === 'package';
  const item = detail.data;

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={BadgePercent}
      title={isPackage ? item.packageName : item.title}
      subtitle={isPackage ? 'Package pricing breakdown' : 'Promotional offer details'}
      size="medium"
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(detail);
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold cursor-pointer"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="space-y-4 text-[12.5px]">
        {isPackage ? (
          <div className="grid grid-cols-2 gap-3 bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">Original Price</span>
              <span className="font-bold text-slate-700 line-through">
                ₹{item.originalPrice.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">Offer Price</span>
              <span className="font-black text-indigo-700 text-[15px]">
                ₹{item.offerPrice.toLocaleString('en-IN')}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">Discount</span>
              <span className="inline-flex mt-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                {item.discountLabel}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">Validity</span>
              <span className="font-semibold text-slate-800 block mt-1">{item.validity}</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">Offer Type</span>
              <span className="inline-flex mt-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[11px] font-bold">
                <Tag className="w-3 h-3 mr-1" /> {item.offerType}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 font-medium block">Discount</span>
              <span className="font-black text-emerald-700 text-[15px] block mt-1">
                {item.discount}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-[11px] text-slate-400 font-medium block">
                Applicable Packages
              </span>
              <span className="font-bold text-slate-900">{item.applicablePackages}</span>
            </div>
            <div className="col-span-2">
              <span className="text-[11px] text-slate-400 font-medium block">Validity Period</span>
              <span className="font-semibold text-slate-800 inline-flex items-center gap-1 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                {item.validityPeriod === '-' ? 'Ongoing (No expiry)' : item.validityPeriod}
              </span>
            </div>
          </div>
        )}
      </div>
    </PackageModalShell>
  );
}

export default PricingDetailsModal;
