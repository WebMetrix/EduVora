import React from 'react';
import {
  FileSpreadsheet,
  FileText,
  FileType2,
  Download,
  ArrowRight,
  History,
} from 'lucide-react';

const FORMAT_BADGES = {
  Excel: {
    Icon: FileSpreadsheet,
    cls: 'text-emerald-600 bg-emerald-50 border-emerald-200/70',
  },
  CSV: {
    Icon: FileType2,
    cls: 'text-violet-600 bg-violet-50 border-violet-200/70',
  },
  PDF: {
    Icon: FileText,
    cls: 'text-rose-600 bg-rose-50 border-rose-200/70',
  },
};

export default function RecentReportExportsCard({
  exportsList = [],
  onViewHistory,
  onDownloadExport,
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
      <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
            <History className="w-4 h-4 stroke-[2.2]" />
          </div>
          <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
            Recent Report Exports
          </h3>
        </div>

        <button
          type="button"
          onClick={onViewHistory}
          className="inline-flex items-center gap-1 text-[12px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer transition-colors shrink-0"
        >
          <span>View Export History</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Desktop Table */}
      <div className="relative z-10 hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-100 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              <th className="py-3 pl-5 pr-3 whitespace-nowrap">Report Name</th>
              <th className="py-3 px-3 whitespace-nowrap">Filters Applied</th>
              <th className="py-3 px-3 whitespace-nowrap">Date Range</th>
              <th className="py-3 px-3 whitespace-nowrap">Exported On</th>
              <th className="py-3 px-3 whitespace-nowrap">Exported By</th>
              <th className="py-3 px-3 whitespace-nowrap">Format</th>
              <th className="py-3 px-3 text-center whitespace-nowrap">Status</th>
              <th className="py-3 pl-3 pr-5 text-center whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-indigo-100/35 text-[12.5px]">
            {exportsList.length > 0 ? (
              exportsList.map((row) => {
                const fmtCfg = FORMAT_BADGES[row.format] || FORMAT_BADGES.Excel;
                const FmtIcon = fmtCfg.Icon;
                return (
                  <tr
                    key={row.id}
                    className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-extrabold text-indigo-950 group-hover/row:text-indigo-700 whitespace-nowrap">
                      {row.reportName}
                    </td>

                    <td className="py-3.5 px-3 font-medium text-slate-700 whitespace-nowrap">
                      {row.filtersApplied}
                    </td>

                    <td className="py-3.5 px-3 font-medium text-slate-700 whitespace-nowrap">
                      {row.dateRange}
                    </td>

                    <td className="py-3.5 px-3 font-medium text-slate-700 whitespace-nowrap">
                      {row.exportedOn}
                    </td>

                    <td className="py-3.5 px-3 font-semibold text-slate-800 whitespace-nowrap">
                      {row.exportedBy}
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                        <span
                          className={`w-6 h-6 rounded-md border inline-flex items-center justify-center ${fmtCfg.cls}`}
                        >
                          <FmtIcon className="w-3.5 h-3.5" />
                        </span>
                        <span>{row.format}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-center whitespace-nowrap">
                      <span className="inline-flex items-center px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-bold">
                        {row.status}
                      </span>
                    </td>

                    <td className="py-3.5 pl-3 pr-5 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onDownloadExport?.(row)}
                        className="w-8 h-8 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 inline-flex items-center justify-center shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                        title={`Download ${row.reportName}`}
                        aria-label={`Download ${row.reportName}`}
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-400 font-semibold">
                  No recent report exports found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="relative z-10 md:hidden p-3.5 space-y-3">
        {exportsList.length > 0 ? (
          exportsList.map((row) => {
            const fmtCfg = FORMAT_BADGES[row.format] || FORMAT_BADGES.Excel;
            const FmtIcon = fmtCfg.Icon;
            return (
              <div
                key={row.id}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100">
                  <div className="min-w-0">
                    <p className="text-[13px] font-black text-slate-900 truncate">
                      {row.reportName}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 mt-0.5 truncate">
                      {row.filtersApplied}
                    </p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10.5px] font-bold shrink-0">
                    {row.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400">
                      Date Range
                    </span>
                    <span className="font-bold text-slate-800">{row.dateRange}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400">
                      Exported On
                    </span>
                    <span className="font-semibold text-slate-700">{row.exportedOn}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="inline-flex items-center gap-2 text-[11.5px] font-bold text-slate-700">
                    <span
                      className={`w-6 h-6 rounded-md border inline-flex items-center justify-center ${fmtCfg.cls}`}
                    >
                      <FmtIcon className="w-3.5 h-3.5" />
                    </span>
                    <span>
                      {row.format} • {row.exportedBy}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDownloadExport?.(row)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 text-indigo-700 text-[11.5px] font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
            No recent report exports found.
          </div>
        )}
      </div>
    </div>
  );
}
