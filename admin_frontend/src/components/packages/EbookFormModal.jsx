import React, { useState, useEffect } from 'react';
import { BookOpen, Upload } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import PackageModalShell from './PackageModalShell';
import { EBOOK_COVER_THEMES } from './ebookConfig';

export function EbookFormModal({ isOpen, onClose, initialBook, onSave }) {
  const isEditing = Boolean(initialBook);
  const [form, setForm] = useState({
    code: '',
    title: '',
    description: '',
    category: 'Technology',
    pages: 180,
    fileSize: '6.5 MB',
    fileName: '',
    language: 'English',
    coverTheme: 'tech',
    active: true,
    visible: true,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialBook) {
      setForm({
        code: initialBook.code,
        title: initialBook.title,
        description: initialBook.description,
        category: initialBook.category,
        pages: initialBook.pages,
        fileSize: initialBook.fileSize,
        fileName: initialBook.fileName || `${initialBook.code.toLowerCase()}.pdf`,
        language: initialBook.language,
        coverTheme: initialBook.coverTheme || 'tech',
        active: initialBook.active,
        visible: initialBook.visible,
      });
    } else {
      setForm({
        code: `EBK00${Math.floor(Math.random() * 4) + 6}`,
        title: '',
        description: '',
        category: 'Technology',
        pages: 192,
        fileSize: '7.4 MB',
        fileName: '',
        language: 'English',
        coverTheme: 'tech',
        active: true,
        visible: true,
      });
    }
  }, [isOpen, initialBook]);

  if (!isOpen) return null;

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeMb = `${Math.max(0.2, file.size / (1024 * 1024)).toFixed(1)} MB`;
    setForm((prev) => ({
      ...prev,
      fileName: file.name,
      fileSize: sizeMb,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.code.trim()) {
      setError('EBook Title and Code are required.');
      return;
    }
    if ((Number(form.pages) || 0) <= 0) {
      setError('Pages must be greater than 0.');
      return;
    }

    const now = new Date();
    const createdLabel =
      initialBook?.createdOn ||
      `${now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })}, ${now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })}`;

    onSave({
      ...(initialBook || {}),
      id: initialBook?.id || `ebk-${Date.now()}`,
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      description:
        form.description.trim() || 'Comprehensive digital EBook resource included in learning packages.',
      category: form.category,
      pages: Number(form.pages),
      fileSize: form.fileSize.trim() || '6.5 MB',
      fileName: form.fileName || `${form.code.trim().toLowerCase()}.pdf`,
      language: form.language,
      createdOn: createdLabel,
      timestamp: initialBook?.timestamp || Date.now(),
      coverTheme: form.coverTheme,
      active: form.active,
      visible: form.visible,
    });
  };

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      icon={BookOpen}
      title={isEditing ? `Edit ${initialBook.title}` : 'Create & Upload EBook'}
      subtitle="Configure digital book details, PDF file metadata, and package visibility"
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
            {isEditing ? 'Update EBook' : 'Save EBook'}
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              EBook Code *
            </label>
            <input
              type="text"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              placeholder="EBK006"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[12.5px] font-bold text-indigo-700 focus:outline-none focus:border-indigo-400"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              EBook Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Digital Wealth Playbook"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[12.5px] font-semibold text-slate-900 focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
            Description
          </label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Short overview of this digital book..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-[12.5px] text-slate-800 focus:outline-none focus:border-indigo-400 resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Category
            </label>
            <CustomSelect
              value={form.category}
              onChange={(val) => setForm({ ...form, category: val })}
              options={[
                { label: 'Technology', value: 'Technology' },
                { label: 'Personal Growth', value: 'Personal Growth' },
                { label: 'Finance', value: 'Finance' },
                { label: 'Self Development', value: 'Self Development' },
                { label: 'Career Growth', value: 'Career Growth' },
              ]}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
              textClassName="text-[12.5px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Language
            </label>
            <CustomSelect
              value={form.language}
              onChange={(val) => setForm({ ...form, language: val })}
              options={[
                { label: 'English', value: 'English' },
                { label: 'Hindi', value: 'Hindi' },
                { label: 'English & Hindi', value: 'English & Hindi' },
              ]}
              buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white border border-slate-200 rounded-xl"
              textClassName="text-[12.5px] font-bold text-slate-700"
              iconClassName="w-3.5 h-3.5 text-slate-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">Pages *</label>
            <input
              type="number"
              min="1"
              value={form.pages}
              onChange={(e) => setForm({ ...form, pages: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[12.5px] font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              File Size
            </label>
            <input
              type="text"
              value={form.fileSize}
              onChange={(e) => setForm({ ...form, fileSize: e.target.value })}
              placeholder="8.4 MB"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[12.5px] font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
            EBook PDF File
          </label>
          <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/40 hover:bg-indigo-50/70 cursor-pointer transition-colors">
            <div className="flex items-center gap-2.5 min-w-0">
              <Upload className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="text-[12px] font-semibold text-slate-700 truncate">
                {form.fileName || 'Click to select EBook PDF / ePub file...'}
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-[11px] font-bold text-indigo-700 shrink-0">
              Browse
            </span>
            <input type="file" accept=".pdf,.epub" onChange={handleFilePick} className="hidden" />
          </label>
        </div>

        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-2">Cover Style</label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {EBOOK_COVER_THEMES.map((t) => {
              const Icon = t.Icon;
              const selected = form.coverTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setForm({ ...form, coverTheme: t.id })}
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    selected
                      ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg bg-linear-to-br ${t.gradient} flex items-center justify-center`}
                  >
                    <Icon className={`w-4 h-4 ${t.accent}`} />
                  </span>
                  <span className="text-[10.5px] font-bold text-slate-700 text-center leading-tight">
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="inline-flex items-center gap-2 cursor-pointer text-[12.5px] font-bold text-slate-700">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded"
            />
            <span>Active</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-[12.5px] font-bold text-slate-700">
            <input
              type="checkbox"
              checked={form.visible}
              onChange={(e) => setForm({ ...form, visible: e.target.checked })}
              className="w-4 h-4 accent-indigo-600 rounded"
            />
            <span>Visible</span>
          </label>
        </div>
      </div>
    </PackageModalShell>
  );
}

export default EbookFormModal;
