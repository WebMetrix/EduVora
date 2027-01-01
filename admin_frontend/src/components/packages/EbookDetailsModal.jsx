import React from 'react';
import { useDispatch } from 'react-redux';
import { BookOpen, Eye, EyeOff, FileText, Download, Headphones } from 'lucide-react';
import PackageModalShell from './PackageModalShell';
import { CATEGORY_META, EbookCoverTile } from './ebookConfig';
import { fetchPackageMediaBlob } from '../../redux/slices/packageSlice';

export function EbookDetailsModal({ book, isOpen, onClose, onEdit, onToast, onConvertAudio }) {
  const dispatch = useDispatch();
  if (!book) return null;
  const catMeta = CATEGORY_META[book.category] || CATEGORY_META.Technology;
  const CatIcon = catMeta.Icon;

  const handlePreviewPdf = async () => {
    if (!book.hasPdf && !book.fileName) {
      onToast?.('info', 'No PDF file uploaded for this EBook yet.');
      return;
    }
    try {
      const url = await dispatch(
        fetchPackageMediaBlob({
          endpoint: `/admin/packages/media/ebook/${book.id}`,
          mimeType: 'application/pdf',
        })
      ).unwrap();
      window.open(url, '_blank');
    } catch {
      onToast?.('error', 'PDF file could not be loaded from storage.');
    }
  };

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
          <div className="min-w-0 flex-1">
            <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
              {book.code}
            </span>
            <h3 className="text-[16px] font-black text-slate-900 mt-0.5 [overflow-wrap:anywhere]">{book.title}</h3>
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

        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-50/60 border border-indigo-100 gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-indigo-800 font-semibold text-[12px] min-w-0">
            <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="truncate">{book.fileName || 'No PDF uploaded yet'}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {book.hasPdf && onConvertAudio && (
              <button
                type="button"
                onClick={() => onConvertAudio(book)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer"
              >
                <Headphones className="w-3 h-3" /> {book.conversionStatus === 'COMPLETED' ? 'Re-generate Audio' : 'Generate Audio'}
              </button>
            )}
            <button
              type="button"
              onClick={handlePreviewPdf}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-indigo-700 text-[11px] font-bold cursor-pointer hover:bg-indigo-50"
            >
              <Download className="w-3 h-3" /> Preview PDF
            </button>
          </div>
        </div>
      </div>
    </PackageModalShell>
  );
}

export default EbookDetailsModal;
