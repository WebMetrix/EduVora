import React, { useState, useEffect } from 'react';
import { Layers } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import PackageModalShell from './PackageModalShell';

export function AccessMappingFormModal({ isOpen, onClose, initialMapping, packages = [], onSave }) {
  const isEditing = Boolean(initialMapping);
  const [form, setForm] = useState({
    packageId: '',
    packageName: '',
    accessLevel: 'Full Access',
    ebooksMapped: 0,
    audiobooksMapped: 0,
    active: true,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    const defaultPkg = packages[0] || {};
    if (initialMapping) {
      setForm({
        packageId: String(initialMapping.packageId || defaultPkg.packageId || ''),
        packageName: initialMapping.packageName || defaultPkg.packageName || '',
        accessLevel: initialMapping.accessLevel || 'Full Access',
        ebooksMapped: initialMapping.ebooksMapped ?? 0,
        audiobooksMapped: initialMapping.audiobooksMapped ?? 0,
        active: initialMapping.active ?? true,
      });
    } else {
      setForm({
        packageId: String(defaultPkg.packageId || ''),
        packageName: defaultPkg.packageName || '',
        accessLevel: 'Full Access',
        ebooksMapped: 0,
        audiobooksMapped: 0,
        active: true,
      });
    }
  }, [isOpen, initialMapping, packages]);

  if (!isOpen) return null;

  const ebooksNum = Math.max(0, Number(form.ebooksMapped) || 0);
  const audioNum = Math.max(0, Number(form.audiobooksMapped) || 0);
  const totalContent = ebooksNum + audioNum;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.packageId) {
      setError('Please select a Package.');
      return;
    }

    const pkg = packages.find((p) => String(p.packageId) === String(form.packageId));
    onSave({
      packageId: Number(form.packageId),
      packageName: pkg?.packageName || form.packageName,
      accessLevel: form.accessLevel,
      ebooksMapped: ebooksNum > 0 ? ebooksNum : null,
      audiobooksMapped: audioNum > 0 ? audioNum : null,
      active: form.active,
    });
  };

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      icon={Layers}
      title={isEditing ? `Edit ${form.packageName}` : 'Configure Access Mapping'}
      subtitle="Configure eBook and Audio Book access settings per package"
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
            {isEditing ? 'Update Mapping' : 'Save Mapping'}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Package Tier *
            </label>
            <CustomSelect
              value={form.packageId}
              onChange={(val) => {
                const pkg = packages.find((p) => String(p.packageId) === String(val));
                setForm({ ...form, packageId: val, packageName: pkg?.packageName || '' });
              }}
              options={packages.map((p) => ({
                label: p.packageName,
                value: String(p.packageId),
              }))}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
              textClassName="text-[12.5px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Access Level
            </label>
            <CustomSelect
              value={form.accessLevel}
              onChange={(val) => setForm({ ...form, accessLevel: val })}
              options={[
                { label: 'Full Access', value: 'Full Access' },
                { label: 'Limited Access', value: 'Limited Access' },
              ]}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
              textClassName="text-[12.5px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              eBooks Count Override (0 = Live)
            </label>
            <input
              type="number"
              min="0"
              max="500"
              value={form.ebooksMapped}
              onChange={(e) => {
                setError('');
                setForm({ ...form, ebooksMapped: e.target.value });
              }}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Audio Count Override (0 = Live)
            </label>
            <input
              type="number"
              min="0"
              max="500"
              value={form.audiobooksMapped}
              onChange={(e) => {
                setError('');
                setForm({ ...form, audiobooksMapped: e.target.value });
              }}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[13px] font-bold text-slate-900 focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100 text-[12px]">
          <span className="font-bold text-indigo-900">Configured Content Items</span>
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-600 text-white font-black">
            {totalContent}
          </span>
        </div>

        <label className="inline-flex items-center gap-2.5 cursor-pointer text-[12.5px] font-bold text-slate-700 pt-1">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
            className="w-4 h-4 accent-indigo-600 rounded"
          />
          <span>Access Mapping Active</span>
        </label>
      </div>
    </PackageModalShell>
  );
}

export default AccessMappingFormModal;
