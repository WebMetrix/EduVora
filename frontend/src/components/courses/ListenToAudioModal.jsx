import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch } from 'react-redux';
import { 
  X, Play, Pause, SkipBack, SkipForward, 
  CheckCircle2, ChevronDown, AlertCircle, Headphones, Loader2
} from 'lucide-react';
import { t as translate, useTranslation } from '../../hooks/useTranslation';
import { fetchCourseMediaBlob } from '../../redux/slices/courseSlice';

export default function ListenToAudioModal({ 
  isOpen, 
  onClose, 
  chapterNumber,
  chapterTitle,
  chapterDesc,
  audioUrlPath = null,
  streamAudioUrl = null,
  audioDurationSeconds = 0
}) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const displayNum = chapterNumber || t('common.naLabel');
  const displayTitle = chapterTitle || t('common.naLabel');
  const displayDesc = chapterDesc || t('common.naLabel');
  const speeds = t('myCourses.audioModal.speeds');
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState('1.0x');
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [audioBlobUrl, setAudioBlobUrl] = useState('');
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState('');
  const [actualDuration, setActualDuration] = useState(0);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const audioRef = useRef(null);

  // Total duration from real audio element metadata or database fallback
  const totalSeconds = actualDuration > 0 ? Math.round(actualDuration) : (Number(audioDurationSeconds) || 0);
  const currentSeconds = audioBlobUrl ? Math.floor(currentTimeSec) : (totalSeconds > 0 ? Math.floor((progress / 100) * totalSeconds) : 0);

  const formatTime = (secs) => {
    if (!secs || secs <= 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Fetch authenticated audio stream when modal opens
  useEffect(() => {
    let active = true;
    let createdUrl = '';

    if (!isOpen) {
      setIsPlaying(false);
      setProgress(0);
      setCurrentTimeSec(0);
      setActualDuration(0);
      setAudioError('');
      setAudioBlobUrl((prev) => {
        if (prev) window.URL.revokeObjectURL(prev);
        return '';
      });
      return undefined;
    }

    const fetchUrl = streamAudioUrl || (typeof audioUrlPath === 'string' && audioUrlPath.startsWith('/courses/media/') ? audioUrlPath : null);
    if (!fetchUrl) {
      return undefined;
    }

    setAudioLoading(true);
    setAudioError('');
    dispatch(fetchCourseMediaBlob({ endpoint: fetchUrl, mimeType: 'audio/mpeg' }))
      .unwrap()
      .then((url) => {
        if (!active) {
          window.URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setAudioBlobUrl(createdUrl);
      })
      .catch(() => {
        if (!active) return;
        setAudioError('Audio file could not be loaded from storage.');
      })
      .finally(() => {
        if (active) setAudioLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) window.URL.revokeObjectURL(createdUrl);
    };
  }, [isOpen, streamAudioUrl, audioUrlPath]);

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.paddingRight = '';
      document.body.style.overflow = 'unset';
      setIsPlaying(false);
    }
    return () => {
      document.body.style.paddingRight = '';
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Keep <audio> element in sync with playbackSpeed & blob URL
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.playbackRate = parseFloat(playbackSpeed) || 1;
  }, [playbackSpeed, audioBlobUrl]);

  if (!isOpen) return null;

  const hasAudio = Boolean(streamAudioUrl || audioUrlPath || totalSeconds > 0);

  const togglePlayPause = () => {
    if (!hasAudio || audioLoading) return;
    const el = audioRef.current;
    if (el && audioBlobUrl) {
      if (isPlaying) {
        el.pause();
        setIsPlaying(false);
      } else {
        el.play()
          .then(() => setIsPlaying(true))
          .catch(() => setAudioError('Unable to start audio playback in this browser.'));
      }
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const skipSeconds = (secs) => {
    if (totalSeconds <= 0) return;
    const el = audioRef.current;
    if (el && audioBlobUrl) {
      const nextTime = Math.min(el.duration || totalSeconds, Math.max(0, el.currentTime + secs));
      el.currentTime = nextTime;
      setCurrentTimeSec(nextTime);
      setProgress(totalSeconds > 0 ? (nextTime / totalSeconds) * 100 : 0);
      return;
    }
    const percentChange = (secs / totalSeconds) * 100;
    setProgress((p) => Math.min(100, Math.max(0, p + percentChange)));
  };

  const handleSeek = (pct) => {
    setProgress(pct);
    const el = audioRef.current;
    if (el && audioBlobUrl && (el.duration || totalSeconds) > 0) {
      const targetTime = (pct / 100) * (el.duration || totalSeconds);
      el.currentTime = targetTime;
      setCurrentTimeSec(targetTime);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative z-10 w-full md:max-w-[560px] bg-white rounded-t-3xl md:rounded-[28px] shadow-2xl flex flex-col mt-auto md:mt-0 overflow-hidden animate-slide-up md:animate-fade-in border-t md:border border-slate-100 max-h-[92vh]">
        
        {/* Mobile Drag Handle */}
        <div className="w-full flex justify-center pt-3 pb-1 md:hidden">
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* Header with Title & Close Button */}
        <div className="flex items-center justify-between px-5 md:px-7 py-3 border-b border-slate-100">
          <h3 className="text-[16px] md:text-[20px] font-black text-slate-900 tracking-tight">
            {t('myCourses.audioModal.title')}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={t('myCourses.audioModal.closeAria')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 md:p-7 flex flex-col gap-5 md:gap-6 overflow-y-auto custom-scrollbar">
          
          {/* Track Artwork & Info Row */}
          <div className="flex items-center sm:items-start gap-4 sm:gap-5">
            {/* Dynamic Artwork Card / Placeholder */}
            <div className="w-[92px] h-[92px] sm:w-[130px] sm:h-[130px] rounded-2xl overflow-hidden relative shrink-0 shadow-md border border-slate-200/60 group bg-slate-900 flex items-center justify-center p-2 text-center">
              {audioUrlPath && typeof audioUrlPath === 'string' && (audioUrlPath.endsWith('.jpg') || audioUrlPath.endsWith('.png') || audioUrlPath.endsWith('.webp')) ? (
                <>
                  <img
                    src={audioUrlPath}
                    alt={t('myCourses.audioModal.artworkAlt')}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Number badge on artwork */}
                  <div className="absolute top-2 left-2 text-white font-black text-[22px] sm:text-[28px] leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
                    {displayNum}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
                </>
              ) : (
                <div className="flex flex-col items-center justify-center gap-1.5 text-slate-400">
                  <Headphones className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-400" />
                  <span className="text-[10px] sm:text-[11px] font-bold text-slate-300">
                    {t('myCourses.audioModal.chShort', { num: displayNum })}
                  </span>
                  <span className="text-[8px] font-semibold text-slate-500 uppercase tracking-wider">
                    {t('myCourses.audioModal.artworkNa')}
                  </span>
                </div>
              )}
            </div>

            {/* Track Details */}
            <div className="flex flex-col text-left flex-1 min-w-0 pt-0.5">
              <span className="text-[11px] sm:text-[13px] font-bold text-indigo-600 mb-0.5 sm:mb-1">
                {t('myCourses.audioModal.chapterLabel', { num: displayNum })}
              </span>
              <h4 className="text-[16px] sm:text-[20px] font-extrabold text-slate-900 leading-snug mb-1 sm:mb-2">
                {displayTitle}
              </h4>
              <p className="text-[11px] sm:text-[13px] text-slate-500 font-medium leading-relaxed">
                {displayDesc}
              </p>
            </div>
          </div>

          {/* Audio Unavailable Notice or Error */}
          {(!hasAudio || audioError) && (
            <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-xl flex items-center gap-2.5 text-amber-800 text-[12px] font-medium">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{audioError || t('myCourses.audioModal.unavailableNotice')}</span>
            </div>
          )}

          {/* Hidden HTML5 Audio Player */}
          {audioBlobUrl && (
            <audio
              ref={audioRef}
              src={audioBlobUrl}
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur) && dur > 0) setActualDuration(dur);
              }}
              onTimeUpdate={(e) => {
                const el = e.currentTarget;
                setCurrentTimeSec(el.currentTime);
                const dur = el.duration || totalSeconds;
                if (dur > 0) setProgress((el.currentTime / dur) * 100);
              }}
              onEnded={() => {
                setIsPlaying(false);
                setProgress(100);
              }}
            />
          )}

          {/* Progress Bar & Timers */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              <span className="text-[11px] sm:text-[12px] font-bold text-slate-600 min-w-[34px] sm:min-w-[38px] text-right">
                {formatTime(currentSeconds)}
              </span>
              <div className="relative flex-1 flex items-center group py-1.5">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="0.1"
                  value={progress}
                  disabled={!hasAudio || audioLoading}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-[#4f3bf3] focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed"
                />
              </div>
              <span className="text-[11px] sm:text-[12px] font-bold text-slate-600 min-w-[34px] sm:min-w-[38px]">
                {totalSeconds > 0 ? formatTime(totalSeconds) : t('common.naLabel')}
              </span>
            </div>
          </div>

          {/* Controls Row */}
          <div className="flex items-center justify-center gap-2.5 xs:gap-3.5 sm:gap-6 py-1">
            {/* Rewind 10s */}
            <button
              onClick={() => skipSeconds(-10)}
              disabled={!hasAudio}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 hover:text-indigo-600 transition-all active:scale-95 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title={t('myCourses.audioModal.rewind10')}
              aria-label={t('myCourses.audioModal.rewind10')}
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4.5 10A8 8 0 1 1 4.5 14" />
                <polyline points="1.5 6 4.5 10 8.5 7" />
                <text x="12" y="15" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="currentColor" stroke="none">10</text>
              </svg>
            </button>

            {/* Previous / Skip Back */}
            <button
              onClick={() => skipSeconds(-30)}
              disabled={!hasAudio}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 hover:text-indigo-600 transition-all active:scale-95 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title={t('myCourses.audioModal.prevChapter')}
              aria-label={t('myCourses.audioModal.prevChapter')}
            >
              <SkipBack className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
            </button>

            {/* Center Play/Pause Button */}
            <button
              onClick={togglePlayPause}
              disabled={!hasAudio || audioLoading}
              className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#4f3bf3] hover:bg-[#4330ea] text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 transition-transform active:scale-95 shrink-0 hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label={isPlaying ? t('myCourses.audioModal.pauseAria') : t('myCourses.audioModal.playAria')}
            >
              {audioLoading ? (
                <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
              ) : (
                <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5" />
              )}
            </button>

            {/* Next / Skip Forward */}
            <button
              onClick={() => skipSeconds(30)}
              disabled={!hasAudio}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 hover:text-indigo-600 transition-all active:scale-95 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title={t('myCourses.audioModal.nextChapter')}
              aria-label={t('myCourses.audioModal.nextChapter')}
            >
              <SkipForward className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
            </button>

            {/* Forward 10s */}
            <button
              onClick={() => skipSeconds(10)}
              disabled={!hasAudio}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 hover:text-indigo-600 transition-all active:scale-95 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title={t('myCourses.audioModal.forward10')}
              aria-label={t('myCourses.audioModal.forward10')}
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19.5 10A8 8 0 1 0 19.5 14" />
                <polyline points="22.5 6 19.5 10 15.5 7" />
                <text x="12" y="15" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="currentColor" stroke="none">10</text>
              </svg>
            </button>

            {/* Speed Selector Dropdown */}
            <div className="relative shrink-0">
              <button
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                className="px-2.5 py-1.5 border border-slate-200 hover:border-slate-300 rounded-xl text-[11px] sm:text-[12px] font-bold text-slate-700 flex items-center gap-1 transition-colors bg-white shadow-2xs active:scale-95 cursor-pointer"
              >
                <span>{playbackSpeed}</span>
                <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
              </button>

              {showSpeedMenu && (
                <div className="absolute right-0 sm:left-1/2 sm:-translate-x-1/2 bottom-full mb-1.5 w-24 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-30 animate-fade-in">
                  {speeds.map((spd) => (
                    <button
                      key={spd}
                      onClick={() => {
                        setPlaybackSpeed(spd);
                        setShowSpeedMenu(false);
                      }}
                      className={`w-full px-3 py-1.5 text-left text-[11px] sm:text-[12px] font-bold transition-colors flex items-center justify-between cursor-pointer ${
                        playbackSpeed === spd
                          ? 'text-indigo-600 bg-indigo-50/70 font-extrabold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{spd}</span>
                      {playbackSpeed === spd && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>,
    document.body
  );
}
