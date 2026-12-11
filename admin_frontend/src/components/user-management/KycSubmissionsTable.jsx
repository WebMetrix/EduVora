import React, { useState } from 'react';
import { Eye, ChevronLeft, ChevronRight, Download, Check, ShieldCheck } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

const PAGE_SIZE_OPTIONS = [
  { label: '10', value: '10' },
  { label: '25', value: '25' },
  { label: '50', value: '50' },
];

function KycAvatar({ src, name, initials, sizeClass = 'w-7 h-7 text-[10px]' }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover border border-slate-200 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-purple-100 text-purple-700 border border-purple-200 font-extrabold flex items-center justify-center shrink-0`}
    >
      {initials || name?.slice(0, 2).toUpperCase() || 'U'}
    </div>
  );
}

export default function KycSubmissionsTable({
  submissions = [],
  onViewKyc,
  onExport,
  exporting = false,
  loading = false,
  pageSize = 10,
  onPageSizeChange,
  currentPage = 1,
  onPageChange,
  totalSubmissions = 0,
  totalPages = 1,
}) {
  const [selectedUuids, setSelectedUuids] = useState([]);

  const isAllSelected =
    submissions.length > 0 && submissions.every((s) => selectedUuids.includes(s.uuid));

  const handleToggleAll = () => {
    if (isAllSelected) {
      setSelectedUuids([]);
    } else {
      setSelectedUuids(submissions.map((s) => s.uuid));
    }
  };

  const handleToggleRow = (uuid, e) => {
    e.stopPropagation();
    setSelectedUuids((prev) =>
      prev.includes(uuid) ? prev.filter((item) => item !== uuid) : [...prev, uuid]
    );
  };

  const startEntry = totalSubmissions === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endEntry = Math.min(totalSubmissions, currentPage * pageSize);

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
      <div className="relative z-10 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <h3 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span>KYC Submissions</span>
          <span className="text-[13px] sm:text-[14px] text-slate-400 font-bold">
            ({totalSubmissions.toLocaleString('en-IN')})
          </span>
        </h3>

        <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto flex-wrap">
          <span className="text-[11.5px] sm:text-[12px] text-slate-500 font-medium">
            Showing {startEntry} – {endEntry} of {totalSubmissions.toLocaleString('en-IN')}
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

          <button
            type="button"
            onClick={() => onExport && onExport(selectedUuids)}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200/90 bg-white hover:bg-indigo-50/80 text-indigo-700 font-bold text-[12px] shadow-2xs transition-all cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {exporting
                ? 'Exporting...'
                : selectedUuids.length > 0
                ? `Export (${selectedUuids.length})`
                : 'Export'}
            </span>
          </button>
        </div>
      </div>

      {loading && submissions.length === 0 ? (
        <div className="relative z-10 py-14 text-center text-slate-400 text-[13px] font-semibold">
          Loading KYC submissions...
        </div>
      ) : !loading && submissions.length === 0 ? (
        <div className="relative z-10 py-14 text-center flex flex-col items-center gap-2 text-slate-400">
          <ShieldCheck className="w-8 h-8 text-slate-300" />
          <p className="text-[13px] font-bold text-slate-600">No KYC submissions found</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="relative z-10 hidden md:block overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[960px]">
              <thead>
                <tr className="border-b border-slate-100/90 bg-slate-50/50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-3 pl-5 w-10">
                    <label className="flex items-center justify-center cursor-pointer">
                      <input type="checkbox" checked={isAllSelected} onChange={handleToggleAll} className="sr-only" />
                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                          isAllSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isAllSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                    </label>
                  </th>
                  <th className="py-3 px-3">User ID</th>
                  <th className="py-3 px-3">Name</th>
                  <th className="py-3 px-3">Email</th>
                  <th className="py-3 px-3">Mobile Number</th>
                  <th className="py-3 px-3">Identity Proof Type</th>
                  <th className="py-3 px-3">Submission Date</th>
                  <th className="py-3 px-3 text-center">KYC Status</th>
                  <th className="py-3 px-3">Remarks</th>
                  <th className="py-3 px-3.5 pr-5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80 text-[12px]">
                {submissions.map((s) => {
                  const isChecked = selectedUuids.includes(s.uuid);
                  const isApproved = s.kycStatusId === 2;
                  const isPending = s.kycStatusId === 1;

                  return (
                    <tr
                      key={s.kycId || s.uuid}
                      onClick={() => onViewKyc(s)}
                      className={`border-b border-indigo-100/30 hover:bg-white hover:shadow-md relative transition-all duration-200 cursor-pointer ${
                        isChecked ? 'bg-indigo-50/50' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3 pl-5" onClick={(e) => e.stopPropagation()}>
                        <label className="flex items-center justify-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => handleToggleRow(s.uuid, e)}
                            className="sr-only"
                          />
                          <div
                            className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                              isChecked ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 bg-white'
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </label>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-800 whitespace-nowrap">
                        <div>{s.userId}</div>
                        {s.applicationId && (
                          <div className="text-[10px] font-semibold text-slate-400">{s.applicationId}</div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <KycAvatar src={s.avatar} name={s.name} initials={s.initials} />
                          <span className="font-bold text-slate-900">{s.name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap font-medium">{s.email}</td>
                      <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap font-semibold">{s.mobile}</td>
                      <td className="py-2.5 px-3 text-slate-800 whitespace-nowrap font-semibold">{s.proofType}</td>
                      <td className="py-2.5 px-3 whitespace-nowrap text-slate-600 leading-tight">
                        <div className="font-semibold text-slate-800">{s.date}</div>
                        <div className="text-[10.5px] text-slate-400 font-medium">{s.time}</div>
                      </td>
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isApproved
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isPending
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isApproved ? 'bg-emerald-500' : isPending ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                          />
                          {s.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 max-w-[200px] truncate text-slate-600 font-medium" title={s.remarks}>
                        {s.remarks || '-'}
                      </td>
                      <td className="py-2.5 px-3.5 pr-5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewKyc(s);
                          }}
                          className="p-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-600 shadow-2xs transition-all cursor-pointer inline-flex items-center justify-center"
                          title="View KYC details"
                        >
                          <Eye className="w-4 h-4 stroke-[2]" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="relative z-10 md:hidden p-3 space-y-2.5">
            {submissions.map((s) => {
              const isApproved = s.kycStatusId === 2;
              const isPending = s.kycStatusId === 1;
              return (
                <div
                  key={s.kycId || s.uuid}
                  onClick={() => onViewKyc(s)}
                  className="p-3.5 rounded-2xl border bg-white/90 border-slate-200/80 hover:border-indigo-300 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <KycAvatar src={s.avatar} name={s.name} initials={s.initials} sizeClass="w-10 h-10 text-[12px]" />
                      <div className="min-w-0">
                        <h4 className="text-[13.5px] font-black text-slate-900 truncate">{s.name}</h4>
                        <p className="text-[11px] font-bold text-slate-400">{s.userId}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewKyc(s);
                      }}
                      className="p-2 rounded-xl border border-indigo-200 bg-indigo-50/80 text-indigo-600 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="mt-2.5 pt-2 border-t border-slate-100/90 flex items-center justify-between gap-2">
                    <span className="text-[12px] font-bold text-slate-800">{s.proofType}</span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                        isApproved
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : isPending
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Pagination */}
      <div className="relative z-10 px-4 sm:px-5 py-3 sm:py-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-slate-50/40">
        <span className="text-[11.5px] sm:text-[12px] text-slate-500 font-medium">
          Page <strong className="text-slate-800">{currentPage}</strong> of <strong className="text-slate-800">{totalPages}</strong>
        </span>
        <div className="flex items-center gap-1 self-center sm:self-auto flex-wrap justify-center">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange && onPageChange(currentPage - 1)}
            className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center cursor-pointer disabled:opacity-40"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          {visiblePages.map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange && onPageChange(pageNum)}
              className={`w-7 h-7 rounded-lg text-[11.5px] sm:text-[12px] font-bold flex items-center justify-center cursor-pointer ${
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
            className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center cursor-pointer disabled:opacity-40"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
