import React, { useState, useEffect } from 'react';
import {
  Headphones,
  TrendingUp,
  Cpu,
  Coins,
  Sun,
  Crown,
  Target,
  Mic,
  Rocket,
  Eye,
  EyeOff,
  Star,
  Check,
  AlertTriangle,
  Upload,
  Clock,
  Play,
  Pause,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import PackageModalShell from './PackageModalShell';

export const AUDIO_COVER_THEMES = [
  {
    id: 'amber',
    label: 'Warm Amber',
    gradient: 'from-amber-950 via-amber-700 to-orange-500',
    accent: 'text-amber-200',
    Icon: TrendingUp,
  },
  {
    id: 'tech',
    label: 'Neural Blue',
    gradient: 'from-slate-950 via-blue-800 to-cyan-600',
    accent: 'text-cyan-200',
    Icon: Cpu,
  },
  {
    id: 'emerald',
    label: 'Wealth Emerald',
    gradient: 'from-emerald-950 via-emerald-800 to-teal-600',
    accent: 'text-emerald-200',
    Icon: Coins,
  },
  {
    id: 'calm',
    label: 'Sunrise Calm',
    gradient: 'from-amber-900 via-orange-500 to-amber-300',
    accent: 'text-amber-100',
    Icon: Sun,
  },
  {
    id: 'chess',
    label: 'Executive Gold',
    gradient: 'from-stone-950 via-amber-900 to-amber-600',
    accent: 'text-amber-200',
    Icon: Crown,
  },
  {
    id: 'target',
    label: 'Focus Crimson',
    gradient: 'from-rose-950 via-red-800 to-amber-600',
    accent: 'text-rose-100',
    Icon: Target,
  },
  {
    id: 'studio',
    label: 'Studio Indigo',
    gradient: 'from-slate-900 via-indigo-900 to-sky-700',
    accent: 'text-sky-200',
    Icon: Mic,
  },
  {
    id: 'rocket',
    label: 'Startup Violet',
    gradient: 'from-indigo-950 via-violet-800 to-fuchsia-600',
    accent: 'text-amber-200',
    Icon: Rocket,
  },
];

export const AUDIO_CATEGORIES = [
  'Productivity',
  'AI & Technology',
  'Finance',
  'Health & Wellness',
  'Leadership',
  'Self Improvement',
  'Soft Skills',
  'Entrepreneurship',
];

export function AudioBookCoverTile({ book, size = 'md' }) {
  const theme =
    AUDIO_COVER_THEMES.find((t) => t.id === book.coverTheme) || AUDIO_COVER_THEMES[0];
  const CoverIcon = theme.Icon;
  const dims = size === 'lg' ? 'w-20 h-20 rounded-2xl p-2' : 'w-12 h-12 rounded-xl p-1.5';
  const iconDims = size === 'lg' ? 'w-7 h-7' : 'w-5 h-5';

  return (
    <div
      className={`${dims} shrink-0 bg-linear-to-br ${theme.gradient} flex items-center justify-center shadow-sm border border-white/20 select-none overflow-hidden relative`}
    >
      <div className="absolute inset-0 bg-black/10 pointer-events-none" />
      <CoverIcon className={`${iconDims} ${theme.accent} drop-shadow-sm relative z-10`} />
    </div>
  );
}

export function AudioBookFormModal({ isOpen, onClose, initialBook, onSave }) {
  const isEditing = Boolean(initialBook);
  const [form, setForm] = useState({
    code: '',
    title: '',
    description: '',
    category: 'Productivity',
    language: 'English',
    duration: '2:15:00',
    fileSize: '120.0 MB',
    fileName: '',
    coverTheme: 'amber',
    visible: true,
    featured: false,
    active: true,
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
        language: initialBook.language,
        duration: initialBook.duration,
        fileSize: initialBook.fileSize,
        fileName: initialBook.fileName || `${initialBook.code.toLowerCase()}.mp3`,
        coverTheme: initialBook.coverTheme || 'amber',
        visible: initialBook.visible,
        featured: initialBook.featured,
        active: initialBook.active,
      });
    } else {
      setForm({
        code: `ABK0${Math.floor(Math.random() * 40) + 11}`,
        title: '',
        description: '',
        category: 'Productivity',
        language: 'English',
        duration: '2:10:00',
        fileSize: '118.5 MB',
        fileName: '',
        coverTheme: 'tech',
        visible: true,
        featured: false,
        active: true,
      });
    }
  }, [isOpen, initialBook]);

  if (!isOpen) return null;

  const handleAudioPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const mb = `${Math.max(1.2, file.size / (1024 * 1024)).toFixed(1)} MB`;
    setForm((prev) => ({
      ...prev,
      fileName: file.name,
      fileSize: mb,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.code.trim()) {
      setError('Audio Book Title and Code are required.');
      return;
    }
    if (!form.duration.trim()) {
      setError('Duration is required.');
      return;
    }

    onSave({
      ...(initialBook || {}),
      id: initialBook?.id || `abk-${Date.now()}`,
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      description:
        form.description.trim() || 'Narrated audio book resource available across learning packages.',
      category: form.category,
      language: form.language,
      duration: form.duration.trim(),
      fileSize: form.fileSize.trim() || '120.0 MB',
      fileName: form.fileName || `${form.code.trim().toLowerCase()}.mp3`,
      coverTheme: form.coverTheme,
      visible: form.visible,
      featured: form.featured,
      active: form.active,
    });
  };

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      icon={Headphones}
      title={isEditing ? `Edit ${initialBook.title}` : 'Create New Audio Book'}
      subtitle="Configure audio metadata, MP3/M4B upload, featured flag, and status"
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
            {isEditing ? 'Save Changes' : 'Create Audio Book'}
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
                Audio Code *
              </label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="ABK009"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[12.5px] font-bold text-indigo-700 focus:outline-none focus:border-indigo-400"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Audio Book Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Deep Focus Audio Series"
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
              placeholder="Concise summary of the audio book chapters..."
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
                options={AUDIO_CATEGORIES.map((c) => ({ label: c, value: c }))}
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
              <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
                Duration (HH:MM:SS) *
              </label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="2:18:45"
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
                placeholder="128.4 MB"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-[12.5px] font-bold text-slate-800 focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          {/* Audio Upload */}
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1">
              Audio Track File (MP3 / M4B)
            </label>
            <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/40 hover:bg-indigo-50/70 cursor-pointer transition-colors">
              <div className="flex items-center gap-2.5 min-w-0">
                <Upload className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="text-[12px] font-semibold text-slate-700 truncate">
                  {form.fileName || 'Click to select MP3 / M4B audio file...'}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-[11px] font-bold text-indigo-700 shrink-0">
                Browse
              </span>
              <input
                type="file"
                accept=".mp3,.m4a,.m4b,.wav"
                onChange={handleAudioPick}
                className="hidden"
              />
            </label>
          </div>

          {/* Cover Theme */}
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-2">
              Cover Artwork Theme
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {AUDIO_COVER_THEMES.map((t) => {
                const Icon = t.Icon;
                const selected = form.coverTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setForm({ ...form, coverTheme: t.id })}
                    title={t.label}
                    className={`p-1.5 rounded-xl border flex items-center justify-center cursor-pointer transition-all ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg bg-linear-to-br ${t.gradient} flex items-center justify-center`}
                    >
                      <Icon className={`w-4 h-4 ${t.accent}`} />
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
            <label className="inline-flex items-center gap-2 cursor-pointer text-[12.5px] font-bold text-slate-700">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
              <span>Featured</span>
            </label>
          </div>
      </div>
    </PackageModalShell>
  );
}

export function AudioBookDetailsModal({ book, isOpen, onClose, onEdit }) {
  const [playingPreview, setPlayingPreview] = useState(false);

  useEffect(() => {
    setPlayingPreview(false);
  }, [book?.id, isOpen]);

  if (!book) return null;

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={Headphones}
      title="Audio Book Details"
      subtitle={`${book.code} — ${book.title}`}
      size="medium"
      footer={
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                book.active
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                  : 'bg-amber-50 text-amber-700 border-amber-200/70'
              }`}
            >
              {book.active ? 'Active' : 'Inactive'}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                book.visible
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200/70'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {book.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              {book.visible ? 'Visible' : 'Hidden'}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                book.featured
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200/70'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              <Star className="w-3 h-3" /> {book.featured ? 'Featured' : 'Standard'}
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
              Edit Audio Book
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
          <AudioBookCoverTile book={book} size="lg" />
          <div>
            <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
              {book.code}
            </span>
            <h3 className="text-[16px] font-black text-slate-900 mt-0.5">{book.title}</h3>
            <span className="inline-flex mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
              {book.category}
            </span>
          </div>
        </div>

        <p className="text-slate-600 leading-relaxed">{book.description}</p>

        <div className="grid grid-cols-3 gap-2.5 bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-2xs">
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Duration</span>
            <span className="font-black text-slate-900 inline-flex items-center gap-1 mt-0.5">
              <Clock className="w-3.5 h-3.5 text-indigo-600" /> {book.duration}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">File Size</span>
            <span className="font-black text-slate-900 block mt-0.5">{book.fileSize}</span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Language</span>
            <span className="font-bold text-slate-800 block mt-0.5">{book.language}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setPlayingPreview((p) => !p)}
              className="w-9 h-9 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              {playingPreview ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <div className="min-w-0">
              <p className="font-bold text-slate-900 truncate">
                {book.fileName || `${book.code.toLowerCase()}.mp3`}
              </p>
              <p className="text-[11px] text-indigo-700 font-semibold">
                {playingPreview ? 'Playing sample preview...' : 'Tap play to preview audio sample'}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono font-bold text-slate-500 shrink-0">
            {book.duration}
          </span>
        </div>
      </div>
    </PackageModalShell>
  );
}

export function DeleteAudioBookModal({ book, isOpen, onClose, onConfirm }) {
  if (!book) return null;

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={AlertTriangle}
      title="Delete Audio Book"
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
        Remove <span className="font-bold text-slate-900">{book.title}</span> ({book.code})
        from the audio catalog?
      </p>
    </PackageModalShell>
  );
}
