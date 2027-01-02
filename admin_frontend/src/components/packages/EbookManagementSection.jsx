import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Layers,
  Search,
  RotateCcw,
  ArrowUpDown,
  Edit2,
  Copy,
  Trash2,
  Headphones,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import { EbookCoverTile, CATEGORY_META } from './ebookConfig';
import CreateEbookModal from './CreateEbookModal';
import EditEbookModal from './EditEbookModal';
import EbookDetailsModal from './EbookDetailsModal';
import DeleteEbookModal from './DeleteEbookModal';
import {
  fetchAdminEbooks,
  saveAdminEbook,
  toggleAdminEbook,
  duplicateAdminEbook,
  deleteAdminEbook,
  triggerEbookAudioConversion,
} from '../../redux/slices/packageSlice';

const CONVERSION_BADGE = {
  QUEUED: 'bg-amber-50 text-amber-700 border-amber-200/80',
  EXTRACTING: 'bg-sky-50 text-sky-700 border-sky-200/80',
  SCRIPTING: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  SYNTHESIZING: 'bg-violet-50 text-violet-700 border-violet-200/80',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200/80',
};

export default function EbookManagementSection({
  onToast,
  createOpen,
  onCloseCreate,
}) {
  const dispatch = useDispatch();
  const {
    ebooks,
    ebookStats,
    ebookPagination,
    coursesCatalog,
    loading,
  } = useSelector((state) => state.package);

  const [draftFilters, setDraftFilters] = useState({
    search: '',
    category: 'all',
    visibility: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [editingBook, setEditingBook] = useState(null);
  const [viewingBook, setViewingBook] = useState(null);
  const [deletingBook, setDeletingBook] = useState(null);

  const prevStatusMapRef = useRef(new Map());

  const loadEbooks = useCallback(() => {
    dispatch(
      fetchAdminEbooks({
        ...appliedFilters,
        sortDir,
        page,
        limit: pageSize,
      })
    );
  }, [dispatch, appliedFilters, sortDir, page, pageSize]);

  useEffect(() => {
    loadEbooks();
  }, [loadEbooks]);

  // Notify admin immediately when an active audiobook-worker conversion fails or completes
  useEffect(() => {
    const prevMap = prevStatusMapRef.current;
    const pendingStates = new Set(['QUEUED', 'EXTRACTING', 'SCRIPTING', 'SYNTHESIZING']);
    ebooks.forEach((book) => {
      const prevStatus = prevMap.get(book.id);
      if (prevStatus && pendingStates.has(prevStatus) && book.conversionStatus === 'FAILED') {
        onToast?.('error', book.conversionError || `Audiobook conversion failed for "${book.title}".`);
      } else if (prevStatus && pendingStates.has(prevStatus) && book.conversionStatus === 'COMPLETED') {
        onToast?.('success', `Audiobook generated for "${book.title}".`);
      }
      if (book.conversionStatus) {
        prevMap.set(book.id, book.conversionStatus);
      }
    });
  }, [ebooks, onToast]);

  const hasPendingWorkerJob = useMemo(
    () =>
      ebooks.some((b) =>
        ['QUEUED', 'EXTRACTING', 'SCRIPTING', 'SYNTHESIZING'].includes(b.conversionStatus)
      ),
    [ebooks]
  );

  // Poll gently while any visible EBook has an active audiobook-worker conversion job
  useEffect(() => {
    if (!hasPendingWorkerJob) return undefined;
    const timer = setInterval(() => {
      if (!document.hidden) loadEbooks();
    }, 10000);
    const handleVisibility = () => {
      if (!document.hidden) loadEbooks();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [hasPendingWorkerJob, loadEbooks]);

  const totalCatalogCount = ebookPagination?.total ?? ebooks.length;
  const totalPages = Math.max(1, ebookPagination?.totalPages || 1);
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
      visibility: 'all',
      status: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setPage(1);
  };

  const toggleStatus = async (book) => {
    try {
      await dispatch(toggleAdminEbook({ ebookId: book.id, field: 'active' })).unwrap();
      onToast?.(
        !book.active ? 'success' : 'info',
        `"${book.title}" marked as ${!book.active ? 'Active' : 'Inactive'}.`
      );
      loadEbooks();
    } catch (err) {
      onToast?.('error', err || 'Failed to update status.');
    }
  };

  const toggleVisibility = async (book) => {
    try {
      await dispatch(toggleAdminEbook({ ebookId: book.id, field: 'visible' })).unwrap();
      onToast?.(
        'info',
        `"${book.title}" visibility set to ${!book.visible ? 'Visible' : 'Hidden'}.`
      );
      loadEbooks();
    } catch (err) {
      onToast?.('error', err || 'Failed to update visibility.');
    }
  };

  const handleDuplicate = async (book) => {
    try {
      await dispatch(duplicateAdminEbook(book.id)).unwrap();
      onToast?.('success', `Duplicated "${book.title}".`);
      loadEbooks();
    } catch (err) {
      onToast?.('error', err || 'Failed to duplicate EBook.');
    }
  };

  const handleSaveModal = async (submitData) => {
    try {
      const res = await dispatch(saveAdminEbook(submitData)).unwrap();
      const toastType = res?.workerEnqueued === false ? 'info' : 'success';
      onToast?.(toastType, res?.message || 'EBook saved successfully.');
      if (editingBook) {
        setEditingBook(null);
      } else {
        onCloseCreate?.();
      }
      loadEbooks();
    } catch (err) {
      onToast?.('error', err || 'Failed to save EBook.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBook) return;
    try {
      await dispatch(deleteAdminEbook(deletingBook.id)).unwrap();
      onToast?.('success', `Deleted EBook "${deletingBook.title}".`);
      setDeletingBook(null);
      loadEbooks();
    } catch (err) {
      onToast?.('error', err || 'Failed to delete EBook.');
    }
  };

  const handleConvertAudio = async (book) => {
    try {
      const res = await dispatch(triggerEbookAudioConversion(book.id)).unwrap();
      onToast?.(res?.workerEnqueued ? 'success' : 'info', res?.message || 'Conversion queued.');
      loadEbooks();
    } catch (err) {
      onToast?.('error', err || 'Failed to queue audio conversion.');
    }
  };

  const kpiCards = [
    {
      id: 'total-ebooks',
      title: 'Total EBooks',
      value: Number(ebookStats.total || 0).toLocaleString('en-IN'),
      icon: BookOpen,
      iconBg: 'bg-indigo-100/80',
      iconColor: 'text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'active-ebooks',
      title: 'Active EBooks',
      value: Number(ebookStats.active || 0).toLocaleString('en-IN'),
      icon: CheckCircle2,
      iconBg: 'bg-emerald-100/80',
      iconColor: 'text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'inactive-ebooks',
      title: 'Inactive EBooks',
      value: Number(ebookStats.inactive || 0).toLocaleString('en-IN'),
      icon: Eye,
      iconBg: 'bg-amber-100/80',
      iconColor: 'text-amber-600',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'total-downloaded',
      title: 'Total Downloaded',
      value: Number(ebookStats.totalDownloads || 0).toLocaleString('en-IN'),
      icon: Layers,
      iconBg: 'bg-sky-100/80',
      iconColor: 'text-sky-600',
      flareColor: 'bg-sky-400/12',
    },
  ];

  const pageNumbers = useMemo(() => {
    if (totalPages <= 3) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    return [1, 2, 3];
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
              placeholder="Search by EBook Name, Code or Category..."
              className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-200/90 bg-white text-[12.5px] font-medium text-slate-700 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>
        </div>

        <div className="lg:col-span-4 2xl:w-[165px] 2xl:shrink-0">
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Category</label>
          <CustomSelect
            options={[
              { label: 'All Categories', value: 'all' },
              { label: 'Technology', value: 'Technology' },
              { label: 'Personal Growth', value: 'Personal Growth' },
              { label: 'Finance', value: 'Finance' },
              { label: 'Self Development', value: 'Self Development' },
              { label: 'Career Growth', value: 'Career Growth' },
            ]}
            value={draftFilters.category}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, category: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="lg:col-span-4 2xl:w-[145px] 2xl:shrink-0">
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Visibility</label>
          <CustomSelect
            options={[
              { label: 'All', value: 'all' },
              { label: 'Visible', value: 'visible' },
              { label: 'Hidden', value: 'hidden' },
            ]}
            value={draftFilters.visibility}
            onChange={(val) => setDraftFilters((prev) => ({ ...prev, visibility: val }))}
            buttonClassName="w-full h-10 flex items-center justify-between gap-2 px-3 bg-white/85 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-700"
            iconClassName="w-3.5 h-3.5 text-slate-400"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-8 2xl:w-[145px] 2xl:shrink-0">
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Status</label>
          <CustomSelect
            options={[
              { label: 'All', value: 'all' },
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

      {/* Row 3: EBook Table Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] hover:border-indigo-300 transition-all duration-300">
        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-indigo-100/70 bg-slate-50/80 text-[11px] font-bold text-slate-700">
                <th className="py-3 pl-3.5 pr-1.5 w-8">#</th>
                <th className="py-3 px-2 w-[225px] max-w-[225px]">EBook Details</th>
                <th className="py-3 px-1.5 text-center">Category</th>
                <th className="py-3 px-1.5 text-center">Pages</th>
                <th className="py-3 px-1.5 text-center">File Size</th>
                <th className="py-3 px-1.5 text-center">AI Audio</th>
                <th className="py-3 px-1.5">
                  <button
                    type="button"
                    onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
                    className="inline-flex items-center gap-1 font-bold text-slate-700 hover:text-indigo-700 cursor-pointer whitespace-nowrap"
                  >
                    <span>Created On</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-indigo-600" />
                  </button>
                </th>
                <th className="py-3 px-1.5">Status</th>
                <th className="py-3 px-1.5 text-center">Visibility</th>
                <th className="py-3 pl-1.5 pr-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12px]">
              {loading && ebooks.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400 font-semibold">
                    Loading EBooks...
                  </td>
                </tr>
              ) : ebooks.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400 font-semibold">
                    No EBooks found. Click "Create EBook" to upload a PDF and generate its audiobook.
                  </td>
                </tr>
              ) : (
                ebooks.map((book, idx) => {
                  const rowNum = (safePage - 1) * pageSize + idx + 1;
                  const catMeta = CATEGORY_META[book.category] || CATEGORY_META.Technology;
                  const CatIcon = catMeta.Icon;
                  const [createdDatePart, createdTimePart] = String(book.createdOn || '-')
                    .split(',')
                    .map((s) => s.trim());

                  return (
                    <tr
                      key={`${book.id}-${rowNum}`}
                      className="hover:bg-indigo-50/30 transition-colors"
                    >
                      <td className="py-3 pl-3.5 pr-1.5 font-bold text-slate-700">{rowNum}</td>

                      <td className="py-3 px-2 w-[225px] max-w-[225px] overflow-hidden">
                        <div className="flex items-start gap-2.5 min-w-0 w-full">
                          <EbookCoverTile book={book} />
                          <div className="min-w-0 flex-1 overflow-hidden">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold shrink-0">
                                {book.code}
                              </span>
                              {book.packageName && book.packageName !== '-' && (
                                <span className="text-[10px] font-semibold text-slate-400 truncate max-w-[110px]">
                                  {book.packageName}
                                </span>
                              )}
                            </div>
                            <h4
                              title={book.title}
                              className="text-[12.5px] font-black text-indigo-700 mt-1 leading-tight line-clamp-2 [overflow-wrap:anywhere]"
                            >
                              {book.title}
                            </h4>
                            <p className="text-[11px] text-slate-600 mt-0.5 leading-snug line-clamp-1 [overflow-wrap:anywhere]">
                              {book.description || '-'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-1.5 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10.5px] font-bold ${catMeta.pill}`}
                        >
                          <CatIcon className="w-3 h-3 shrink-0" />
                          <span>{book.category}</span>
                        </span>
                      </td>

                      <td className="py-3 px-1.5 text-center font-bold text-slate-800 tabular-nums whitespace-nowrap">
                        {book.pages}
                      </td>
                      <td className="py-3 px-1.5 text-center font-semibold text-slate-700 whitespace-nowrap">
                        {book.fileSize}
                      </td>
                      <td className="py-3 px-1.5 text-center whitespace-nowrap">
                        {book.conversionStatus ? (
                          <span
                            title={book.conversionError || book.conversionStatus}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              CONVERSION_BADGE[book.conversionStatus] ||
                              'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            <Headphones className="w-3 h-3 shrink-0" />
                            <span>{book.conversionStatus}</span>
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-slate-400">
                            {book.language}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-1.5 text-slate-700 text-[11px] font-medium whitespace-nowrap">
                        <div className="leading-tight font-semibold text-slate-700">
                          {createdDatePart || '-'}
                        </div>
                        {createdTimePart && (
                          <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                            {createdTimePart}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleStatus(book)}
                          className="inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span
                            className={`w-8.5 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                              book.active ? 'bg-indigo-600' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${
                                book.active ? 'translate-x-3.5' : 'translate-x-0'
                              }`}
                            />
                          </span>
                          <span
                            className={`text-[11px] font-bold ${
                              book.active ? 'text-emerald-700' : 'text-rose-600'
                            }`}
                          >
                            {book.active ? 'Active' : 'Inactive'}
                          </span>
                        </button>
                      </td>

                      <td className="py-3 px-1.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleVisibility(book)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border cursor-pointer transition-colors ${
                            book.visible
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/70'
                              : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70'
                          }`}
                        >
                          {book.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          <span>{book.visible ? 'Visible' : 'Hidden'}</span>
                        </button>
                      </td>

                      <td className="py-3 pl-1.5 pr-3.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingBook(book)}
                            title="Edit EBook"
                            className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setViewingBook(book)}
                            title="View EBook Details"
                            className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {book.hasPdf && (
                            <button
                              type="button"
                              onClick={() => handleConvertAudio(book)}
                              title="Generate AI Audiobook from PDF"
                              className="w-7 h-7 rounded-lg border border-emerald-200/80 bg-white hover:bg-emerald-50 text-emerald-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                            >
                              <Headphones className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDuplicate(book)}
                            title="Duplicate EBook"
                            className="w-7 h-7 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shadow-2xs cursor-pointer transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingBook(book)}
                            title="Delete EBook"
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
          {ebooks.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-slate-400 font-semibold">
              {loading ? 'Loading EBooks...' : 'No EBooks match the selected filters.'}
            </div>
          ) : (
            ebooks.map((book, idx) => {
              const rowNum = (safePage - 1) * pageSize + idx + 1;
              const catMeta = CATEGORY_META[book.category] || CATEGORY_META.Technology;
              const CatIcon = catMeta.Icon;

              return (
                <div
                  key={`${book.id}-${rowNum}`}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-3 min-w-0">
                      <EbookCoverTile book={book} />
                      <div className="min-w-0 flex-1 overflow-hidden">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10.5px] font-bold text-slate-400">#{rowNum}</span>
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10.5px] font-bold">
                            {book.code}
                          </span>
                        </div>
                        <h4 className="text-[13.5px] font-black text-indigo-700 mt-0.5 leading-tight line-clamp-2 [overflow-wrap:anywhere]">
                          {book.title}
                        </h4>
                        <p className="text-[11.5px] text-slate-600 mt-0.5 line-clamp-2 [overflow-wrap:anywhere]">
                          {book.description || '-'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleVisibility(book)}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 cursor-pointer ${
                        book.visible
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {book.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {book.visible ? 'Visible' : 'Hidden'}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 bg-white rounded-xl p-2.5 border border-slate-200/70 text-[11.5px]">
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block">Pages</span>
                      <span className="font-bold text-slate-800">{book.pages}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block">Size</span>
                      <span className="font-bold text-slate-800">{book.fileSize}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-medium block">AI Audio</span>
                      <span className="font-bold text-slate-800">
                        {book.conversionStatus || book.language}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold ${catMeta.pill}`}
                    >
                      <CatIcon className="w-3 h-3" /> {book.category}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleStatus(book)}
                      className="inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                          book.active ? 'bg-indigo-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${
                            book.active ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </span>
                      <span
                        className={`text-[11.5px] font-bold ${
                          book.active ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {book.active ? 'Active' : 'Inactive'}
                      </span>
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
            Showing {showingFrom} to {showingTo} of {totalCatalogCount} entries
          </span>

          <div className="flex items-center gap-2.5 justify-end flex-wrap">
            <div className="w-28">
              <CustomSelect
                options={[
                  { label: '5 per page', value: 5 },
                  { label: '10 per page', value: 10 },
                ]}
                value={pageSize}
                onChange={(val) => {
                  setPageSize(Number(val));
                  setPage(1);
                }}
                buttonClassName="w-full h-8 flex items-center justify-between gap-1.5 px-2.5 bg-white border border-slate-200 rounded-lg"
                textClassName="text-[11.5px] font-bold text-slate-700"
                iconClassName="w-3.5 h-3.5 text-slate-400"
              />
            </div>

            <div className="flex items-center gap-1">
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

              {totalPages > 3 && (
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
      </div>

      {/* Modals */}
      <CreateEbookModal
        isOpen={Boolean(createOpen)}
        courses={coursesCatalog}
        onClose={() => onCloseCreate?.()}
        onSave={handleSaveModal}
      />

      <EditEbookModal
        book={editingBook}
        courses={coursesCatalog}
        isOpen={Boolean(editingBook)}
        onClose={() => setEditingBook(null)}
        onSave={handleSaveModal}
      />

      <EbookDetailsModal
        book={viewingBook}
        isOpen={Boolean(viewingBook)}
        onClose={() => setViewingBook(null)}
        onEdit={(b) => setEditingBook(b)}
        onConvertAudio={handleConvertAudio}
        onToast={onToast}
      />

      <DeleteEbookModal
        book={deletingBook}
        isOpen={Boolean(deletingBook)}
        onClose={() => setDeletingBook(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
