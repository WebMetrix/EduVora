import React, { useState, useEffect } from 'react';
import {
  BadgePercent,
  Tag,
  Flame,
  PartyPopper,
  Feather,
  Users,
  Check,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import PackageModalShell from './PackageModalShell';

export const OFFER_THEMES = [
  { id: 'diwali', label: 'Festive Amber', Icon: Flame, bg: 'bg-amber-50 text-amber-600 border-amber-200/70' },
  { id: 'newyear', label: 'Celebration Pink', Icon: PartyPopper, bg: 'bg-rose-50 text-rose-600 border-rose-200/70' },
  { id: 'earlybird', label: 'Sky Teal', Icon: Feather, bg: 'bg-sky-50 text-sky-600 border-sky-200/70' },
  { id: 'referral', label: 'Network Violet', Icon: Users, bg: 'bg-indigo-50 text-indigo-600 border-indigo-200/70' },
];

export function OfferIconTile({ themeId }) {
  const theme = OFFER_THEMES.find((t) => t.id === themeId) || OFFER_THEMES[0];
  const Icon = theme.Icon;
  return (
    <span
      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${theme.bg}`}
    >
      <Icon className="w-4 h-4" />
    </span>
  );
}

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

export function PricingDeleteModal({ target, isOpen, onClose, onConfirm }) {
  if (!target) return null;
  const label =
    target.kind === 'package' ? target.data.packageName : target.data.title;

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={AlertTriangle}
      title={target.kind === 'package' ? 'Remove Pricing Row' : 'Delete Offer'}
      subtitle="Confirm removal"
      size="compact"
      borderTone="border-rose-100"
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
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-bold cursor-pointer inline-flex items-center gap-1"
          >
            <Check className="w-3.5 h-3.5" /> Confirm Delete
          </button>
        </div>
      }
    >
      <p className="text-[12.5px] text-slate-600 py-1">
        Are you sure you want to remove{' '}
        <span className="font-bold text-slate-900">{label}</span>?
      </p>
    </PackageModalShell>
  );
}
