import React, { useState } from 'react';
import { Users, Calendar, Package } from 'lucide-react';
import UserDetailsModal from './UserDetailsModal';

const renderCompactDate = (dateStr) => {
  const parts = String(dateStr || '').trim().split(/\s+/);
  if (parts.length < 3) return dateStr;
  return (
    <span className="leading-tight">
      <span className="block 2xl:inline">{parts[0]} {parts[1]} </span>
      <span className="block 2xl:inline">{parts.slice(2).join(' ')}</span>
    </span>
  );
};

export default function RecentUsersTable({ users = [], loading = false, onViewAll }) {
  const [selectedUser, setSelectedUser] = useState(null);

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 lg:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group flex flex-col justify-between h-full">
      {/* Decorative hover gradient flare */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:bg-indigo-400/20 transition-colors duration-700" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-2.5 sm:mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <Users className="w-4 h-4" />
          </div>
          <h3 className="text-[14.5px] sm:text-[15px] font-extrabold text-slate-900 tracking-tight">
            Recent Users
          </h3>
        </div>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-[11.5px] font-bold text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer focus:outline-none"
          >
            View All
          </button>
        )}
      </div>

      {/* Desktop View Table */}
      <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar flex-1">
        <table className="w-full text-left text-[11px] 2xl:text-[12px]">
          <thead>
            <tr className="border-b border-slate-200/60 text-slate-400 font-bold">
              <th className="py-2 px-1 2xl:px-2 font-semibold text-center whitespace-nowrap">#</th>
              <th className="py-2 px-1.5 2xl:px-2 font-semibold whitespace-nowrap">User ID</th>
              <th className="py-2 px-1.5 2xl:px-2 font-semibold whitespace-nowrap">Name</th>
              <th className="py-2 px-1.5 2xl:px-2 font-semibold whitespace-nowrap">Package</th>
              <th className="py-2 px-1.5 2xl:px-2 font-semibold leading-tight">
                <span className="block 2xl:inline">Registration </span>
                <span className="block 2xl:inline">Date</span>
              </th>
              <th className="py-2 px-1.5 2xl:px-2 font-semibold text-center whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-indigo-100/30">
            {loading && users.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">
                  Loading recent users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 font-semibold">
                  No users found in the selected range.
                </td>
              </tr>
            ) : (
              users.map((user, idx) => (
                <tr
                  key={user.uuid || user.userId || idx}
                  onClick={() => setSelectedUser(user)}
                  className="group border-b border-indigo-100/30 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer"
                >
                  <td className="py-2 px-1 2xl:px-2 text-slate-400 font-medium text-center rounded-l-xl whitespace-nowrap">
                    {user.id || idx + 1}
                  </td>
                  <td className="py-2 px-1.5 2xl:px-2 font-semibold text-slate-700 group-hover:text-indigo-600 transition-colors tracking-tight whitespace-nowrap">
                    {user.userId}
                  </td>
                  <td className="py-2 px-1.5 2xl:px-2">
                    <div className="flex items-center gap-1.5 2xl:gap-2 min-w-0">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-6 h-6 rounded-full object-cover shrink-0 shadow-2xs border border-indigo-100"
                        />
                      ) : (
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 shadow-2xs transition-transform duration-300 group-hover:scale-110 group-hover:shadow-xs ${user.initialsBg || 'bg-indigo-100 text-indigo-700'}`}
                        >
                          {user.initials}
                        </span>
                      )}
                      <span className="font-bold text-slate-900 group-hover:text-indigo-950 transition-colors leading-tight">
                        {user.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-2 px-1.5 2xl:px-2 text-slate-600 font-semibold whitespace-nowrap">
                    {user.package}
                  </td>
                  <td className="py-2 px-1.5 2xl:px-2 text-slate-500 font-medium">
                    {renderCompactDate(user.regDate)}
                  </td>
                  <td className="py-2 px-1.5 2xl:px-2 text-center rounded-r-xl whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border inline-flex items-center whitespace-nowrap shadow-2xs transition-transform duration-300 group-hover:scale-105 ${
                        user.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                          : 'bg-rose-50 text-rose-700 border-rose-200/60'
                      }`}
                    >
                      {user.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="relative z-10 flex flex-col gap-2.5 md:hidden">
        {loading && users.length === 0 ? (
          <div className="py-6 text-center text-[12px] text-slate-400 font-semibold">
            Loading recent users...
          </div>
        ) : users.length === 0 ? (
          <div className="py-6 text-center text-[12px] text-slate-400 font-semibold">
            No users found in the selected range.
          </div>
        ) : (
          users.map((user, idx) => (
            <div
              key={user.uuid || user.userId || idx}
              onClick={() => setSelectedUser(user)}
              className="group p-3 sm:p-4 flex flex-col gap-2.5 bg-white/60 border border-indigo-100/50 rounded-2xl hover:bg-white hover:shadow-lg hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 cursor-pointer relative z-10"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover shrink-0 border border-indigo-100"
                    />
                  ) : (
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[10.5px] font-extrabold shrink-0 shadow-2xs transition-transform duration-300 group-hover:scale-110 ${user.initialsBg || 'bg-indigo-100 text-indigo-700'}`}
                    >
                      {user.initials}
                    </span>
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="text-[12.5px] font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight truncate">
                      {user.name}
                    </span>
                    <span className="text-[10.5px] font-semibold text-slate-400">{user.userId}</span>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-transform duration-300 group-hover:scale-105 ${
                    user.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                      : 'bg-rose-50 text-rose-700 border-rose-200/60'
                  }`}
                >
                  {user.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Package className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-semibold text-slate-700">{user.package}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 justify-end">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{user.regDate}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* User Details Modal */}
      <UserDetailsModal
        user={selectedUser}
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
      />
    </div>
  );
}
