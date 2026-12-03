import React, { useState, useEffect } from 'react';
import { Headphones, Eye, EyeOff, Star, Clock, Play, Pause } from 'lucide-react';
import PackageModalShell from './PackageModalShell';
import { AudioBookCoverTile } from './audioBookConfig';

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

export default AudioBookDetailsModal;
