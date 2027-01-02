import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from '../hooks/useTranslation';
import { ChevronRight, ArrowLeft, Loader2 } from 'lucide-react';
import PackageCourseView from '../components/courses/PackageCourseView';
import EBookReaderView from '../components/courses/EBookReaderView';
import { fetchUserCourses, setSelectedPackageId } from '../redux/slices/courseSlice';

export default function MyCourses() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { packages, ebooks, selectedPackageId, loading } = useSelector((state) => state.course);
  const [readerState, setReaderState] = useState(null); // { ebook: item, initialShowAudio: boolean }

  useEffect(() => {
    dispatch(fetchUserCourses());
  }, [dispatch]);

  const activePackage = packages.find(
    (p) => String(p.id) === String(selectedPackageId) || String(p.packageId) === String(selectedPackageId)
  ) || packages[0];

  return (
    <div className="flex flex-col min-h-full pb-2 lg:pb-4 max-w-full overflow-hidden">
      {/* Header & Breadcrumbs Section */}
      <div className="mb-6">
        {readerState ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-[24px] lg:text-[28px] font-bold text-slate-900 mb-1 leading-tight">
                {readerState.ebook?.number || t('myCourses.defaultEbookNumber')}: {readerState.ebook?.title || t('myCourses.defaultEbookTitle')}
              </h1>
              {/* Dynamic EduVora Breadcrumbs matching Network & Orders */}
              <div className="flex items-center text-[13px] font-medium text-slate-500 gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap">
                <Link to="/dashboard" className="hover:text-indigo-600 transition-colors shrink-0">
                  {t('myCourses.breadcrumb1')}
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  onClick={() => setReaderState(null)}
                  className="hover:text-indigo-600 transition-colors shrink-0 cursor-pointer"
                >
                  {t('myCourses.breadcrumb2')}
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <button
                  onClick={() => setReaderState(null)}
                  className="hover:text-indigo-600 transition-colors shrink-0 cursor-pointer"
                >
                  {activePackage?.tag || activePackage?.name || t('myCourses.defaultPackageTag')}
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-slate-900 font-medium shrink-0">
                  {readerState.ebook?.number || t('myCourses.defaultEbookNumber')}
                </span>
              </div>
            </div>

            <button
              onClick={() => setReaderState(null)}
              className="flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 rounded-xl text-[12.5px] sm:text-[13px] font-semibold shadow-xs transition-all active:scale-95 shrink-0 w-full sm:w-fit cursor-pointer self-start sm:self-center"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('myCourses.backToPackage')}</span>
            </button>
          </div>
        ) : (
          <div>
            <h1 className="text-[24px] lg:text-[28px] font-bold text-slate-900 mb-1">
              {t('myCourses.title')}
            </h1>
            <div className="flex items-center text-[13px] font-medium text-slate-500 gap-1.5">
              <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">
                {t('myCourses.breadcrumb1')}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-900 font-medium">
                {t('myCourses.breadcrumb2')}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Main Views */}
      {readerState ? (
        <EBookReaderView
          packageData={activePackage}
          ebookData={readerState.ebook}
          initialShowAudio={readerState.initialShowAudio}
          onBack={() => setReaderState(null)}
        />
      ) : (
        <PackageCourseView
          packages={packages}
          ebooks={ebooks}
          selectedPackageId={selectedPackageId}
          loading={loading}
          onSelectPackage={(id) => dispatch(setSelectedPackageId(id))}
          onOpenReader={(ebook, initialShowAudio) => {
            setReaderState({ ebook, initialShowAudio });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </div>
  );
}
