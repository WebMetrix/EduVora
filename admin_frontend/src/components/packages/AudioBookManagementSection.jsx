import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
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
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { AUDIO_CATEGORIES, AudioBookCoverTile } from './audioBookConfig';
import CreateAudioBookModal from './CreateAudioBookModal';
import EditAudioBookModal from './EditAudioBookModal';
import AudioBookDetailsModal from './AudioBookDetailsModal';
import DeleteAudioBookModal from './DeleteAudioBookModal';
import {
  fetchAdminAudioBooks,
  saveAdminAudioBook,
  toggleAdminAudioBook,
  duplicateAdminAudioBook,
  deleteAdminAudioBook,
  triggerChapterAudioConversion,
} from '../../redux/slices/packageSlice';

export default function AudioBookManagementSection({
  onToast,
  createOpen,
  onCloseCreate,
}) {
  const dispatch = useDispatch();
  const {
    audiobooks,
    audioStats,
    audioPagination,
    ebooksCatalogForAudio,
    loading,
  } = useSelector((state) => state.package);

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

  const prevStatusMapRef = useRef(new Map());

  const loadAudioBooks = useCallback(() => {
    dispatch(
      fetchAdminAudioBooks({
        ...appliedFilters,
        page,
        limit: pageSize,
      })
    );
  }, [dispatch, appliedFilters, page]);

  useEffect(() => {
    loadAudioBooks();
  }, [loadAudioBooks]);

  // Notify admin immediately when an active audiobook-worker conversion fails or completes
  useEffect(() => {
    const prevMap = prevStatusMapRef.current;
    const pendingStates = new Set(['QUEUED', 'EXTRACTING', 'SCRIPTING', 'SYNTHESIZING']);
    audiobooks.forEach((book) => {
      const prevStatus = prevMap.get(book.id);
      if (prevStatus && pendingStates.has(prevStatus) && book.conversionStatus === 'FAILED') {
        onToast?.('error', book.conversionError || `Audio conversion failed for "${book.title}".`);
      } else if (prevStatus && pendingStates.has(prevStatus) && book.conversionStatus === 'COMPLETED') {
        onToast?.('success', `Audio book "${book.title}" is ready.`);
      }
      if (book.conversionStatus) {
        prevMap.set(book.id, book.conversionStatus);
      }
    });
  }, [audiobooks, onToast]);

  const hasPendingAudioJob = useMemo(
    () =>
      audiobooks.some((b) =>
        ['QUEUED', 'EXTRACTING', 'SCRIPTING', 'SYNTHESIZING'].includes(b.conversionStatus)
      ),
    [audiobooks]
  );

  // Auto-refresh gently while any worker conversion job is running
  useEffect(() => {
    if (!hasPendingAudioJob) return undefined;
    const timer = setInterval(() => {
      if (!document.hidden) loadAudioBooks();
    }, 10000);
    const handleVisibility = () => {
      if (!document.hidden) loadAudioBooks();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [hasPendingAudioJob, loadAudioBooks]);

  const totalCatalogCount = audioPagination?.total ?? audiobooks.length;
  const totalPages = Math.max(1, audioPagination?.totalPages || 1);
  const safePage = Math.min(page, totalPages);

  const showingFrom = totalCatalogCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const showingTo = Math.min(safePage * pageSize, totalCatalogCount);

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

  const toggleField = async (book, field) => {
    try {
      await dispatch(toggleAdminAudioBook({ chapterId: book.id, field })).unwrap();
      const nextVal = !book[field];
      const msgMap = {
        visible: `"${book.title}" visibility set to ${nextVal ? 'Visible' : 'Hidden'}.`,
        featured: `"${book.title}" ${nextVal ? 'marked as Featured' : 'removed from Featured'}.`,
        active: `"${book.title}" marked as ${nextVal ? 'Active' : 'Inactive'}.`,
      };
      onToast?.(nextVal ? 'success' : 'info', msgMap[field]);
      loadAudioBooks();
    } catch (err) {
      onToast?.('error', err || 'Failed to update audio book.');
    }
  };

  const handleDuplicate = async (book) => {
    try {
      await dispatch(duplicateAdminAudioBook(book.id)).unwrap();
      onToast?.('success', `Duplicated "${book.title}".`);
      loadAudioBooks();
    } catch (err) {
      onToast?.('error', err || 'Failed to duplicate audio book.');
    }
  };

  const handleSaveModal = async (submitData) => {
    try {
      const res = await dispatch(saveAdminAudioBook(submitData)).unwrap();
      onToast?.('success', res?.message || 'Audio book saved.');
      if (editingBook) {
        setEditingBook(null);
      } else {
        onCloseCreate?.();
      }
      loadAudioBooks();
    } catch (err) {
      onToast?.('error', err || 'Failed to save audio book.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBook) return;
    try {
      await dispatch(deleteAdminAudioBook(deletingBook.id)).unwrap();
      onToast?.('success', `Deleted audio book "${deletingBook.title}".`);
      setDeletingBook(null);
      loadAudioBooks();
    } catch (err) {
      onToast?.('error', err || 'Failed to delete audio book.');
    }
  };

  const handleConvertAudio = async (book) => {
    try {
      const res = await dispatch(triggerChapterAudioConversion(book.id)).unwrap();
      onToast?.(res?.workerEnqueued ? 'success' : 'info', res?.message || 'Audio conversion queued.');
      loadAudioBooks();
    } catch (err) {
      onToast?.('error', err || 'Failed to start AI audio conversion.');
    }
  };

  const kpiCards = [
    {
      id: 'total-audio',
      title: 'Total Audio Books',
      value: String(audioStats.total || 0),
      icon: Headphones,
      iconBg: 'bg-indigo-100/80',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'active-audio',
      title: 'Active',
      value: String(audioStats.active || 0),
      icon: Headphones,
      iconBg: 'bg-emerald-100/80',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'inactive-audio',
      title: 'Inactive',
      value: String(audioStats.inactive || 0),
      icon: PauseCircle,
      iconBg: 'bg-amber-100/80',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'featured-audio',
      title: 'Featured',
      value: String(audioStats.featured || 0),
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
              <tr className="border-b border-indigo-100/70 bg-slate-50/80 text-[11px] font-bold text-slate-700">
                <th className="py-3 pl-3.5 pr-1.5 w-8">#</th>
                <th className="py-3 px-2 w-[210px] max-w-[210px]">Audio Book</th>
                <th className="py-3 px-1.5">Code</th>
                <th className="py-3 px-1.5 text-center">Category</th>
                <th className="py-3 px-1.5 text-center">Language</th>
                <th className="py-3 px-1.5">Duration</th>
                <th className="py-3 px-1.5">File Size</th>
                <th className="py-3 px-1.5 text-center">Visibility</th>
                <th className="py-3 px-1.5 text-center">Featured</th>
                <th className="py-3 px-1.5 text-center">Status</th>
                <th className="py-3 pl-1.5 pr-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12px]">
              {loading && audiobooks.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400 font-semibold">
                    Loading audio books...
                  </td>
                </tr>
              ) : audiobooks.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400 font-semibold">
                    No audio books found. Upload an EBook PDF to auto-generate one, or click "Create Audio Book".
                  </td>
                </tr>
              ) : (
                audiobooks.map((book, idx) => {
                  const rowNum = (safePage - 1) * pageSize + idx + 1;
                  return (
                    <tr
                      key={`${book.id}-${rowNum}`}
                      className="hover:bg-indigo-50/30 transition-colors"
                    >
                      <td className="py-3 pl-3.5 pr-1.5 font-bold text-slate-700">{rowNum}</td>

                      <td className="py-3 px-2 w-[210px] max-w-[210px] overflow-hidden">
                        <div className="flex items-center gap-2.5 min-w-0 w-full">
                          <AudioBookCoverTile book={book} />
                          <div className="min-w-0 flex-1 overflow-hidden">
                            <h4
                              title={book.title}
                              className="text-[12.5px] font-black text-indigo-700 leading-tight line-clamp-2 [overflow-wrap:anywhere]"
                            >
                              {book.title}
                            </h4>
                            <p className="text-[11px] text-slate-500 mt-0.5 leading-snug line-clamp-1 [overflow-wrap:anywhere]">
                              {book.conversionStatus && book.conversionStatus !== 'COMPLETED'
                                ? `Worker: ${book.conversionStatus}`
                                : book.description || book.ebookTitle}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-1.5 font-bold text-slate-800 whitespace-nowrap">
                        {book.code}
                      </td>

                      <td className="py-3 px-1.5 text-center whitespace-nowrap">
                        <span className="inline-flex px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70 text-[10.5px] font-bold">
                          {book.category}
                        </span>
                      </td>

                      <td className="py-3 px-1.5 text-center font-medium text-slate-700 whitespace-nowrap">
                        {book.language}
                      </td>

                      <td className="py-3 px-1.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-indigo-500" />
                          {book.duration}
                        </span>
                      </td>

                      <td className="py-3 px-1.5 font-semibold text-slate-700 whitespace-nowrap">
                        {book.fileSize}
                      </td>

                      <td className="py-3 px-1.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleField(book, 'visible')}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border cursor-pointer transition-colors ${
                            book.visible
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200/80 hover:bg-indigo-100/70'
                              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70'
                          }`}
                        >
                          {book.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          <span>{book.visible ? 'Visible' : 'Hidden'}</span>
                        </button>
                      </td>

                      <td className="py-3 px-1.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleField(book, 'featured')}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border cursor-pointer transition-colors ${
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

                      <td className="py-3 px-1.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleField(book, 'active')}
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border cursor-pointer transition-colors ${
                            book.active
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/70'
                              : 'bg-amber-50 text-amber-700 border-amber-200/80 hover:bg-amber-100/70'
                          }`}
                        >
                          {book.active ? 'Active' : 'Inactive'}
                        </button>
                      </td>

                      <td className="py-3 pl-1.5 pr-3.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingBook(book)}
                            title="Edit Audio Book"
                            className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setViewingBook(book)}
                            title="View Audio Book"
                            className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {book.pdfFilePath && (
                            <button
                              type="button"
                              onClick={() => handleConvertAudio(book)}
                              title="Generate AI Audio from PDF"
                              className="w-7 h-7 rounded-lg border border-emerald-200/80 bg-white hover:bg-emerald-50 text-emerald-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDuplicate(book)}
                            title="Duplicate Audio Book"
                            className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingBook(book)}
                            title="Delete Audio Book"
                            className="w-7 h-7 rounded-lg border border-rose-200/80 bg-white hover:bg-rose-50 text-rose-500 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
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
          {audiobooks.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-slate-400 font-semibold">
              {loading ? 'Loading audio books...' : 'No audio books match the selected filters.'}
            </div>
          ) : (
            audiobooks.map((book, idx) => {
              const rowNum = (safePage - 1) * pageSize + idx + 1;
              return (
                <div
                  key={`${book.id}-${rowNum}`}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-3 min-w-0">
                      <AudioBookCoverTile book={book} />
                      <div className="min-w-0 flex-1 overflow-hidden">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10.5px] font-bold text-slate-400">#{rowNum}</span>
                          <span className="text-[11px] font-bold text-slate-700">{book.code}</span>
                        </div>
                        <h4 className="text-[13.5px] font-black text-indigo-700 mt-0.5 leading-tight line-clamp-2 [overflow-wrap:anywhere]">
                          {book.title}
                        </h4>
                        <p className="text-[11.5px] text-slate-600 mt-0.5 line-clamp-2 [overflow-wrap:anywhere]">
                          {book.description || book.ebookTitle}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleField(book, 'active')}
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
                      onClick={() => toggleField(book, 'visible')}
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
                      onClick={() => toggleField(book, 'featured')}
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
        ebooks={ebooksCatalogForAudio}
        onClose={() => onCloseCreate?.()}
        onSave={handleSaveModal}
      />

      <EditAudioBookModal
        book={editingBook}
        ebooks={ebooksCatalogForAudio}
        isOpen={Boolean(editingBook)}
        onClose={() => setEditingBook(null)}
        onSave={handleSaveModal}
      />

      <AudioBookDetailsModal
        book={viewingBook}
        isOpen={Boolean(viewingBook)}
        onClose={() => setViewingBook(null)}
        onEdit={(b) => setEditingBook(b)}
        onConvertAudio={handleConvertAudio}
        onToast={onToast}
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
