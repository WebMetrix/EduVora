import React, { useState, useMemo } from 'react';
import {
  FileDown,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  Search,
  RotateCcw,
  Calendar,
  FileSpreadsheet,
  FileType2,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react';
import ModalShell from '../common/ModalShell';
import CustomSelect from '../common/CustomSelect';

const REPORT_TYPE_OPTIONS = [
  { label: 'All Reports', value: 'all' },
  { label: 'Business Overview', value: 'Business Overview' },
  { label: 'User & Growth Reports', value: 'User & Growth Reports' },
  { label: 'Sales & Revenue Reports', value: 'Sales & Revenue Reports' },
  { label: 'Network & Referral Reports', value: 'Network & Referral Reports' },
  { label: 'Commission Reports', value: 'Commission Reports' },
  { label: 'Wallet & Payout Reports', value: 'Wallet & Payout Reports' },
  { label: 'Payment & Refund Reports', value: 'Payment & Refund Reports' },
  { label: 'KYC & Compliance Reports', value: 'KYC & Compliance Reports' },
  { label: 'Rank & Achievement Reports', value: 'Rank & Achievement Reports' },
  { label: 'Product & Engagement Reports', value: 'Product & Engagement Reports' },
  { label: 'Custom Reports', value: 'Custom Reports' },
];

const DATE_RANGE_OPTIONS = [
  { label: 'Last 30 Days (13 Nov – 12 Dec 2026)', value: 'all' },
  { label: 'Last 7 Days (06 Dec – 12 Dec 2026)', value: 'last_7_days' },
  { label: 'Nov 2026 (01 Nov – 30 Nov 2026)', value: 'nov_2026' },
];

const FORMAT_OPTIONS = [
  { label: 'All Formats', value: 'all' },
  { label: 'Excel', value: 'Excel' },
  { label: 'PDF', value: 'PDF' },
  { label: 'CSV', value: 'CSV' },
];

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Completed', value: 'Completed' },
  { label: 'In Progress', value: 'In Progress' },
  { label: 'Failed', value: 'Failed' },
];

const FORMAT_BADGE = {
  Excel: {
    Icon: FileSpreadsheet,
    cls: 'text-emerald-600 bg-emerald-50 border-emerald-200/80',
  },
  CSV: {
    Icon: FileType2,
    cls: 'text-violet-600 bg-violet-50 border-violet-200/80',
  },
  PDF: {
    Icon: FileText,
    cls: 'text-rose-600 bg-rose-50 border-rose-200/80',
  },
};

const STATUS_BADGE = {
  Completed: {
    Icon: CheckCircle2,
    cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  'In Progress': {
    Icon: Clock,
    cls: 'bg-amber-50 text-amber-700 border-amber-200/80',
  },
  Failed: {
    Icon: XCircle,
    cls: 'bg-rose-50 text-rose-700 border-rose-200/80',
  },
};

const splitDateTime = (value = '') => {
  const parts = String(value).split(',');
  if (parts.length >= 2) {
    return {
      date: parts[0].trim(),
      time: parts.slice(1).join(',').trim(),
    };
  }
  return { date: String(value), time: '' };
};

export default function ReportExportHistoryModal({
  isOpen,
  onClose,
  exportsHistory = [],
  summary = {},
  onDownloadExport,
  onToast,
}) {
  const [draftFilters, setDraftFilters] = useState({
    reportType: 'all',
    dateRange: 'all',
    format: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    reportType: 'all',
    dateRange: 'all',
    format: 'all',
    status: 'all',
  });
  const [page, setPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const pageSize = 10;

  const kpiCards = [
    {
      id: 'total',
      label: 'Total Exports',
      value: Number(summary.totalExports ?? 156).toLocaleString('en-IN'),
      Icon: FileText,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'completed',
      label: 'Completed',
      value: Number(summary.completed ?? 148).toLocaleString('en-IN'),
      Icon: CheckCircle2,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'in-progress',
      label: 'In Progress',
      value: Number(summary.inProgress ?? 3).toLocaleString('en-IN'),
      Icon: Clock,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'failed',
      label: 'Failed',
      value: Number(summary.failed ?? 5).toLocaleString('en-IN'),
      Icon: XCircle,
      iconCls: 'bg-rose-50 text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
  ];

  const filteredExports = useMemo(() => {
    return exportsHistory.filter((row) => {
      if (appliedFilters.reportType !== 'all' && row.reportType !== appliedFilters.reportType) {
        return false;
      }
      if (appliedFilters.dateRange !== 'all' && row.dateRange !== appliedFilters.dateRange) {
        return false;
      }
      if (appliedFilters.format !== 'all' && row.format !== appliedFilters.format) {
        return false;
      }
      if (appliedFilters.status !== 'all' && row.status !== appliedFilters.status) {
        return false;
      }
      return true;
    });
  }, [exportsHistory, appliedFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredExports.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredExports.slice(start, start + pageSize);
  }, [filteredExports, safePage]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleReset = () => {
    const reset = {
      reportType: 'all',
      dateRange: 'all',
      format: 'all',
      status: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setPage(1);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      onToast?.('success', 'Export history refreshed.');
    }, 450);
  };

  const handleRowDownload = (row) => {
    if (row.status === 'Completed') {
      onDownloadExport?.({
        reportName: row.reportName,
        filtersApplied: row.filtersApplied,
        dateRange:
          row.dateRange === 'last_7_days'
            ? '06 Dec – 12 Dec 2026'
            : row.dateRange === 'nov_2026'
            ? '01 Nov – 30 Nov 2026'
            : '13 Nov – 12 Dec 2026',
        exportedOn: row.requestedOn,
        exportedBy: row.requestedBy,
        format: row.format,
        status: row.status,
      });
    } else if (row.status === 'In Progress') {
      onToast?.('info', `${row.reportName} is still generating. Please wait.`);
    } else {
      onToast?.('error', `${row.reportName} failed to generate.`);
    }
  };

  const startRow = filteredExports.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, filteredExports.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Report Export History"
      subtitle="View and manage recent report exports, including status, format and download links."
      icon={FileDown}
      size="wide"
      headerActions={
        <button
          type="button"
          onClick={handleRefresh}
          className="h-[30px] inline-flex items-center gap-1.5 px-2.5 rounded-lg border border-indigo-200/80 bg-white hover:bg-indigo-50 text-indigo-700 text-[11.5px] font-bold cursor-pointer transition-colors shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      }
      headerExtra={
        <div className="relative z-20 px-3.5 sm:px-5 py-2.5 border-b border-slate-100 bg-white/95 shrink-0">
          <div className="grid grid-cols-2 lg:flex lg:items-end gap-2">
            <div className="lg:w-[172px] lg:shrink-0">
              <label className="block text-[10.5px] font-bold text-slate-500 mb-1">
                Report Type
              </label>
              <CustomSelect
                options={REPORT_TYPE_OPTIONS}
                value={draftFilters.reportType}
                onChange={(val) => setDraftFilters((p) => ({ ...p, reportType: val }))}
                textClassName="text-[11px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="col-span-2 order-first lg:order-none lg:flex-1 lg:min-w-[235px]">
              <label className="block text-[10.5px] font-bold text-slate-500 mb-1">
                Date Range
              </label>
              <CustomSelect
                options={DATE_RANGE_OPTIONS}
                value={draftFilters.dateRange}
                onChange={(val) => setDraftFilters((p) => ({ ...p, dateRange: val }))}
                leftIcon={<Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                textClassName="text-[11px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="lg:w-[125px] lg:shrink-0">
              <label className="block text-[10.5px] font-bold text-slate-500 mb-1">
                Export Format
              </label>
              <CustomSelect
                options={FORMAT_OPTIONS}
                value={draftFilters.format}
                onChange={(val) => setDraftFilters((p) => ({ ...p, format: val }))}
                textClassName="text-[11px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="col-span-2 lg:w-[120px] lg:shrink-0">
              <label className="block text-[10.5px] font-bold text-slate-500 mb-1">
                Status
              </label>
              <CustomSelect
                options={STATUS_OPTIONS}
                value={draftFilters.status}
                onChange={(val) => setDraftFilters((p) => ({ ...p, status: val }))}
                textClassName="text-[11px] font-semibold text-slate-800"
                buttonClassName="w-full h-[34px] flex items-center justify-between gap-1.5 px-2.5 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
              />
            </div>

            <div className="col-span-2 lg:shrink-0 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-1.5">
              <button
                type="button"
                onClick={handleApply}
                className="h-[34px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11.5px] font-bold shadow-xs cursor-pointer transition-colors whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Apply</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="h-[34px] inline-flex items-center justify-center gap-1 px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11.5px] font-bold cursor-pointer transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      }
    >
      <div className="space-y-3.5">
        {/* 4 Summary KPI Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {kpiCards.map((c) => {
            const Icon = c.Icon;
            return (
              <div
                key={c.id}
                className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3 sm:p-3.5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3"
              >
                <div
                  className={`absolute top-0 right-0 w-36 h-36 ${c.flareColor} rounded-full blur-[50px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
                />

                <div
                  className={`relative z-10 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 ${c.iconCls}`}
                >
                  <Icon className="w-5 h-5 transition-transform duration-300 group-hover:rotate-3" />
                </div>

                <div className="relative z-10 min-w-0">
                  <p className="text-[11.5px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                    {c.label}
                  </p>
                  <h3 className="text-[18px] sm:text-[20px] font-black text-slate-900 group-hover:text-indigo-950 transition-colors tabular-nums leading-tight mt-0.5">
                    {c.value}
                  </h3>
                </div>
              </div>
            );
          })}
        </div>

        {/* Table Container */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.1)] hover:border-indigo-300 transition-all duration-300 overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto lg:overflow-x-visible">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-indigo-50/70 border-b border-indigo-100/70 text-[10.5px] font-bold text-indigo-950 uppercase tracking-tight">
                  <th className="py-2.5 pl-3.5 pr-1.5 whitespace-nowrap">#</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">Report Name</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">Report Type</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">Filters (Summary)</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">Format</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">Requested By</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">Requested On</th>
                  <th className="py-2.5 pl-2 pr-3.5 text-center whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-100/30 text-[11.5px]">
                {paginatedRows.length > 0 ? (
                  paginatedRows.map((row, idx) => {
                    const fmtCfg = FORMAT_BADGE[row.format] || FORMAT_BADGE.Excel;
                    const FmtIcon = fmtCfg.Icon;
                    const statusCfg = STATUS_BADGE[row.status] || STATUS_BADGE.Completed;
                    const StatusIcon = statusCfg.Icon;
                    const dt = splitDateTime(row.requestedOn);
                    return (
                      <tr
                        key={row.id}
                        onClick={() => handleRowDownload(row)}
                        className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer"
                        title={
                          row.status === 'Completed'
                            ? `Click to download ${row.reportName} (${row.format})`
                            : row.status
                        }
                      >
                        <td className="py-2 pl-3.5 pr-1.5 font-bold text-slate-500 tabular-nums">
                          {(safePage - 1) * pageSize + idx + 1}
                        </td>
                        <td className="py-2 px-2 font-extrabold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                          {row.reportName}
                        </td>
                        <td className="py-2 px-2 font-medium text-slate-600 whitespace-nowrap">
                          {row.reportType}
                        </td>
                        <td className="py-2 px-2 font-medium text-slate-600 whitespace-nowrap">
                          {row.filtersApplied}
                        </td>
                        <td className="py-2 px-2 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                            <span
                              className={`w-5.5 h-5.5 rounded-md border inline-flex items-center justify-center ${fmtCfg.cls}`}
                            >
                              <FmtIcon className="w-3 h-3" />
                            </span>
                            <span>{row.format}</span>
                          </span>
                        </td>
                        <td className="py-2 px-2 font-semibold text-slate-700 whitespace-nowrap">
                          {row.requestedBy}
                        </td>
                        <td className="py-2 px-2 font-medium text-slate-600 whitespace-nowrap leading-tight">
                          <div className="text-[11px] font-semibold text-slate-700">{dt.date}</div>
                          {dt.time && (
                            <div className="text-[10px] text-slate-400 mt-0.5">{dt.time}</div>
                          )}
                        </td>
                        <td className="py-2 pl-2 pr-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${statusCfg.cls}`}
                          >
                            <StatusIcon className="w-3 h-3 shrink-0" />
                            <span>{row.status}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400 font-semibold">
                      No export history matches your selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden p-3 space-y-2.5">
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row) => {
                const fmtCfg = FORMAT_BADGE[row.format] || FORMAT_BADGE.Excel;
                const FmtIcon = fmtCfg.Icon;
                const statusCfg = STATUS_BADGE[row.status] || STATUS_BADGE.Completed;
                const StatusIcon = statusCfg.Icon;
                return (
                  <div
                    key={row.id}
                    onClick={() => handleRowDownload(row)}
                    className="p-3 rounded-xl border border-slate-200/80 bg-white shadow-2xs space-y-2 cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-black text-slate-900 truncate">
                          {row.reportName}
                        </p>
                        <p className="text-[11px] font-semibold text-indigo-600 truncate">
                          {row.reportType}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${statusCfg.cls}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        <span>{row.status}</span>
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600">
                      Filters: <span className="font-semibold">{row.filtersApplied}</span>
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-[10.5px]">
                      <span className="inline-flex items-center gap-1.5 font-bold text-slate-700">
                        <span
                          className={`w-5 h-5 rounded-md border inline-flex items-center justify-center ${fmtCfg.cls}`}
                        >
                          <FmtIcon className="w-3 h-3" />
                        </span>
                        {row.format} • {row.requestedBy}
                      </span>

                      <span className="inline-flex items-center gap-1 text-slate-400 font-medium">
                        {row.status === 'Completed' && (
                          <Download className="w-3 h-3 text-indigo-600" />
                        )}
                        {row.requestedOn}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
                No export history matches your selected filters.
              </div>
            )}
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 py-3 border-t border-slate-100 bg-slate-50/40">
            <p className="text-[11.5px] font-semibold text-slate-500">
              Showing {startRow} – {endRow} of {filteredExports.length} exports
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:border-indigo-300 text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                aria-label="Previous Page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {pageNumbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  className={`w-7 h-7 rounded-lg text-[11.5px] font-bold inline-flex items-center justify-center border cursor-pointer ${
                    num === safePage
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                  }`}
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:border-indigo-300 text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                aria-label="Next Page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
