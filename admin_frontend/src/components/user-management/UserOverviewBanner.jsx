import React, { useState, useEffect } from 'react';

export default function UserOverviewBanner({ user }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [user?.uuid, user?.avatar]);

  if (!user) return null;
  const isActive = user.status === 'Active';

  return (
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-slate-50/50 backdrop-blur-xl border border-slate-200/80 p-4 sm:p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 transition-all duration-300 group">
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            {user.avatar && !imgFailed ? (
              <img
                src={user.avatar}
                alt={user.fullName}
                onError={() => setImgFailed(true)}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-2 border-indigo-100 shadow-sm"
              />
            ) : (
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-purple-100 text-purple-700 border-2 border-purple-200 font-black text-lg flex items-center justify-center shadow-sm">
                {user.initials || user.fullName?.slice(0, 2).toUpperCase() || 'U'}
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-[18px] sm:text-[20px] font-black text-slate-900 tracking-tight leading-tight">
                {user.fullName}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-bold border shadow-2xs ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                    : 'bg-rose-50 text-rose-700 border-rose-200/80'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                {user.status || 'Active'}
              </span>
            </div>
            <p className="text-[12px] sm:text-[12.5px] text-slate-500 font-medium mt-1">
              <span className="font-bold text-slate-700">{user.userId}</span>
              <span className="mx-2 text-slate-300">|</span>
              <span>Joined on {user.joinedDate || '-'}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center flex-wrap">
          <span className="px-3 py-1 rounded-xl text-[12px] font-bold bg-purple-100/70 text-purple-700 border border-purple-200/60 shadow-2xs">
            {user.role || 'User'}
          </span>
          {user.package && user.package !== '-' && (
            <span className="px-3.5 py-1 rounded-xl text-[12px] font-bold bg-indigo-100/70 text-indigo-700 border border-indigo-200/60 shadow-2xs">
              {user.package}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
