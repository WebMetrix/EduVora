import React, { useState, useEffect } from 'react';
import { BadgePercent } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import PackageModalShell from './PackageModalShell';
import { OFFER_THEMES } from './pricingConfig';

export function OfferFormModal({ isOpen, onClose, initialOffer, onSave }) {
  const isEditing = Boolean(initialOffer);
  const [form, setForm] = useState({
    title: '',
    offerType: 'Percentage',
    discountValue: '20',
    applicablePackages: 'All Packages',
    validityPeriod: '',
    themeId: 'diwali',
    active: true,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialOffer) {
      const numericVal = initialOffer.discount.replace(/[^0-9.]/g, '');
      setForm({
        title: initialOffer.title,
        offerType: initialOffer.offerType,
        discountValue: numericVal || '10',
        applicablePackages: initialOffer.applicablePackages,
        validityPeriod: initialOffer.validityPeriod === '-' ? '' : initialOffer.validityPeriod,
        themeId: initialOffer.themeId || 'diwali',
        active: initialOffer.active,
      });
    } else {
      setForm({
        title: '',
        offerType: 'Percentage',
        discountValue: '25',
        applicablePackages: 'All Packages',
        validityPeriod: '01 Dec 2026 – 15 Dec 2026',
        themeId: 'diwali',
        active: true,
      });
    }
  }, [isOpen, initialOffer]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Offer Title is required.');
      return;
    }
    const valNum = Number(form.discountValue);
    if (!Number.isFinite(valNum) || valNum <= 0) {
      setError('Discount value must be greater than 0.');
      return;
    }
    if (form.offerType === 'Percentage' && valNum > 90) {
      setError('Percentage discount cannot exceed 90%.');
      return;
    }

    const formattedDiscount =
      form.offerType === 'Percentage'
        ? `${valNum}%`
        : `₹${valNum.toLocaleString('en-IN')}`;

    onSave({
      ...(initialOffer || {}),
      id: initialOffer?.id || `off-${Date.now()}`,
      title: form.title.trim(),
      offerType: form.offerType,
      discount: formattedDiscount,
      applicablePackages: form.applicablePackages.trim() || 'All Packages',
      validityPeriod: form.validityPeriod.trim() || '-',
      themeId: form.themeId,
      active: form.active,
    });
  };

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      icon={BadgePercent}
      title={isEditing ? `Edit ${initialOffer.title}` : 'Create New Offer'}
      subtitle="Configure promotional discount campaign & validity window"
      size="medium"
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-[12px] font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs cursor-pointer"
          >
            {isEditing ? 'Update Offer' : 'Create Offer'}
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

        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
            Offer Title *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => {
              setError('');
              setForm({ ...form, title: e.target.value });
            }}
            placeholder="e.g. Republic Day Mega Offer"
            className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-[12.5px] font-semibold text-slate-900 focus:outline-none focus:border-indigo-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Offer Type
            </label>
            <CustomSelect
              value={form.offerType}
              onChange={(val) => setForm({ ...form, offerType: val })}
              options={[
                { label: 'Percentage', value: 'Percentage' },
                { label: 'Fixed Amount', value: 'Fixed Amount' },
              ]}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
              textClassName="text-[12.5px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Discount ({form.offerType === 'Percentage' ? '%' : '₹'}) *
            </label>
            <input
              type="number"
              min="1"
              value={form.discountValue}
              onChange={(e) => {
                setError('');
                setForm({ ...form, discountValue: e.target.value });
              }}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] font-black text-indigo-700 focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Applicable Packages
            </label>
            <CustomSelect
              value={form.applicablePackages}
              onChange={(val) => setForm({ ...form, applicablePackages: val })}
              options={[
                { label: 'All Packages', value: 'All Packages' },
                { label: 'Growth, Pro', value: 'Growth, Pro' },
                { label: 'Pro, Elite', value: 'Pro, Elite' },
                { label: 'Starter Package', value: 'Starter Package' },
                { label: 'Elite Package', value: 'Elite Package' },
              ]}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
              textClassName="text-[12.5px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Validity Period
            </label>
            <input
              type="text"
              value={form.validityPeriod}
              onChange={(e) => setForm({ ...form, validityPeriod: e.target.value })}
              placeholder="Blank for ongoing, or 01 Nov – 10 Nov"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[12px] text-slate-800 focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-2">
            Campaign Badge Icon
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {OFFER_THEMES.map((t) => {
              const Icon = t.Icon;
              const selected = form.themeId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setForm({ ...form, themeId: t.id })}
                  className={`p-2 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                    selected
                      ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <span className={`w-7 h-7 rounded-lg border flex items-center justify-center ${t.bg}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-[11px] font-bold text-slate-700 truncate">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 cursor-pointer text-[12.5px] font-bold text-slate-700 pt-1">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
            className="w-4 h-4 accent-indigo-600 rounded"
          />
          <span>Offer Active</span>
        </label>
      </div>
    </PackageModalShell>
  );
}

export default OfferFormModal;
