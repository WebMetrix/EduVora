import React, { useState, useEffect } from 'react';
import { Tag } from 'lucide-react';
import PackageModalShell from './PackageModalShell';

export function PackagePricingEditModal({ item, isOpen, onClose, onSave }) {
  const [form, setForm] = useState({
    originalPrice: '1999',
    offerPrice: '1199',
    validity: '',
    active: true,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !item) return;
    setError('');
    setForm({
      originalPrice: String(item.originalPrice),
      offerPrice: String(item.offerPrice),
      validity: item.validity === '-' ? '' : item.validity,
      active: item.active,
    });
  }, [isOpen, item]);

  if (!isOpen || !item) return null;

  const mrpNum = Number(form.originalPrice) || 0;
  const offerNum = Number(form.offerPrice) || 0;
  const discountPct =
    mrpNum > offerNum && mrpNum > 0 ? Math.round(((mrpNum - offerNum) / mrpNum) * 100) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (offerNum <= 0 || mrpNum < offerNum) {
      setError('Offer Price must be greater than 0 and cannot exceed Original Price.');
      return;
    }
    onSave({
      ...item,
      originalPrice: mrpNum,
      offerPrice: offerNum,
      discountLabel: `${discountPct}% OFF`,
      validity: form.validity.trim() || '-',
      active: form.active,
    });
  };

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      icon={Tag}
      title={`Edit ${item.packageName}`}
      subtitle="Update original and discounted pricing"
      size="medium"
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
          >
            Save Pricing
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {error && (
          <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[12px] font-bold">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Original Price (₹)
            </label>
            <input
              type="number"
              min="1"
              value={form.originalPrice}
              onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Offer Price (₹)
            </label>
            <input
              type="number"
              min="1"
              value={form.offerPrice}
              onChange={(e) => setForm({ ...form, offerPrice: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] font-black text-indigo-700 focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/70 text-[12px]">
          <span className="font-bold text-emerald-800">Computed Discount</span>
          <span className="font-black text-emerald-700">{discountPct}% OFF</span>
        </div>

        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
            Validity (Optional)
          </label>
          <input
            type="text"
            value={form.validity}
            onChange={(e) => setForm({ ...form, validity: e.target.value })}
            placeholder="Leave blank for ongoing, or e.g. Until 31 Dec 2026"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[12.5px] text-slate-800 focus:outline-none focus:border-indigo-400"
          />
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer text-[12.5px] font-bold text-slate-700">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
            className="w-4 h-4 accent-indigo-600 rounded"
          />
          <span>Pricing Tier Active</span>
        </label>
      </div>
    </PackageModalShell>
  );
}

export default PackagePricingEditModal;
