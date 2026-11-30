import React, { useState, useEffect } from 'react';
import {
  Layers,
  BookOpen,
  Headphones,
  Crown,
  Star,
  Gem,
  Check,
  AlertTriangle,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import PackageModalShell from './PackageModalShell';

export const ACCESS_PACKAGE_META = {
  'Starter Package': {
    Icon: Crown,
    badgeClass: 'bg-indigo-50 text-indigo-600 border-indigo-200/70',
    sampleEbooks: ['AI for Everyone', 'Digital Productivity', 'Smart Time Systems'],
    sampleAudio: ['AI for Everyone (Audio)', 'Deep Work Audio', 'Morning Focus'],
  },
  'Growth Package': {
    Icon: Star,
    badgeClass: 'bg-sky-50 text-sky-600 border-sky-200/70',
    sampleEbooks: ['AI for Business', 'Personal Finance', 'Habit Engineering'],
    sampleAudio: ['Business AI (Audio)', 'Cashflow Habits', 'Growth Blueprint'],
  },
  'Pro Package': {
    Icon: Gem,
    badgeClass: 'bg-amber-50 text-amber-500 border-amber-200/70',
    sampleEbooks: ['Leadership Mastery', 'Business Strategy', 'Team Scaling'],
    sampleAudio: ['Strategic Negotiation', 'Executive Mindset', 'Scale Systems'],
  },
  'Elite Package': {
    Icon: Crown,
    badgeClass: 'bg-rose-50 text-rose-500 border-rose-200/70',
    sampleEbooks: ['AI Mastery', 'Entrepreneur Mindset', 'Global Venture Playbook'],
    sampleAudio: ['Founder Keynote Series', 'Wealth Architecture', 'VIP Mentorship Audio'],
  },
};

const formatStamp = () => {
  const now = new Date();
  const datePart = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart}, ${timePart}`;
};

export function AccessPackageIcon({ packageName }) {
  const meta =
    ACCESS_PACKAGE_META[packageName] || ACCESS_PACKAGE_META['Starter Package'];
  const Icon = meta.Icon;
  return (
    <span
      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${meta.badgeClass}`}
    >
      <Icon className="w-4 h-4" />
    </span>
  );
}

export function AccessMappingFormModal({ isOpen, onClose, initialMapping, onSave }) {
  const isEditing = Boolean(initialMapping);
  const [form, setForm] = useState({
    packageName: 'Starter Package',
    ebooksMapped: 3,
    audiobooksMapped: 3,
    active: true,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialMapping) {
      setForm({
        packageName: initialMapping.packageName,
        ebooksMapped: initialMapping.ebooksMapped,
        audiobooksMapped: initialMapping.audiobooksMapped,
        active: initialMapping.active,
      });
    } else {
      setForm({
        packageName: 'Growth Package',
        ebooksMapped: 5,
        audiobooksMapped: 5,
        active: true,
      });
    }
  }, [isOpen, initialMapping]);

  if (!isOpen) return null;

  const ebooksNum = Math.max(0, Number(form.ebooksMapped) || 0);
  const audioNum = Math.max(0, Number(form.audiobooksMapped) || 0);
  const totalContent = ebooksNum + audioNum;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (totalContent === 0) {
      setError('Map at least 1 eBook or Audio Book to this package.');
      return;
    }

    onSave({
      ...(initialMapping || {}),
      id: initialMapping?.id || `cam-${Date.now()}`,
      packageName: form.packageName,
      ebooksMapped: ebooksNum,
      audiobooksMapped: audioNum,
      totalContent,
      active: form.active,
      lastUpdated: formatStamp(),
    });
  };

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      icon={Layers}
      title={isEditing ? `Edit ${initialMapping.packageName}` : 'Create Access Mapping'}
      subtitle="Configure eBook and Audio Book access counts per package"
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

          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Package Tier *
            </label>
            <CustomSelect
              value={form.packageName}
              onChange={(val) => setForm({ ...form, packageName: val })}
              options={[
                { label: 'Starter Package', value: 'Starter Package' },
                { label: 'Growth Package', value: 'Growth Package' },
                { label: 'Pro Package', value: 'Pro Package' },
                { label: 'Elite Package', value: 'Elite Package' },
              ]}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
              textClassName="text-[12.5px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                eBooks Mapped
              </label>
              <input
                type="number"
                min="0"
                max="100"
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
                Audio Books Mapped
              </label>
              <input
                type="number"
                min="0"
                max="100"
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
            <span className="font-bold text-indigo-900">Total Content Items Unlocked</span>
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

export function AccessMappingDetailsModal({ mapping, isOpen, onClose, onEdit }) {
  if (!mapping) return null;
  const meta =
    ACCESS_PACKAGE_META[mapping.packageName] || ACCESS_PACKAGE_META['Starter Package'];

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={Layers}
      title={mapping.packageName}
      subtitle={`Updated ${mapping.lastUpdated}`}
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
        <div className="grid grid-cols-3 gap-2.5 bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-2xs">
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">eBooks</span>
            <span className="font-black text-indigo-700 text-[16px] inline-flex items-center gap-1 mt-0.5">
              <BookOpen className="w-4 h-4" /> {mapping.ebooksMapped}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Audio Books</span>
            <span className="font-black text-sky-700 text-[16px] inline-flex items-center gap-1 mt-0.5">
              <Headphones className="w-4 h-4" /> {mapping.audiobooksMapped}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Total Content</span>
            <span className="font-black text-slate-900 text-[16px] block mt-0.5">
              {mapping.totalContent}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl border border-indigo-100 bg-indigo-50/40 space-y-1.5">
            <p className="text-[11.5px] font-bold text-indigo-800 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Unlocked eBooks Preview
            </p>
            {meta.sampleEbooks.map((t) => (
              <p key={t} className="text-[11.5px] font-medium text-slate-700">
                • {t}
              </p>
            ))}
          </div>

          <div className="p-3 rounded-xl border border-sky-100 bg-sky-50/40 space-y-1.5">
            <p className="text-[11.5px] font-bold text-sky-800 flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5" /> Unlocked Audio Preview
            </p>
            {meta.sampleAudio.map((t) => (
              <p key={t} className="text-[11.5px] font-medium text-slate-700">
                • {t}
              </p>
            ))}
          </div>
        </div>
      </div>
    </PackageModalShell>
  );
}

export function DeleteAccessMappingModal({ mapping, isOpen, onClose, onConfirm }) {
  if (!mapping) return null;

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={AlertTriangle}
      title="Delete Access Mapping"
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
        Remove content access configuration for{' '}
        <span className="font-bold text-slate-900">{mapping.packageName}</span>?
      </p>
    </PackageModalShell>
  );
}
