import React, { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { Headphones, Eye, EyeOff, Star, Clock, Play, Pause, Sparkles } from 'lucide-react';
import PackageModalShell from './PackageModalShell';
import { AudioBookCoverTile } from './audioBookConfig';
import { fetchPackageMediaBlob } from '../../redux/slices/packageSlice';

export function AudioBookDetailsModal({ book, isOpen, onClose, onEdit, onConvertAudio, onToast }) {
  const dispatch = useDispatch();
  const [playingPreview, setPlayingPreview] = useState(false);
  const [audioBlobUrl, setAudioBlobUrl] = useState('');
  const audioElRef = useRef(null);

  useEffect(() => {
    setPlayingPreview(false);
    setAudioBlobUrl((prev) => {
      if (prev) window.URL.revokeObjectURL(prev);
      return '';
    });
  }, [book?.id, isOpen]);

  useEffect(() => {
    return () => {
      if (audioBlobUrl) window.URL.revokeObjectURL(audioBlobUrl);
    };
  }, [audioBlobUrl]);

  if (!book) return null;

  const handleTogglePlay = async () => {
    if (playingPreview) {
      audioElRef.current?.pause();
      setPlayingPreview(false);
      return;
    }

    if (!book.audioUrlPath) {
      onToast?.('info', 'No synthesized or uploaded audio file exists yet. Use Generate AI Audio first.');
      return;
    }

    try {
      let src = audioBlobUrl;
      if (!src) {
        src = await dispatch(
          fetchPackageMediaBlob({
            endpoint: `/admin/packages/media/audio/${book.id}`,
            mimeType: 'audio/mpeg',
          })
        ).unwrap();
        setAudioBlobUrl(src);
      }
      setTimeout(() => {
        if (audioElRef.current) {
          audioElRef.current.src = src;
          audioElRef.current.play().then(() => setPlayingPreview(true)).catch(() => {
            onToast?.('error', 'Audio playback failed.');
          });
        }
      }, 20);
    } catch {
      onToast?.('error', 'Audio file not found on storage.');
    }
  };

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
            {book.pdfFilePath && onConvertAudio && (
              <button
                type="button"
                onClick={() => onConvertAudio(book)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Re-generate AI Audio
              </button>
            )}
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
          <div className="min-w-0 flex-1">
            <span className="inline-flex px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[11px] font-bold">
              {book.code}
            </span>
            <h3 className="text-[16px] font-black text-slate-900 mt-0.5 [overflow-wrap:anywhere]">{book.title}</h3>
            <span className="inline-flex mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70">
              {book.category}
            </span>
          </div>
        </div>

        <p className="text-slate-600 leading-relaxed">{book.description || '-'}</p>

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
            <span className="text-[11px] text-slate-400 font-medium block">Worker Status</span>
            <span className="font-bold text-indigo-700 block mt-0.5">{book.conversionStatus || book.language}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="w-9 h-9 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              {playingPreview ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>
            <div className="min-w-0">
              <p className="font-bold text-slate-900 truncate">
                {book.fileName || 'Pending audio file'}
              </p>
              <p className="text-[11px] text-indigo-700 font-semibold">
                {playingPreview ? 'Playing live audio stream...' : 'Tap play to preview audio file'}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono font-bold text-slate-500 shrink-0">
            {book.duration}
          </span>
        </div>

        <audio ref={audioElRef} onEnded={() => setPlayingPreview(false)} className="hidden" />
      </div>
    </PackageModalShell>
  );
}

export default AudioBookDetailsModal;
