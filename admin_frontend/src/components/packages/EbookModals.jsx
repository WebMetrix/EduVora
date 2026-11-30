import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Cpu,
  TrendingUp,
  Coins,
  UserCheck,
  Briefcase,
  Eye,
  EyeOff,
  Check,
  AlertTriangle,
  Upload,
  FileText,
  Download,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import PackageModalShell from './PackageModalShell';

export const EBOOK_COVER_THEMES = [
  {
    id: 'tech',
    label: 'AI Midnight Blue',
    gradient: 'from-slate-900 via-blue-900 to-indigo-700',
    accent: 'text-sky-300',
    Icon: Cpu,
  },
  {
    id: 'growth',
    label: 'Sunrise Amber',
    gradient: 'from-amber-950 via-amber-700 to-orange-500',
    accent: 'text-amber-200',
    Icon: TrendingUp,
  },
  {
    id: 'finance',
    label: 'Wealth Emerald',
    gradient: 'from-emerald-950 via-emerald-800 to-teal-700',
    accent: 'text-emerald-200',
    Icon: Coins,
  },
  {
    id: 'mindset',
    label: 'Horizon Gold',
    gradient: 'from-slate-900 via-slate-700 to-amber-600',
    accent: 'text-amber-200',
    Icon: UserCheck,
  },
  {
    id: 'career',
    label: 'Executive Navy',
    gradient: 'from-slate-950 via-indigo-950 to-slate-800',
    accent: 'text-amber-300',
    Icon: Briefcase,
  },
];

export const CATEGORY_META = {
  Technology: {
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    Icon: Cpu,
  },
  'Personal Growth': {
    pill: 'bg-sky-50 text-sky-700 border-sky-200/70',
    Icon: TrendingUp,
  },
  Finance: {
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    Icon: Coins,
  },
  'Self Development': {
    pill: 'bg-violet-50 text-violet-700 border-violet-200/70',
    Icon: UserCheck,
  },
  'Career Growth': {
    pill: 'bg-blue-50 text-blue-700 border-blue-200/70',
    Icon: Briefcase,
  },
};

export function EbookCoverTile({ book, size = 'md' }) {
  const theme =
    EBOOK_COVER_THEMES.find((t) => t.id === book.coverTheme) || EBOOK_COVER_THEMES[0];
  const CoverIcon = theme.Icon;
  const dims = size === 'lg' ? 'w-20 h-24 rounded-xl p-2' : 'w-14 h-16 rounded-xl p-1.5';
  const iconDims = size === 'lg' ? 'w-6 h-6' : 'w-4 h-4';

  return (
    <div
      className={`${dims} shrink-0 bg-linear-to-br ${theme.gradient} flex flex-col items-center justify-between text-center shadow-md border border-white/20 select-none overflow-hidden`}
    >
      <span className="text-[8.5px] font-black text-white leading-[1.08] line-clamp-2 mt-0.5 tracking-tight">
        {book.title}
      </span>
      <CoverIcon className={`${iconDims} ${theme.accent} drop-shadow-sm mb-0.5`} />
    </div>
  );
}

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

        {/* PDF Upload Area */}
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

        {/* Cover Theme */}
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
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${selected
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

export function EbookDetailsModal({ book, isOpen, onClose, onEdit, onToast }) {
  if (!book) return null;
  const catMeta = CATEGORY_META[book.category] || CATEGORY_META.Technology;
  const CatIcon = catMeta.Icon;

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={BookOpen}
      title="EBook Details"
      subtitle={`${book.code} — ${book.title}`}
      size="medium"
      footer={
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${book.active
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
            >
              {book.active ? 'Active' : 'Inactive'}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${book.visible
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
            >
              {book.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              {book.visible ? 'Visible' : 'Hidden'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(book);
              }}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
            >
              Edit EBook
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4 text-[12.5px]">
        <div className="flex items-center gap-3.5 bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-2xs">
          <EbookCoverTile book={book} size="lg" />
          <div>
            <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
              {book.code}
            </span>
            <h3 className="text-[16px] font-black text-slate-900 mt-0.5">{book.title}</h3>
            <span
              className={`mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${catMeta.pill}`}
            >
              <CatIcon className="w-3 h-3" /> {book.category}
            </span>
          </div>
        </div>

        <p className="text-slate-600 leading-relaxed">{book.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-2xs">
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Pages</span>
            <span className="font-black text-slate-900">{book.pages}</span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">File Size</span>
            <span className="font-black text-slate-900">{book.fileSize}</span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Language</span>
            <span className="font-bold text-slate-800">{book.language}</span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Created</span>
            <span className="font-semibold text-slate-700 text-[11.5px]">{book.createdOn}</span>
          </div>
        </div>

        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-50/60 border border-indigo-100">
          <div className="flex items-center gap-2 text-indigo-800 font-semibold text-[12px]">
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>{book.fileName || `${book.code.toLowerCase()}.pdf`}</span>
          </div>
          <button
            type="button"
            onClick={() => onToast?.('success', `Prepared preview download for "${book.title}".`)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-700 text-[11px] font-bold cursor-pointer hover:bg-indigo-50"
          >
            <Download className="w-3 h-3" /> Preview PDF
          </button>
        </div>
      </div>
    </PackageModalShell>
  );
}

export function DeleteEbookModal({ book, isOpen, onClose, onConfirm }) {
  if (!book) return null;

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={AlertTriangle}
      title="Delete EBook"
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
        <span className="font-bold text-slate-900">{book.title}</span> ({book.code}) from
        the digital library?
      </p>
    </PackageModalShell>
  );
}
