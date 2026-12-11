import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Edit3, Download, ChevronLeft, ChevronRight, Users } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

const PAGE_SIZE_OPTIONS = [
  { label: '10', value: '10' },
  { label: '25', value: '25' },
  { label: '50', value: '50' },
];

const getRoleBadgeClass = (role = '') => {
  const r = role.toLowerCase();
  if (r === 'admin') return 'bg-rose-100 text-rose-700 border border-rose-200/80';
  if (r === 'support') return 'bg-sky-100 text-sky-700 border border-sky-200/80';
  return 'bg-purple-100 text-purple-700 border border-purple-200/80';
};

const getPackageBadgeClass = (pkg = '') => {
  const p = pkg.toLowerCase();
  if (p.includes('diamond')) return 'bg-indigo-100 text-indigo-700 border border-indigo-200/80';
  if (p.includes('gold')) return 'bg-amber-100 text-amber-700 border border-amber-200/80';
  if (p.includes('silver')) return 'bg-slate-100 text-slate-700 border border-slate-200/90';
  return 'bg-emerald-100 text-emerald-700 border border-emerald-200/80';
};

function AvatarBadge({ src, name, initials, sizeClass = 'w-8 h-8 text-[10.5px]' }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover border border-slate-200 shrink-0 transition-transform duration-300`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-purple-100 text-purple-700 border border-purple-200 font-extrabold flex items-center justify-center shrink-0 transition-transform duration-300`}
    >
      {initials || name?.slice(0, 2).toUpperCase() || 'U'}
    </div>
  );
}

export default function UsersTable({
  users = [],
  selectedUserUuid,
  onSelectUser,
  onExport,
  exporting = false,
  loading = false,
  pageSize = 10,
  onPageSizeChange,
  currentPage = 1,
  onPageChange,
  totalUsers = 0,
  totalPages = 1,
}) {
  const startEntry = totalUsers === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endEntry = Math.min(totalUsers, currentPage * pageSize);

  const visiblePages = (() => {
    const pages = [];
    const maxButtons = 5;
    let start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, start + maxButtons - 1);
    start = Math.max(1, end - maxButtons + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  })();

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />

      {/* Table Header Bar */}
      <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span>Users</span>
          <span className="text-[13px] sm:text-[14px] text-slate-400 font-bold">
            ({totalUsers.toLocaleString('en-IN')})
          </span>
        </h3>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto flex-wrap">
          <span className="text-[11.5px] sm:text-[12px] text-slate-500 font-medium">
            Showing {startEntry} – {endEntry} of {totalUsers.toLocaleString('en-IN')}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <CustomSelect
              options={PAGE_SIZE_OPTIONS}
              value={String(pageSize)}
              onChange={(val) => onPageSizeChange && onPageSizeChange(Number(val))}
              buttonClassName="h-8 flex items-center justify-between gap-1.5 px-2.5 bg-white border border-slate-200/90 rounded-xl shadow-2xs"
              textClassName="text-[11.5px] font-bold text-slate-700"
              iconClassName="w-3 h-3 text-slate-400"
            />
            <span className="text-[11.5px] text-slate-500 font-medium">/ page</span>
          </div>
          {onExport && (
            <button
              type="button"
              onClick={onExport}
              disabled={exporting}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-700 font-bold text-[12px] shadow-2xs transition-all cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{exporting ? 'Exporting...' : 'Export'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Loading / Empty State */}
      {loading && users.length === 0 ? (
        <div className="relative z-10 py-14 text-center text-slate-400 text-[13px] font-semibold">
          Loading users...
        </div>
      ) : !loading && users.length === 0 ? (
        <div className="relative z-10 py-14 text-center flex flex-col items-center gap-2 text-slate-400">
          <Users className="w-8 h-8 text-slate-300" />
          <p className="text-[13px] font-bold text-slate-600">No users matched your filters</p>
        </div>
      ) : (
        <>
          {/* Desktop View Table */}
          <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[880px]">
              <thead>
                <tr className="border-b border-slate-100/90 bg-slate-50/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-3.5 pl-5">User ID</th>
                  <th className="py-3 px-2">Profile</th>
                  <th className="py-3 px-3">Name</th>
                  <th className="py-3 px-3">Email</th>
                  <th className="py-3 px-3">Mobile</th>
                  <th className="py-3 px-2.5 text-center">Role</th>
                  <th className="py-3 px-2.5 text-center">Package</th>
                  <th className="py-3 px-3">Registration Date</th>
                  <th className="py-3 px-2.5 text-center">Status</th>
                  <th className="py-3 px-3.5 pr-5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80 text-[12px]">
                {users.map((u) => {
                  const isSelected = selectedUserUuid === u.uuid;
                  const isActive = u.status === 'Active';

                  return (
                    <tr
                      key={u.uuid}
                      onClick={() => onSelectUser(u)}
                      className={`border-b border-indigo-100/30 hover:bg-white hover:shadow-md relative transition-all duration-200 cursor-pointer ${
                        isSelected ? 'bg-indigo-50/50 font-medium' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3.5 pl-5 font-bold text-slate-800 tracking-tight whitespace-nowrap">
                        {u.userId}
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <AvatarBadge src={u.avatar} name={u.name} initials={u.initials} sizeClass="w-8 h-8 text-[10.5px]" />
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap">
                        {u.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap font-medium">
                        {u.email}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap font-semibold">
                        {u.mobile}
                      </td>
                      <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                        <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${getRoleBadgeClass(u.role)}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                        {u.package && u.package !== '-' ? (
                          <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${getPackageBadgeClass(u.package)}`}>
                            {u.package}
                          </span>
                        ) : (
                          <span className="text-slate-400 font-bold">-</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap text-slate-600 leading-tight">
                        <div className="font-semibold text-slate-800">{u.date}</div>
                        <div className="text-[10.5px] text-slate-400 font-medium">{u.time}</div>
                      </td>
                      <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                              : 'bg-rose-50 text-rose-700 border border-rose-200/80'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                          {u.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5 pr-5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => onSelectUser(u)}
                            className="p-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 shadow-2xs transition-all cursor-pointer inline-flex items-center justify-center"
                            title="View user details"
                          >
                            <Eye className="w-4 h-4 stroke-[2]" />
                          </button>
                          <Link
                            to={`/users/edit/${encodeURIComponent(u.uuid)}`}
                            className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-indigo-700 shadow-2xs transition-all inline-flex items-center justify-center"
                            title="Edit user"
                          >
                            <Edit3 className="w-4 h-4 stroke-[2]" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="relative z-10 md:hidden p-3 space-y-2.5">
            {users.map((u) => {
              const isSelected = selectedUserUuid === u.uuid;
              const isActive = u.status === 'Active';

              return (
                <div
                  key={u.uuid}
                  onClick={() => onSelectUser(u)}
                  className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50/70 border-indigo-300 shadow-xs'
                      : 'bg-white/90 border-slate-200/80 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AvatarBadge src={u.avatar} name={u.name} initials={u.initials} sizeClass="w-10 h-10 text-[12px]" />
                      <div className="min-w-0">
                        <h4 className="text-[13.5px] font-black text-slate-900 leading-tight truncate">{u.name}</h4>
                        <p className="text-[11px] font-bold text-slate-400 mt-0.5">{u.userId}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onSelectUser(u)}
                        className="p-2 rounded-xl border border-indigo-200 bg-indigo-50/80 text-indigo-600 cursor-pointer"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <Link
                        to={`/users/edit/${encodeURIComponent(u.uuid)}`}
                        className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600"
                        title="Edit user"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                  <div className="mt-2.5 pt-2 border-t border-slate-100/90 flex flex-col gap-1 text-[11.5px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400 font-medium">Email</span>
                      <span className="font-semibold text-slate-800 truncate">{u.email}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-400 font-medium">Mobile</span>
                      <span className="font-semibold text-slate-800">{u.mobile}</span>
                    </div>
                  </div>
                  <div className="mt-2.5 pt-2 border-t border-slate-100/90 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold ${getRoleBadgeClass(u.role)}`}>{u.role}</span>
                      {u.package && u.package !== '-' && (
                        <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold ${getPackageBadgeClass(u.package)}`}>{u.package}</span>
                      )}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                        isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      {u.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Table Pagination Footer */}
      <div className="relative z-10 px-4 sm:px-5 py-3 sm:py-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-slate-50/40">
        <span className="text-[11.5px] sm:text-[12px] text-slate-500 font-medium">
          Page <strong className="text-slate-800">{currentPage}</strong> of <strong className="text-slate-800">{totalPages}</strong>
        </span>

        <div className="flex items-center gap-1 self-center sm:self-auto flex-wrap justify-center">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange && onPageChange(currentPage - 1)}
            className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {visiblePages.map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange && onPageChange(pageNum)}
              className={`w-7 h-7 rounded-lg text-[11.5px] sm:text-[12px] font-bold flex items-center justify-center transition-all cursor-pointer ${
                currentPage === pageNum
                  ? 'bg-indigo-600 text-white shadow-2xs font-black'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange && onPageChange(currentPage + 1)}
            className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
