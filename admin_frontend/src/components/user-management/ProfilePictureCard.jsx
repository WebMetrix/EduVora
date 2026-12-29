import React, { useRef, useState, useEffect } from 'react';
import { Image as ImageIcon, Upload, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';

export default function ProfilePictureCard({
  avatar,
  fullName = 'User',
  initials,
  isUploading = false,
  onAvatarChange,
  onAvatarRemove,
}) {
  const fileInputRef = useRef(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatar]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('File size exceeds 2MB limit.');
      e.target.value = '';
      return;
    }

    onAvatarChange?.(file);
    e.target.value = '';
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-slate-50/50 backdrop-blur-xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 transition-all duration-300 group">
      <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100/90 mb-5">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-2xs">
          <ImageIcon className="w-4 h-4 text-indigo-600" />
        </div>
        <h3 className="text-[15px] font-extrabold text-slate-900 tracking-tight">
          Profile Picture
        </h3>
      </div>

      <div className="flex items-center gap-4 sm:gap-5">
        <div className="relative shrink-0">
          {avatar && !imgFailed ? (
            <img
              src={avatar}
              alt={fullName}
              onError={() => setImgFailed(true)}
              className="w-18 h-18 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-indigo-100 shadow-sm"
            />
          ) : (
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-purple-100 text-purple-700 border-2 border-purple-200 font-black text-xl flex items-center justify-center shadow-sm">
              {initials || fullName?.slice(0, 2).toUpperCase() || 'U'}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 min-w-0">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".jpg, .jpeg, .png, image/png, image/jpeg"
            disabled={isUploading}
            className="hidden"
          />

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => !isUploading && fileInputRef.current?.click()}
              disabled={isUploading}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-300/90 bg-white hover:bg-indigo-50/70 text-indigo-700 font-bold text-[12px] shadow-2xs hover:border-indigo-500 transition-all cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              ) : (
                <Upload className="w-3.5 h-3.5 stroke-[2.2]" />
              )}
              <span>{isUploading ? 'Scanning & Uploading...' : 'Change Photo'}</span>
            </button>

            <button
              type="button"
              onClick={onAvatarRemove}
              disabled={isUploading}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200/90 bg-white hover:bg-rose-50/70 text-rose-600 font-bold text-[12px] shadow-2xs hover:border-rose-400 transition-all cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-3.5 h-3.5 stroke-[2.2]" />
              <span>Remove</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-400 font-medium">
            Allowed formats: JPG, PNG (Max 2MB)
          </p>
        </div>
      </div>
    </div>
  );
}
