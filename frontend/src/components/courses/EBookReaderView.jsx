import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft, Bookmark, Maximize2, Minimize2, BookOpen,
  Lock, Headphones, ChevronLeft, ChevronRight, ChevronDown,
  Minus, Plus, Loader2, AlertCircle, Download
} from 'lucide-react';
import ListenToAudioModal from './ListenToAudioModal';
import { useTranslation } from '../../hooks/useTranslation';
import {
  fetchEBookReaderDetails,
  fetchCourseMediaBlob,
  saveUserCourseProgress,
  setActiveChapter,
  updateLocalProgress
} from '../../redux/slices/courseSlice';

export default function EBookReaderView({
  packageData,
  ebookData,
  initialShowAudio = false,
  onBack
}) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { readerEBook, readerChapters, activeChapter: reduxActiveChapter, readerLoading } = useSelector((state) => state.course);

  const [isAudioModalOpen, setIsAudioModalOpen] = useState(initialShowAudio);
  const [currentPage, setCurrentPage] = useState(ebookData?.currentPage || 1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [isBookmarked, setIsBookmarked] = useState(ebookData?.isBookmarked || false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [mobileTab, setMobileTab] = useState('reader'); // 'reader' or 'contents'
  const [pdfBlobUrl, setPdfBlobUrl] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);

  const resolvedEBookId = ebookData?.ebookId || (typeof ebookData?.id === 'number' ? ebookData.id : parseInt(String(ebookData?.id).replace(/\D/g, ''))) || 1;
  const pdfStreamEndpoint =
    readerEBook?.streamPdfUrl ||
    ebookData?.streamPdfUrl ||
    ((readerEBook?.pdfFilePath || ebookData?.pdfFilePath) ? `/courses/media/ebook/${resolvedEBookId}` : null);

  // Fetch reader details from backend on mount or ebook change
  useEffect(() => {
    if (resolvedEBookId) {
      dispatch(fetchEBookReaderDetails({ ebookId: resolvedEBookId }));
    }
  }, [dispatch, resolvedEBookId]);

  // Fetch authenticated PDF stream for inline viewing
  useEffect(() => {
    let active = true;
    let createdUrl = '';

    if (!pdfStreamEndpoint) {
      setPdfBlobUrl('');
      return undefined;
    }

    setPdfLoading(true);
    dispatch(fetchCourseMediaBlob({ endpoint: pdfStreamEndpoint, mimeType: 'application/pdf' }))
      .unwrap()
      .then((url) => {
        if (!active) {
          window.URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setPdfBlobUrl(createdUrl);
      })
      .catch(() => {
        if (active) setPdfBlobUrl('');
      })
      .finally(() => {
        if (active) setPdfLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) window.URL.revokeObjectURL(createdUrl);
    };
  }, [pdfStreamEndpoint]);

  // Sync initial state when readerEBook updates
  useEffect(() => {
    if (readerEBook) {
      if (readerEBook.currentPage) setCurrentPage(readerEBook.currentPage);
      if (readerEBook.isBookmarked !== undefined) setIsBookmarked(readerEBook.isBookmarked);
    }
  }, [readerEBook]);

  // Pure dynamic chapters from DB
  const chapters = readerChapters || [];
  const totalPages = readerEBook?.totalPages || ebookData?.totalPages || 0;
  const hasChapters = chapters.length > 0;

  const currentChapter = hasChapters ? (chapters[activeChapterIndex] || chapters[0]) : null;

  const handleZoom = (delta) => {
    setZoomLevel((prev) => Math.min(150, Math.max(70, prev + delta)));
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => { });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => { });
      }
      setIsFullscreen(false);
    }
  };

  const syncProgress = (newPage, bookmarkVal, targetChapterId) => {
    dispatch(updateLocalProgress({
      ebookId: resolvedEBookId,
      currentPage: newPage,
      isBookmarked: bookmarkVal !== undefined ? bookmarkVal : isBookmarked
    }));

    dispatch(saveUserCourseProgress({
      ebookId: resolvedEBookId,
      currentPage: newPage,
      lastChapterId: targetChapterId || currentChapter?.id || currentChapter?.chapterId || null,
      isBookmarked: bookmarkVal !== undefined ? bookmarkVal : isBookmarked,
      status: totalPages > 0 && newPage >= totalPages ? 'completed' : newPage > 1 ? 'inProgress' : 'notStarted'
    }));
  };

  const handlePrevPage = () => {
    if (totalPages <= 0) return;
    const nextP = Math.max(1, currentPage - 1);
    setCurrentPage(nextP);
    syncProgress(nextP);
  };

  const handleNextPage = () => {
    if (totalPages <= 0) return;
    const nextP = Math.min(totalPages, currentPage + 1);
    setCurrentPage(nextP);
    syncProgress(nextP);
  };

  const handlePageSelect = (pageNumber) => {
    setCurrentPage(pageNumber);
    syncProgress(pageNumber);
  };

  const handleBookmarkToggle = () => {
    const nextVal = !isBookmarked;
    setIsBookmarked(nextVal);
    syncProgress(currentPage, nextVal);
  };

  const handleChapterClick = (idx, ch) => {
    if (!ch.isLocked) {
      setActiveChapterIndex(idx);
      setMobileTab('reader');
      const startP = ch.startPage || 1;
      setCurrentPage(startP);
      syncProgress(startP, isBookmarked, ch.id || ch.chapterId);
    }
  };

  const completionPct = totalPages > 0
    ? Math.min(100, Math.max(0, Math.round((currentPage / totalPages) * 100)))
    : 0;

  return (
    <div className="w-full flex flex-col gap-4 sm:gap-5 pb-2 sm:pb-4">

      {/* Mobile Tab Switcher (< 1024px) for focused reading */}
      <div className="flex lg:hidden bg-slate-100 p-1 rounded-2xl w-full border border-slate-200/60 shadow-inner">
        <button
          onClick={() => setMobileTab('reader')}
          className={`flex-1 py-2 text-[12px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${mobileTab === 'reader'
            ? 'bg-white text-indigo-700 shadow-2xs'
            : 'text-slate-600 hover:text-slate-900'
            }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{t('myCourses.reader.bookView')}</span>
        </button>
        <button
          onClick={() => setMobileTab('contents')}
          className={`flex-1 py-2 text-[12px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 ${mobileTab === 'contents'
            ? 'bg-white text-indigo-700 shadow-2xs'
            : 'text-slate-600 hover:text-slate-900'
            }`}
        >
          <span>{t('myCourses.reader.ebookContentsTab')}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-extrabold">
            {chapters.length}
          </span>
        </button>
      </div>

      {/* ================= CONTROLS TOOLBAR (ABOVE BOOK PAGE) ================= */}
      <div className="flex items-center justify-between gap-2 bg-white/90 backdrop-blur-sm p-2 sm:p-2.5 rounded-2xl border border-slate-200/80 shadow-2xs">

        {/* Left Toolbar: Quick Actions / Page Selector */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Quick Audio Play Button */}
          <button
            onClick={() => setIsAudioModalOpen(true)}
            className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 bg-indigo-50 border border-indigo-200 text-indigo-600 hover:bg-indigo-100/70 rounded-xl text-[11px] sm:text-[13px] font-bold transition-all shadow-2xs active:scale-95 shrink-0 cursor-pointer"
          >
            <Headphones className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{t('myCourses.reader.listenAudio')}</span>
          </button>

          {/* Page Selector Pill */}
          <div className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-[13px] font-medium text-slate-500 shrink-0">
            <span className="hidden xs:inline">{t('myCourses.reader.jumpTo')}</span>
            <div className="relative">
              <select
                value={currentPage}
                onChange={(e) => handlePageSelect(Number(e.target.value))}
                disabled={totalPages <= 0}
                className="appearance-none bg-white border border-slate-200 rounded-xl px-2.5 sm:px-3 py-1 sm:py-1.5 pr-5.5 sm:pr-7 font-bold text-slate-800 text-[11px] sm:text-[13px] shadow-2xs cursor-pointer focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {totalPages > 0 ? (
                  Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <option key={p} value={p}>
                      {t('myCourses.reader.pageOption', { page: p })}
                    </option>
                  ))
                ) : (
                  <option value={1}>{t('myCourses.reader.page1Na')}</option>
                )}
              </select>
              <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Right Toolbar: Zoom controls + Bookmark + Fullscreen */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Zoom Controls Pill */}
          <div className="flex items-center bg-white border border-slate-200 rounded-xl px-1.5 sm:px-2.5 py-1 sm:py-1.5 shadow-2xs text-slate-700 text-[11px] sm:text-[12px] font-bold gap-1 sm:gap-2 shrink-0">
            <button
              onClick={() => handleZoom(-10)}
              className="p-0.5 hover:text-indigo-600 transition-colors cursor-pointer"
              title={t('myCourses.reader.zoomOut')}
            >
              <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </button>
            <span className="min-w-[30px] sm:min-w-[42px] text-center">{zoomLevel}%</span>
            <button
              onClick={() => handleZoom(10)}
              className="p-0.5 hover:text-indigo-600 transition-colors cursor-pointer"
              title={t('myCourses.reader.zoomIn')}
            >
              <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </button>
          </div>

          {/* Download PDF Button */}
          {pdfStreamEndpoint && (
            <button
              onClick={() => {
                if (pdfBlobUrl) {
                  const a = document.createElement('a');
                  a.href = pdfBlobUrl;
                  a.download = `${(readerEBook?.title || ebookData?.title || 'ebook').replace(/[^a-zA-Z0-9_-]+/g, '_')}.pdf`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                }
              }}
              className="flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-[13px] font-bold text-indigo-600 hover:bg-indigo-50 bg-white border border-indigo-200/90 shadow-2xs transition-colors cursor-pointer"
              title="Download PDF"
            >
              <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden md:inline">PDF</span>
            </button>
          )}

          {/* Bookmark Button */}
          <button
            onClick={handleBookmarkToggle}
            className={`flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-[13px] font-bold transition-colors cursor-pointer ${isBookmarked
              ? 'text-indigo-600 bg-indigo-50 border border-indigo-100'
              : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200/90 shadow-2xs'
              }`}
            title={t('myCourses.reader.bookmark')}
          >
            <Bookmark className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isBookmarked ? 'fill-current text-indigo-600' : ''}`} />
            <span className="hidden md:inline">{t('myCourses.reader.bookmark')}</span>
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-[13px] font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200/90 shadow-2xs transition-colors cursor-pointer"
            title={t('myCourses.reader.fullscreen')}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            <span className="hidden md:inline">{t('myCourses.reader.fullscreen')}</span>
          </button>
        </div>

      </div>

      {/* ================= MAIN TWO-COLUMN CONTENT GRID ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">

        {/* ================= LEFT / CENTER CANVAS: BOOK FOCUSED UI ================= */}
        <div
          className={`lg:col-span-8 xl:col-span-8 flex flex-col items-center justify-center bg-transparent sm:bg-[#f8fafc] sm:border border-slate-200/70 sm:rounded-[28px] p-0 sm:p-8 lg:p-12 relative sm:shadow-inner ${mobileTab === 'contents' ? 'hidden lg:flex' : 'flex'
            }`}
        >
          {(readerLoading || pdfLoading) ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
              <span className="text-[13px] font-semibold">{t('myCourses.reader.loadingChapter')}</span>
            </div>
          ) : pdfBlobUrl ? (
            <div className="w-full h-[68vh] sm:h-[76vh] bg-white rounded-2xl shadow-md border border-slate-200/90 overflow-hidden">
              <iframe
                src={`${pdfBlobUrl}#page=${currentPage}`}
                title={readerEBook?.title || ebookData?.title || 'EBook PDF'}
                className="w-full h-full border-0"
              />
            </div>
          ) : !hasChapters ? (
            /* Empty State when no chapters are in DB */
            <div className="w-full max-w-[490px] bg-white rounded-[22px] sm:rounded-[26px] shadow-sm border border-slate-200/90 p-8 sm:p-12 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mb-2">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="text-[18px] sm:text-[20px] font-black text-slate-900">
                {t('myCourses.reader.chapterDetailsNa')}
              </h3>
              <p className="text-[13px] text-slate-500 font-medium leading-relaxed max-w-sm">
                {t('myCourses.reader.noChaptersConfigured')}
              </p>
            </div>
          ) : (
            /* ================= PRINTED BOOK PAGE ================= */
            <div
              className="w-full max-w-[490px] bg-white rounded-[22px] sm:rounded-[26px] shadow-[0_4px_25px_rgba(0,0,0,0.04)] sm:shadow-[0_12px_45px_rgba(0,0,0,0.06)] border border-slate-200/90 p-6 sm:p-10 lg:p-12 flex flex-col justify-between transition-transform duration-200"
              style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
            >
              {/* Top Chapter Label & Accent Underline */}
              <div className="flex flex-col items-start pt-1">
                <span className="text-[11px] sm:text-[12px] font-black tracking-widest text-[#1a1446] uppercase">
                  {t('myCourses.reader.chapterHeading', { num: currentChapter?.number || t('common.naLabel') })}
                </span>
                <div className="w-12 h-[2.5px] bg-[#4f3bf3] rounded-full mt-2 mb-6" />

                {/* Chapter Title */}
                <h2 className="text-[28px] sm:text-[34px] font-black text-[#1a1446] leading-[1.18] tracking-tight mb-5">
                  {currentChapter?.title || t('common.naLabel')}
                </h2>

                {/* Subtitle if available */}
                {currentChapter?.subtitle && currentChapter.subtitle !== 'N/A' && (
                  <span className="text-[12px] font-bold text-[#4f3bf3] uppercase tracking-wider mb-2">
                    {currentChapter.subtitle}
                  </span>
                )}

                {/* Italic Lead Paragraph */}
                <p className="text-[13.5px] sm:text-[15px] text-slate-700 italic font-medium leading-[1.7] mb-6">
                  {reduxActiveChapter?.leadParagraph && reduxActiveChapter.leadParagraph !== 'N/A'
                    ? reduxActiveChapter.leadParagraph
                    : currentChapter?.leadParagraph && currentChapter.leadParagraph !== 'N/A'
                      ? currentChapter.leadParagraph
                      : t('myCourses.reader.noSummaryNa')}
                </p>

                {/* Content Body if available */}
                {reduxActiveChapter?.contentBody && reduxActiveChapter.contentBody !== 'N/A' && (
                  <p className="text-[13px] text-slate-600 leading-relaxed font-normal mb-6">
                    {reduxActiveChapter.contentBody}
                  </p>
                )}
              </div>

              {/* Bottom Illustration (only rendered if provided in DB) */}
              {(reduxActiveChapter?.illustrationPath || currentChapter?.illustrationPath) ? (
                <div className="w-full flex justify-center my-auto py-2">
                  <div className="w-full max-w-[280px] sm:max-w-[340px] rounded-xl overflow-hidden shadow-xs border border-slate-100">
                    <img
                      src={reduxActiveChapter?.illustrationPath || currentChapter?.illustrationPath}
                      alt={currentChapter?.title || t('myCourses.reader.chapterIllustrationAlt')}
                      className="w-full h-auto object-contain mx-auto"
                    />
                  </div>
                </div>
              ) : (
                <div className="w-full py-6 flex flex-col items-center justify-center text-center text-slate-300">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {t('myCourses.reader.illustrationNa')}
                  </span>
                </div>
              )}

              {/* Stepper Navigation Row: <  1/45  > */}
              <div className="flex items-center justify-between w-full max-w-[320px] mx-auto mt-6 px-1">
                {/* Prev Button */}
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage <= 1 || totalPages <= 0}
                  className="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-2xs hover:border-indigo-300 hover:bg-indigo-50/50 flex items-center justify-center text-indigo-600 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer"
                  aria-label={t('myCourses.reader.prevPageAria')}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Page Badge: 1 / 45 */}
                <div className="px-5 py-1.5 bg-white border border-slate-200/90 rounded-full shadow-2xs text-[12px] sm:text-[13px] font-bold text-indigo-700 tracking-wider">
                  {totalPages > 0 ? t('myCourses.reader.pageProgress', { current: currentPage, total: totalPages }) : t('myCourses.reader.page1NaBadge')}
                </div>

                {/* Next Button */}
                <button
                  onClick={handleNextPage}
                  disabled={currentPage >= totalPages || totalPages <= 0}
                  className="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-2xs hover:border-indigo-300 hover:bg-indigo-50/50 flex items-center justify-center text-indigo-600 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer"
                  aria-label={t('myCourses.reader.nextPageAria')}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Bottom Progress Bar with Circular Dot Indicator */}
              <div className="w-full max-w-[340px] mx-auto mt-5 relative py-2">
                <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#4f3bf3] rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(2, totalPages > 0 ? (currentPage / totalPages) * 100 : 0)}%` }}
                  />
                </div>
                {/* Circular Dot Indicator */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-[#4f3bf3] rounded-full border-2 border-white shadow-xs pointer-events-none transition-all duration-300"
                  style={{ left: `calc(${Math.min(98, Math.max(2, totalPages > 0 ? (currentPage / totalPages) * 100 : 0))}% - 6px)` }}
                />
              </div>

            </div>
          )}

        </div>

        {/* ================= RIGHT SIDEBAR: EBOOK CONTENTS ================= */}
        <div
          className={`lg:col-span-4 xl:col-span-4 bg-white border border-slate-200/80 rounded-2xl sm:rounded-[24px] p-4 sm:p-6 shadow-sm flex flex-col gap-4 ${mobileTab === 'reader' ? 'hidden lg:flex' : 'flex'
            }`}
        >

          {/* Header & Progress */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
                {t('myCourses.reader.ebookContents')}
              </h3>
              <span className="text-[12px] font-bold text-emerald-600">
                {totalPages > 0 ? t('myCourses.reader.completedPct', { pct: completionPct }) : t('common.naLabel')}
              </span>
            </div>

            {/* Green Progress Bar */}
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          {/* Chapters List */}
          {!hasChapters ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center text-slate-400 text-[12px] font-medium my-2">
              {t('myCourses.reader.noChaptersAvailable')}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 my-1">
              {chapters.map((ch, idx) => {
                const isActive = idx === activeChapterIndex;

                return (
                  <div
                    key={ch.id || ch.chapterId || idx}
                    onClick={() => handleChapterClick(idx, ch)}
                    className={`p-3 sm:p-3.5 rounded-xl sm:rounded-2xl flex items-center justify-between transition-all ${isActive
                      ? 'bg-[#eeedfc] border border-indigo-200/90 shadow-sm'
                      : ch.isLocked
                        ? 'bg-white border border-slate-100 opacity-80 cursor-not-allowed'
                        : 'bg-white border border-slate-100 hover:border-slate-200 cursor-pointer'
                      }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 ${isActive
                          ? 'bg-indigo-600 text-white'
                          : 'bg-indigo-50/80 text-indigo-600'
                          }`}
                      >
                        <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span
                          className={`text-[12px] sm:text-[13px] font-bold truncate leading-tight ${isActive ? 'text-indigo-800 font-extrabold' : 'text-slate-800'
                            }`}
                        >
                          {ch.number || t('common.naLabel')}. {ch.title || t('common.naLabel')}
                        </span>
                        <span
                          className={`text-[10px] sm:text-[11px] font-medium ${isActive ? 'text-indigo-600' : 'text-slate-400'
                            }`}
                        >
                          {ch.pages || ch.pagesLabel || (ch.startPage && ch.endPage ? t('myCourses.reader.pageRange', { start: ch.startPage, end: ch.endPage }) : t('common.naLabel'))}
                        </span>
                      </div>
                    </div>

                    {ch.isLocked && (
                      <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 shrink-0 ml-2" />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Card: Want to listen instead? */}
          <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3 mt-2.5 sm:mt-auto">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                <Headphones className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <h4 className="text-[12px] sm:text-[13px] font-extrabold text-slate-900 leading-tight">
                  {t('myCourses.reader.listenInsteadTitle')}
                </h4>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  {t('myCourses.reader.listenInsteadDesc')}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsAudioModalOpen(true)}
              className="w-full py-2.5 bg-white border border-emerald-300 text-emerald-600 hover:bg-emerald-50 rounded-xl text-[12px] font-bold flex items-center justify-center gap-2 shadow-2xs transition-all active:scale-95 cursor-pointer"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>{t('myCourses.reader.playAudio')}</span>
            </button>
          </div>

        </div>

      </div>

      {/* ================= AUDIO PLAYBACK MODAL ================= */}
      <ListenToAudioModal
        isOpen={isAudioModalOpen}
        onClose={() => setIsAudioModalOpen(false)}
        chapterNumber={currentChapter?.number || t('common.naLabel')}
        chapterTitle={currentChapter?.title || (readerEBook?.title || ebookData?.title || t('common.naLabel'))}
        chapterDesc={reduxActiveChapter?.audioDesc && reduxActiveChapter.audioDesc !== 'N/A'
          ? reduxActiveChapter.audioDesc
          : currentChapter?.audioDesc && currentChapter.audioDesc !== 'N/A'
            ? currentChapter.audioDesc
            : t('common.naLabel')}
        audioUrlPath={reduxActiveChapter?.audioUrlPath || currentChapter?.audioUrlPath || null}
        streamAudioUrl={
          reduxActiveChapter?.streamAudioUrl ||
          currentChapter?.streamAudioUrl ||
          ((reduxActiveChapter?.chapterId || currentChapter?.chapterId || currentChapter?.id)
            ? `/courses/media/audio/${reduxActiveChapter?.chapterId || currentChapter?.chapterId || currentChapter?.id}`
            : null)
        }
        audioDurationSeconds={reduxActiveChapter?.audioDurationSeconds || currentChapter?.audioDurationSeconds || 0}
      />
    </div>
  );
}
