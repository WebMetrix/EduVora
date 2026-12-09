import React, { useState, useMemo } from 'react';
import {
  Headphones,
  PauseCircle,
  Star,
  Search,
  RotateCcw,
  Clock,
  Eye,
  EyeOff,
  Edit2,
  Copy,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { AUDIO_CATEGORIES, AudioBookCoverTile } from './audioBookConfig';
import CreateAudioBookModal from './CreateAudioBookModal';
import EditAudioBookModal from './EditAudioBookModal';
import AudioBookDetailsModal from './AudioBookDetailsModal';
import DeleteAudioBookModal from './DeleteAudioBookModal';

const INITIAL_AUDIO_BOOKS = [
  {
    id: 'abk-1',
    code: 'ABK001',
    title: 'Productivity Mastery',
    description: 'Boost focus, manage time and do more.',
    category: 'Productivity',
    language: 'English',
    duration: '2:18:45',
    fileSize: '128.4 MB',
    visible: true,
    featured: true,
    active: true,
    coverTheme: 'amber',
    fileName: 'productivity-mastery.mp3',
  },
  {
    id: 'abk-2',
    code: 'ABK002',
    title: 'AI for Everyone',
    description: 'A practical guide to Artificial Intelligence.',
    category: 'AI & Technology',
    language: 'English',
    duration: '3:05:10',
    fileSize: '176.2 MB',
    visible: true,
    featured: true,
    active: true,
    coverTheme: 'tech',
    fileName: 'ai-for-everyone.mp3',
  },
  {
    id: 'abk-3',
    code: 'ABK003',
    title: 'Personal Finance Basics',
    description: 'Learn to manage, save and grow wealth.',
    category: 'Finance',
    language: 'English',
    duration: '2:02:31',
    fileSize: '112.6 MB',
    visible: true,
    featured: false,
    active: true,
    coverTheme: 'emerald',
    fileName: 'personal-finance-basics.mp3',
  },
  {
    id: 'abk-4',
    code: 'ABK004',
    title: 'Mindfulness & Meditation',
    description: 'Reduce stress and improve well-being.',
    category: 'Health & Wellness',
    language: 'English',
    duration: '1:46:20',
    fileSize: '98.3 MB',
    visible: true,
    featured: true,
    active: true,
    coverTheme: 'calm',
    fileName: 'mindfulness-meditation.mp3',
  },
  {
    id: 'abk-5',
    code: 'ABK005',
    title: 'Leadership Essentials',
    description: 'Build leadership skills for real growth.',
    category: 'Leadership',
    language: 'English',
    duration: '2:55:08',
    fileSize: '164.7 MB',
    visible: true,
    featured: false,
    active: false,
    coverTheme: 'chess',
    fileName: 'leadership-essentials.mp3',
  },
  {
    id: 'abk-6',
    code: 'ABK006',
    title: 'Goal Setting & Habits',
    description: 'Set clear goals and build lasting habits.',
    category: 'Self Improvement',
    language: 'English',
    duration: '1:52:09',
    fileSize: '110.1 MB',
    visible: true,
    featured: false,
    active: true,
    coverTheme: 'target',
    fileName: 'goal-setting-habits.mp3',
  },
  {
    id: 'abk-7',
    code: 'ABK007',
    title: 'Communication Skills',
    description: 'Speak with confidence and clarity.',
    category: 'Soft Skills',
    language: 'English',
    duration: '2:08:37',
    fileSize: '120.5 MB',
    visible: true,
    featured: false,
    active: true,
    coverTheme: 'studio',
    fileName: 'communication-skills.mp3',
  },
  {
    id: 'abk-8',
    code: 'ABK008',
    title: 'Startup Fundamentals',
    description: 'From idea to a successful startup.',
    category: 'Entrepreneurship',
    language: 'English',
    duration: '3:10:22',
    fileSize: '182.9 MB',
    visible: true,
    featured: true,
    active: true,
    coverTheme: 'rocket',
    fileName: 'startup-fundamentals.mp3',
  },
  {
    id: 'abk-9',
    code: 'ABK009',
    title: 'Strategic Negotiation',
    description: 'Win high-stakes conversations ethically.',
    category: 'Leadership',
    language: 'English',
    duration: '2:24:15',
    fileSize: '134.8 MB',
    visible: true,
    featured: false,
    active: true,
    coverTheme: 'chess',
    fileName: 'strategic-negotiation.mp3',
  },
  {
    id: 'abk-10',
    code: 'ABK010',
    title: 'Wealth & Cashflow Habits',
    description: 'Everyday systems for financial stability.',
    category: 'Finance',
    language: 'Hindi',
    duration: '1:58:40',
    fileSize: '108.2 MB',
    visible: true,
    featured: false,
    active: true,
    coverTheme: 'emerald',
    fileName: 'wealth-cashflow-habits.mp3',
  },
];

export default function AudioBookManagementSection({
  onToast,
  createOpen,
  onCloseCreate,
}) {
  const [audioBooks, setAudioBooks] = useState(INITIAL_AUDIO_BOOKS);
  const [draftFilters, setDraftFilters] = useState({
    search: '',
    category: 'all',
    language: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [editingBook, setEditingBook] = useState(null);
  const [viewingBook, setViewingBook] = useState(null);
  const [deletingBook, setDeletingBook] = useState(null);

  const hasActiveFilters = useMemo(() => {
    return (
      appliedFilters.search.trim() !== '' ||
      appliedFilters.category !== 'all' ||
      appliedFilters.language !== 'all' ||
      appliedFilters.status !== 'all'
    );
  }, [appliedFilters]);

  const filteredBooks = useMemo(() => {
    const q = appliedFilters.search.trim().toLowerCase();
    return audioBooks.filter((b) => {
      if (appliedFilters.category !== 'all' && b.category !== appliedFilters.category) return false;
      if (appliedFilters.language !== 'all' && b.language !== appliedFilters.language) return false;
      if (appliedFilters.status === 'active' && !b.active) return false;
      if (appliedFilters.status === 'inactive' && b.active) return false;
      if (q) {
        const hit =
          b.code.toLowerCase().includes(q) ||
          b.title.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [audioBooks, appliedFilters]);

  const addedDelta = audioBooks.length - INITIAL_AUDIO_BOOKS.length;
  const totalCatalogCount = hasActiveFilters ? filteredBooks.length : 48 + addedDelta;

  const activeDelta =
    audioBooks.filter((b) => b.active).length - INITIAL_AUDIO_BOOKS.filter((b) => b.active).length;
  const inactiveDelta =
    audioBooks.filter((b) => !b.active).length -
    INITIAL_AUDIO_BOOKS.filter((b) => !b.active).length;
  const featuredDelta =
    audioBooks.filter((b) => b.featured).length -
    INITIAL_AUDIO_BOOKS.filter((b) => b.featured).length;

  const activeDisplay = hasActiveFilters
    ? filteredBooks.filter((b) => b.active).length
    : 44 + activeDelta;
  const inactiveDisplay = hasActiveFilters
    ? filteredBooks.filter((b) => !b.active).length
    : 3 + inactiveDelta;
  const featuredDisplay = hasActiveFilters
    ? filteredBooks.filter((b) => b.featured).length
    : 6 + featuredDelta;

  const totalPages = Math.max(1, Math.ceil(totalCatalogCount / pageSize));
  const safePage = Math.min(page, totalPages);

  const pagedBooks = useMemo(() => {
    if (hasActiveFilters) {
      return filteredBooks.slice((safePage - 1) * pageSize, safePage * pageSize);
    }
    const start = ((safePage - 1) * pageSize) % filteredBooks.length;
    const out = [];
    for (let i = 0; i < Math.min(pageSize, filteredBooks.length); i++) {
      out.push(filteredBooks[(start + i) % filteredBooks.length]);
    }
    return out;
  }, [filteredBooks, hasActiveFilters, safePage, pageSize]);

  const showingFrom = filteredBooks.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo =
    filteredBooks.length === 0 ? 0 : Math.min(safePage * pageSize, totalCatalogCount);

  const handleApply = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleReset = () => {
    const reset = {
      search: '',
      category: 'all',
      language: 'all',
      status: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setPage(1);
  };

  const toggleField = (id, field) => {
    setAudioBooks((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const nextVal = !b[field];
        const msgMap = {
          visible: `"${b.title}" visibility set to ${nextVal ? 'Visible' : 'Hidden'}.`,
          featured: `"${b.title}" ${nextVal ? 'marked as Featured' : 'removed from Featured'}.`,
          active: `"${b.title}" marked as ${nextVal ? 'Active' : 'Inactive'}.`,
        };
        onToast?.(nextVal ? 'success' : 'info', msgMap[field]);
        return { ...b, [field]: nextVal };
      })
    );
  };

  const handleDuplicate = (book) => {
    const code = `ABK${String(audioBooks.length + 1).padStart(3, '0')}`;
    const clone = {
      ...book,
      id: `abk-${Date.now()}`,
      code,
      title: `${book.title} (Copy)`,
      active: false,
      featured: false,
    };
    setAudioBooks((prev) => [clone, ...prev]);
    onToast?.('success', `Duplicated "${book.title}" as ${code}.`);
  };

  const handleSaveModal = (saved) => {
    if (editingBook) {
      setAudioBooks((prev) => prev.map((b) => (b.id === saved.id ? saved : b)));
      onToast?.('success', `Updated audio book "${saved.title}".`);
      setEditingBook(null);
    } else {
      setAudioBooks((prev) => [saved, ...prev]);
      onToast?.('success', `Created audio book "${saved.title}".`);
      onCloseCreate?.();
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingBook) return;
    setAudioBooks((prev) => prev.filter((b) => b.id !== deletingBook.id));
    onToast?.('success', `Deleted audio book "${deletingBook.title}".`);
    setDeletingBook(null);
  };

  const kpiCards = [
    {
      id: 'total-audio',
      title: 'Total Audio Books',
      value: String(totalCatalogCount),
      icon: Headphones,
      iconBg: 'bg-indigo-100/80',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'active-audio',
      title: 'Active',
      value: String(activeDisplay),
      icon: Headphones,
      iconBg: 'bg-emerald-100/80',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'inactive-audio',
      title: 'Inactive',
      value: String(inactiveDisplay),
      icon: PauseCircle,
      iconBg: 'bg-amber-100/80',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'featured-audio',
      title: 'Featured',
      value: String(featuredDisplay),
      icon: Star,
      iconBg: 'bg-violet-100/80',
      iconColor: 'text-violet-600',
      flareColor: 'bg-violet-400/12',
    },
  ];

  const pageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    return [1, 2, 3, 4, 5];
  }, [totalPages]);

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Row 1: 4 Dashboard-Style KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-4 sm:p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3.5 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-44 h-44 ${card.flareColor} rounded-full blur-[65px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />

              <div
                className={`relative z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${card.iconBg} ${card.iconColor} flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300`}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-300 group-hover:rotate-3" />
              </div>

              <div className="relative z-10 flex-1 min-w-0">
                <span className="block text-[11.5px] sm:text-[12px] font-semibold text-slate-500 truncate">
                  {card.title}
                </span>
                <h3 className="text-[22px] sm:text-[25px] font-black text-slate-900 tracking-tight leading-tight mt-0.5 whitespace-nowrap group-hover:text-indigo-950 transition-colors">
                  {card.value}
                </h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Filters Bar */}
      <form
        onSubmit={handleApply}
        className="relative z-20 rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 2xl:flex 2xl:items-end gap-3 items-end"
      >
        <div className="sm:col-span-2 lg:col-span-4 2xl:flex-1 2xl:min-w-[200px]">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={draftFilters.search}
              onChange={(e) => setDraftFilters((prev) => ({ ...prev, search: e.target.value }))}
              placeholder="Search by code, name or category..."
              className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-medium text-slate-700 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>
        </div>

        <div className="lg:col-span-4 2xl:w-[165px] 2xl:shrink-0">
          <CustomSelect
            options={[
              { label: 'All Categories', value: 'all' },
              ...AUDIO_CATEGORIES.map((c) => ({ label: c, value: c })),
            ]}
            value={draftFilters.category}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, category: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="lg:col-span-4 2xl:w-[155px] 2xl:shrink-0">
          <CustomSelect
            options={[
              { label: 'All Languages', value: 'all' },
              { label: 'English', value: 'English' },
              { label: 'Hindi', value: 'Hindi' },
              { label: 'English & Hindi', value: 'English & Hindi' },
            ]}
            value={draftFilters.language}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, language: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-8 2xl:w-[145px] 2xl:shrink-0">
          <CustomSelect
            options={[
              { label: 'All Status', value: 'all' },
              { label: 'Active', value: 'active' },
              { label: 'Inactive', value: 'inactive' },
            ]}
            value={draftFilters.status}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, status: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-4 2xl:w-[195px] 2xl:shrink-0 flex items-center gap-2">
          <button
            type="submit"
            className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs shadow-indigo-600/20 cursor-pointer transition-colors"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-indigo-200/80 bg-white hover:bg-indigo-50/70 text-slate-700 text-[12px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>Reset</span>
          </button>
        </div>
      </form>

      {/* Row 3: Audio Books Table Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300">
        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-indigo-100/70 bg-slate-50/80 text-[11.5px] font-bold text-slate-700">
                <th className="py-3 pl-5 pr-2 w-10">#</th>
                <th className="py-3 px-3">Audio Book</th>
                <th className="py-3 px-2.5">Code</th>
                <th className="py-3 px-2.5 text-center">Category</th>
                <th className="py-3 px-2.5 text-center">Language</th>
                <th className="py-3 px-2.5">Duration</th>
                <th className="py-3 px-2.5">File Size</th>
                <th className="py-3 px-2.5 text-center">Visibility</th>
                <th className="py-3 px-2.5 text-center">Featured</th>
                <th className="py-3 px-2.5 text-center">Status</th>
                <th className="py-3 pl-2.5 pr-5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12px]">
              {pagedBooks.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400 font-semibold">
                    No audio books match the selected filters.
                  </td>
                </tr>
              ) : (
                pagedBooks.map((book, idx) => {
                  const rowNum = (safePage - 1) * pageSize + idx + 1;
                  return (
                    <tr
                      key={`${book.id}-${rowNum}`}
                      className="hover:bg-indigo-50/30 transition-colors"
                    >
                      <td className="py-3 pl-5 pr-2 font-bold text-slate-700">{rowNum}</td>

                      {/* Audio Book Details */}
                      <td className="py-3 px-3 max-w-[270px]">
                        <div className="flex items-center gap-3">
                          <AudioBookCoverTile book={book} />
                          <div className="min-w-0">
                            <h4 className="text-[13px] font-black text-indigo-700 leading-tight truncate">
                              {book.title}
                            </h4>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug line-clamp-1">
                              {book.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-2.5 font-bold text-slate-800 whitespace-nowrap">
                        {book.code}
                      </td>

                      <td className="py-3 px-2.5 text-center whitespace-nowrap">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[11px] font-bold">
                          {book.category}
                        </span>
                      </td>

                      <td className="py-3 px-2.5 text-center font-medium text-slate-700 whitespace-nowrap">
                        {book.language}
                      </td>

                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-indigo-500" />
                          {book.duration}
                        </span>
                      </td>

                      <td className="py-3 px-2.5 font-semibold text-slate-700 whitespace-nowrap">
                        {book.fileSize}
                      </td>

                      {/* Visibility Pill */}
                      <td className="py-3 px-2.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleField(book.id, 'visible')}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                            book.visible
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200/80 hover:bg-indigo-100/70'
                              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70'
                          }`}
                        >
                          {book.visible ? (
                            <Eye className="w-3 h-3" />
                          ) : (
                            <EyeOff className="w-3 h-3" />
                          )}
                          <span>{book.visible ? 'Visible' : 'Hidden'}</span>
                        </button>
                      </td>

                      {/* Featured Pill */}
                      <td className="py-3 px-2.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleField(book.id, 'featured')}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                            book.featured
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200/80 hover:bg-indigo-100/70'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <Star
                            className={`w-3 h-3 ${
                              book.featured ? 'fill-indigo-600 text-indigo-600' : 'text-slate-400'
                            }`}
                          />
                          <span>{book.featured ? 'Yes' : 'No'}</span>
                        </button>
                      </td>

                      {/* Status Pill */}
                      <td className="py-3 px-2.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleField(book.id, 'active')}
                          className={`inline-flex px-3 py-0.5 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                            book.active
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/70'
                              : 'bg-amber-50 text-amber-700 border-amber-200/80 hover:bg-amber-100/70'
                          }`}
                        >
                          {book.active ? 'Active' : 'Inactive'}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3 pl-2.5 pr-5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingBook(book)}
                            title="Edit Audio Book"
                            className="w-7.5 h-7.5 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setViewingBook(book)}
                            title="View Audio Book"
                            className="w-7.5 h-7.5 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(book)}
                            title="Duplicate Audio Book"
                            className="w-7.5 h-7.5 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingBook(book)}
                            title="Delete Audio Book"
                            className="w-7.5 h-7.5 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-500 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards (< lg) */}
        <div className="lg:hidden p-3.5 space-y-3.5">
          {pagedBooks.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-slate-400 font-semibold">
              No audio books match the selected filters.
            </div>
          ) : (
            pagedBooks.map((book, idx) => {
              const rowNum = (safePage - 1) * pageSize + idx + 1;
              return (
                <div
                  key={`${book.id}-${rowNum}`}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-3 min-w-0">
                      <AudioBookCoverTile book={book} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10.5px] font-bold text-slate-400">#{rowNum}</span>
                          <span className="text-[11px] font-bold text-slate-700">{book.code}</span>
                        </div>
                        <h4 className="text-[13.5px] font-black text-indigo-700 mt-0.5 leading-tight">
                          {book.title}
                        </h4>
                        <p className="text-[11.5px] text-slate-600 mt-0.5 line-clamp-2">
                          {book.description}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleField(book.id, 'active')}
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 cursor-pointer ${
                        book.active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                          : 'bg-amber-50 text-amber-700 border-amber-200/80'
                      }`}
                    >
                      {book.active ? 'Active' : 'Inactive'}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 bg-white rounded-xl p-2.5 border border-slate-200/70 text-[11.5px]">
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block">Duration</span>
                      <span className="font-bold text-slate-800">{book.duration}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block">File Size</span>
                      <span className="font-bold text-slate-800">{book.fileSize}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block">Language</span>
                      <span className="font-bold text-slate-800">{book.language}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[11px] font-bold">
                      {book.category}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleField(book.id, 'visible')}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                        book.visible
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200/80'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {book.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {book.visible ? 'Visible' : 'Hidden'}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleField(book.id, 'featured')}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                        book.featured
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200/80'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      <Star
                        className={`w-3 h-3 ${
                          book.featured ? 'fill-indigo-600 text-indigo-600' : 'text-slate-400'
                        }`}
                      />
                      {book.featured ? 'Featured' : 'Standard'}
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-1.5 border-t border-slate-200/70">
                    <button
                      type="button"
                      onClick={() => setEditingBook(book)}
                      className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewingBook(book)}
                      className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(book)}
                      className="py-2 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingBook(book)}
                      className="py-2 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-600 text-[11.5px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Del
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-[11.5px] text-slate-500 font-medium">
            Showing {showingFrom} – {showingTo} of {totalCatalogCount} audio books
          </span>

          <div className="flex items-center gap-1 justify-end flex-wrap">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {pageNumbers.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`w-7 h-7 rounded-lg text-[11.5px] font-bold cursor-pointer ${
                  safePage === p
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {p}
              </button>
            ))}

            {totalPages > 5 && (
              <>
                <span className="px-1 text-slate-400 text-[12px] font-bold">…</span>
                <button
                  type="button"
                  onClick={() => setPage(totalPages)}
                  className={`min-w-7 h-7 px-1.5 rounded-lg text-[11.5px] font-bold cursor-pointer ${
                    safePage === totalPages
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateAudioBookModal
        isOpen={Boolean(createOpen)}
        onClose={() => onCloseCreate?.()}
        onSave={handleSaveModal}
      />

      <EditAudioBookModal
        book={editingBook}
        isOpen={Boolean(editingBook)}
        onClose={() => setEditingBook(null)}
        onSave={handleSaveModal}
      />

      <AudioBookDetailsModal
        book={viewingBook}
        isOpen={Boolean(viewingBook)}
        onClose={() => setViewingBook(null)}
        onEdit={(b) => setEditingBook(b)}
      />

      <DeleteAudioBookModal
        book={deletingBook}
        isOpen={Boolean(deletingBook)}
        onClose={() => setDeletingBook(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
