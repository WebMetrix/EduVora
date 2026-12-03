import React, { useState, useEffect } from 'react';
import { Headphones, Upload } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import PackageModalShell from './PackageModalShell';
import { AUDIO_COVER_THEMES, AUDIO_CATEGORIES } from './audioBookConfig';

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

export default AudioBookFormModal;
