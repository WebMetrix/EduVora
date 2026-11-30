import React, { useState, useEffect } from 'react';
import {
  GitBranch,
  BookOpen,
  Headphones,
  KeyRound,
  Check,
  AlertTriangle,
  Boxes,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import PackageModalShell from './PackageModalShell';

export const PACKAGE_PILL_STYLES = {
  'Starter Package': 'bg-indigo-100/80 text-indigo-700 border-indigo-200/70',
  'Pro Package': 'bg-sky-100/80 text-sky-700 border-sky-200/70',
  'Premium Package': 'bg-emerald-100/80 text-emerald-700 border-emerald-200/70',
  'Elite Package': 'bg-amber-100/80 text-amber-800 border-amber-200/80',
};

export const PACKAGE_NAMES = [
  'Starter Package',
  'Pro Package',
  'Premium Package',
  'Elite Package',
];

export const ACCESS_TYPES = ['Full Access', 'Preview Only', '90-Day Access'];

export function MappingFormModal({ isOpen, onClose, initialMapping, onSave }) {
  const isEditing = Boolean(initialMapping);
  const [form, setForm] = useState({
    packageName: 'Starter Package',
    productType: 'eBook',
    productTitle: '',
    accessType: 'Full Access',
    active: true,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialMapping) {
      setForm({
        packageName: initialMapping.packageName,
        productType: initialMapping.productType,
        productTitle: initialMapping.productTitle,
        accessType: initialMapping.accessType,
        active: initialMapping.active,
      });
    } else {
      setForm({
        packageName: 'Starter Package',
        productType: 'eBook',
        productTitle: '',
        accessType: 'Full Access',
        active: true,
      });
    }
  }, [isOpen, initialMapping]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.productTitle.trim()) {
      setError('Please enter or select a Product Title.');
      return;
    }

    onSave({
      ...(initialMapping || {}),
      id: initialMapping?.id || `map-${Date.now()}`,
      packageName: form.packageName,
      productType: form.productType,
      productTitle: form.productTitle.trim(),
      accessType: form.accessType,
      active: form.active,
    });
  };

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      icon={GitBranch}
      title={isEditing ? 'Edit Product Mapping' : 'Create Product Mapping'}
      subtitle="Link an eBook or Audio Book to a purchasable package tier"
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
            {isEditing ? 'Save Mapping' : 'Create Mapping'}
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
              Target Package *
            </label>
            <CustomSelect
              value={form.packageName}
              onChange={(val) => setForm({ ...form, packageName: val })}
              options={PACKAGE_NAMES.map((p) => ({ label: p, value: p }))}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
              textClassName="text-[12.5px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Product Type *
              </label>
              <CustomSelect
                value={form.productType}
                onChange={(val) => setForm({ ...form, productType: val })}
                options={[
                  { label: 'eBook', value: 'eBook' },
                  { label: 'Audio Book', value: 'Audio Book' },
                ]}
                buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
                textClassName="text-[12.5px] font-bold text-slate-700"
                iconClassName="w-3.5 h-3.5 text-slate-400"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Access Type *
              </label>
              <CustomSelect
                value={form.accessType}
                onChange={(val) => setForm({ ...form, accessType: val })}
                options={ACCESS_TYPES.map((a) => ({ label: a, value: a }))}
                buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
                textClassName="text-[12.5px] font-bold text-slate-700"
                iconClassName="w-3.5 h-3.5 text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Product Title *
            </label>
            <input
              type="text"
              value={form.productTitle}
              onChange={(e) => {
                setError('');
                setForm({ ...form, productTitle: e.target.value });
              }}
              placeholder={
                form.productType === 'eBook'
                  ? 'e.g. AI for Beginners'
                  : 'e.g. AI for Beginners (Audio)'
              }
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-[12.5px] font-semibold text-slate-900 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer text-[12.5px] font-bold text-slate-700 pt-1">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded"
            />
            <span>Mapping Active (Unlocks immediately on purchase)</span>
          </label>
      </div>
    </PackageModalShell>
  );
}

export function MappingDetailsModal({ mapping, isOpen, onClose, onEdit }) {
  if (!mapping) return null;
  const pkgPill =
    PACKAGE_PILL_STYLES[mapping.packageName] || PACKAGE_PILL_STYLES['Starter Package'];
  const isEbook = mapping.productType === 'eBook';

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={Boxes}
      title="Mapping Details"
      subtitle="Bundle access configuration"
      size="medium"
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(mapping);
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
          >
            Edit Mapping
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
        <div className="grid grid-cols-2 gap-3 bg-white rounded-xl p-4 border border-slate-200/80 shadow-2xs">
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Package Tier</span>
            <span
              className={`mt-1 inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${pkgPill}`}
            >
              {mapping.packageName}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Product Type</span>
            <span
              className={`mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                isEbook
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200/70'
                  : 'bg-amber-50 text-amber-700 border-amber-200/70'
              }`}
            >
              {isEbook ? <BookOpen className="w-3 h-3" /> : <Headphones className="w-3 h-3" />}
              {mapping.productType}
            </span>
          </div>
          <div className="col-span-2">
            <span className="text-[11px] text-slate-400 font-medium block">Mapped Content</span>
            <p className="font-black text-slate-900 text-[14px] mt-0.5">
              {mapping.productTitle}
            </p>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Access Level</span>
            <span className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-bold">
              <KeyRound className="w-3 h-3" /> {mapping.accessType}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Status</span>
            <span
              className={`mt-1 inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                mapping.active
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {mapping.active ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>
    </PackageModalShell>
  );
}

export function DeleteMappingModal({ mapping, isOpen, onClose, onConfirm }) {
  if (!mapping) return null;

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={AlertTriangle}
      title="Remove Product Mapping"
      subtitle="Confirm unlinking product"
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
            <Check className="w-3.5 h-3.5" /> Remove Mapping
          </button>
        </div>
      }
    >
      <p className="text-[12.5px] text-slate-600 py-1">
        Unlink <span className="font-bold text-slate-900">{mapping.productTitle}</span> from{' '}
        <span className="font-bold text-indigo-700">{mapping.packageName}</span>?
      </p>
    </PackageModalShell>
  );
}
