import React, { useState, useMemo } from 'react';
import {
  FileText,
  CheckCircle2,
  Hourglass,
  XCircle,
  Calendar,
  Search,
  RotateCcw,
  ArrowUpDown,
  Info,
  Download,
  ChevronLeft,
  ChevronRight,
  Users,
  GitFork,
  ShieldCheck,
  Wallet,
  Trophy,
  Layers,
  CreditCard,
  Coins,
  TrendingUp,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

const DATE_RANGE_OPTIONS = [
  { label: 'Last 30 Days (13 Nov – 12 Dec 2026)', value: 'last_30_days' },
  { label: 'Last 7 Days (06 Dec – 12 Dec 2026)', value: 'last_7_days' },
  { label: 'Nov 2026 (01 Nov – 30 Nov 2026)', value: 'nov_2026' },
];

const REPORT_TYPE_OPTIONS = [
  { label: 'All Reports', value: 'all' },
  { label: 'User & Growth', value: 'User & Growth' },
  { label: 'Network & Referral', value: 'Network & Referral' },
  { label: 'KYC & Compliance', value: 'KYC & Compliance' },
  { label: 'Wallets & Payouts', value: 'Wallets & Payouts' },
  { label: 'Rank & Achievement', value: 'Rank & Achievement' },
  { label: 'Product & Engagement', value: 'Product & Engagement' },
  { label: 'Payments & Refund', value: 'Payments & Refund' },
  { label: 'Commission', value: 'Commission' },
  { label: 'Orders & Invoices', value: 'Orders & Invoices' },
  { label: 'Sales & Revenue', value: 'Sales & Revenue' },
];

const FORMAT_OPTIONS = [
  { label: 'All Formats', value: 'all' },
  { label: 'XLSX', value: 'XLSX' },
  { label: 'CSV', value: 'CSV' },
  { label: 'PDF', value: 'PDF' },
];

const STATUS_OPTIONS = [
  { label: 'All Statuses', value: 'all' },
  { label: 'Completed', value: 'Completed' },
  { label: 'Processing', value: 'Processing' },
  { label: 'Failed', value: 'Failed' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10 / page', value: 10 },
  { label: '5 / page', value: 5 },
  { label: '25 / page', value: 25 },
];

const REPORT_ICON_MAP = {
  'User & Growth': { Icon: Users, cls: 'text-indigo-600' },
  'Network & Referral': { Icon: GitFork, cls: 'text-violet-600' },
  'KYC & Compliance': { Icon: ShieldCheck, cls: 'text-indigo-600' },
  'Wallets & Payouts': { Icon: Wallet, cls: 'text-indigo-600' },
  'Rank & Achievement': { Icon: Trophy, cls: 'text-indigo-600' },
  'Product & Engagement': { Icon: Layers, cls: 'text-indigo-600' },
  'Payments & Refund': { Icon: CreditCard, cls: 'text-indigo-600' },
  Commission: { Icon: Coins, cls: 'text-indigo-600' },
  'Orders & Invoices': { Icon: FileText, cls: 'text-indigo-600' },
  'Sales & Revenue': { Icon: TrendingUp, cls: 'text-indigo-600' },
};

const FORMAT_PILL = {
  XLSX: 'bg-emerald-600 text-white',
  CSV: 'bg-sky-600 text-white',
  PDF: 'bg-rose-500 text-white',
};

const STATUS_BADGE = {
  Completed: { Icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/80' },
  Processing: { Icon: Hourglass, cls: 'bg-amber-50 text-amber-700 border-amber-200/80' },
  Failed: { Icon: XCircle, cls: 'bg-rose-50 text-rose-700 border-rose-200/80' },
};

const formatInt = (num) => Number(num || 0).toLocaleString('en-IN');

export default function ReportsExportHistoryView({ data = {}, onDownloadExport, onToast }) {
  const [draftFilters, setDraftFilters] = useState({
    dateRange: 'last_30_days',
    reportType: 'all',
    format: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    dateRange: 'last_30_days',
    reportType: 'all',
    format: 'all',
    status: 'all',
  });
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const summary = data.summary || {};
  const records = data.records || [];

  const filteredRecords = useMemo(() => {
    const list = records.filter((r) => {
      if (appliedFilters.reportType !== 'all' && r.reportType !== appliedFilters.reportType) {
        return false;
      }
      if (appliedFilters.format !== 'all' && r.format !== appliedFilters.format) {
        return false;
      }
      if (appliedFilters.status !== 'all' && r.status !== appliedFilters.status) {
        return false;
      }
      return true;
    });
    return [...list].sort((a, b) => (sortAsc ? a.sortTs - b.sortTs : b.sortTs - a.sortTs));
  }, [records, appliedFilters, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, safePage, pageSize]);

  const handleApply = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
    onToast?.('success', 'Applied Export History filters.');
  };

  const handleReset = () => {
    const reset = {
      dateRange: 'last_30_days',
      reportType: 'all',
      format: 'all',
      status: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setPage(1);
  };

  const triggerDownload = (row) => {
    if (row.status !== 'Completed') return;
    const fmt = row.format === 'XLSX' ? 'Excel' : row.format;
    onDownloadExport?.({
      reportName: row.reportName,
      filtersApplied: row.reportType,
      dateRange: row.dateRange,
      exportedOn: row.exportedOn,
      exportedBy: row.requestedBy,
      format: fmt,
      status: row.status,
    });
  };

  const kpiCards = [
    {
      id: 'total-exports',
      label: 'Total Exports',
      value: formatInt(summary.totalExports ?? 352),
      sub: `▲ +${summary.totalExportsGrowthPct ?? 12.8}%`,
      subCls: 'text-emerald-600',
      Icon: FileText,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
    {
      id: 'completed',
      label: 'Completed',
      value: formatInt(summary.completed ?? 334),
      sub: `(${summary.completedPct ?? 94.9}%)`,
      subCls: 'text-slate-600',
      Icon: CheckCircle2,
      iconCls: 'bg-emerald-50 text-emerald-600',
      flareColor: 'bg-emerald-400/12',
    },
    {
      id: 'processing',
      label: 'Processing',
      value: formatInt(summary.processing ?? 6),
      sub: `(${summary.processingPct ?? 1.7}%)`,
      subCls: 'text-slate-600',
      Icon: Hourglass,
      iconCls: 'bg-amber-50 text-amber-500',
      flareColor: 'bg-amber-400/12',
    },
    {
      id: 'failed',
      label: 'Failed',
      value: formatInt(summary.failed ?? 12),
      sub: `(${summary.failedPct ?? 3.4}%)`,
      subCls: 'text-slate-600',
      Icon: XCircle,
      iconCls: 'bg-rose-50 text-rose-500',
      flareColor: 'bg-rose-400/12',
    },
    {
      id: 'last-export',
      label: 'Last Export',
      value: summary.lastExport || '12 Dec 2026, 10:24 AM',
      valueSmall: true,
      sub: null,
      Icon: Calendar,
      iconCls: 'bg-indigo-50 text-indigo-600',
      flareColor: 'bg-indigo-400/12',
    },
  ];

  const startRow = filteredRecords.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, filteredRecords.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Header Row */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <FileText className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Reports Export History
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            View and manage all exported reports, including export status and download history.
          </p>
        </div>
      </div>

      {/* Row 1: 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-3.5 items-stretch">
        {kpiCards.map((card) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.id}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/60 p-3.5 sm:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 group flex items-center gap-3 h-full"
            >
              <div
                className={`absolute top-0 right-0 w-40 h-40 ${card.flareColor} rounded-full blur-[60px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
              />

              <div
                className={`relative z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:shadow-md transition-all duration-300 ${card.iconCls}`}
              >
                <Icon className="w-5 h-5 transition-transform duration-300 group-hover:rotate-3" />
              </div>

              <div className="relative z-10 min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-slate-500 truncate group-hover:text-slate-700 transition-colors">
                  {card.label}
                </p>
                <h3
                  className={`font-black text-slate-900 tracking-tight leading-tight mt-0.5 group-hover:text-indigo-950 transition-colors tabular-nums ${
                    card.valueSmall ? 'text-[13.5px] sm:text-[14.5px]' : 'text-[19px] sm:text-[21px]'
                  }`}
                >
                  {card.value}
                </h3>
                {card.sub && (
                  <p className={`text-[10.5px] font-bold mt-0.5 tabular-nums ${card.subCls}`}>
                    {card.sub}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Bar Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-3.5 sm:p-4 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.1)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-end gap-2.5">
          <div className="sm:col-span-2 lg:flex-1 lg:min-w-[240px]">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Date Range</label>
            <CustomSelect
              options={DATE_RANGE_OPTIONS}
              value={draftFilters.dateRange}
              onChange={(val) => setDraftFilters((p) => ({ ...p, dateRange: val }))}
              leftIcon={<Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:w-[175px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Report Type</label>
            <CustomSelect
              options={REPORT_TYPE_OPTIONS}
              value={draftFilters.reportType}
              onChange={(val) => setDraftFilters((p) => ({ ...p, reportType: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:w-[140px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Format</label>
            <CustomSelect
              options={FORMAT_OPTIONS}
              value={draftFilters.format}
              onChange={(val) => setDraftFilters((p) => ({ ...p, format: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="lg:w-[140px] lg:shrink-0">
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Status</label>
            <CustomSelect
              options={STATUS_OPTIONS}
              value={draftFilters.status}
              onChange={(val) => setDraftFilters((p) => ({ ...p, status: val }))}
              textClassName="text-[11.5px] font-semibold text-slate-800"
              buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200/90 bg-white cursor-pointer"
            />
          </div>

          <div className="sm:col-span-2 lg:shrink-0 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2">
            <button
              type="button"
              onClick={handleApply}
              className="h-[36px] inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs cursor-pointer transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Apply</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="h-[36px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Export History Table Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 group">
        <div className="absolute top-0 right-0 w-56 h-56 bg-indigo-400/8 rounded-full blur-[70px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />

        {/* Header Bar */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="text-[15.5px] sm:text-[17px] font-black text-indigo-950 tracking-tight">
              Export History ({formatInt(summary.totalExports ?? 352)})
            </h3>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200/80 bg-indigo-50/50 text-[11.5px] font-bold text-indigo-900 self-start sm:self-auto">
            <Info className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>Auto Delete: After 90 Days</span>
          </span>
        </div>

        {/* Desktop Table */}
        <div className="relative z-10 hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-100 text-[10.5px] font-bold text-slate-600 uppercase tracking-tight">
                <th className="py-3 pl-4 pr-1.5 whitespace-nowrap">#</th>
                <th className="py-3 px-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setSortAsc((p) => !p)}
                    className="inline-flex items-center gap-1 hover:text-indigo-700 cursor-pointer uppercase font-bold"
                  >
                    <span>Exported On</span>
                    <ArrowUpDown className="w-3 h-3 text-indigo-600" />
                  </button>
                </th>
                <th className="py-3 px-2 whitespace-nowrap">Report Type</th>
                <th className="py-3 px-2 whitespace-nowrap">Report Name</th>
                <th className="py-3 px-2 whitespace-nowrap">Date Range</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Format</th>
                <th className="py-3 px-2 whitespace-nowrap">Requested By</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">Status</th>
                <th className="py-3 px-2 whitespace-nowrap">File Size</th>
                <th className="py-3 pl-2 pr-4 text-center whitespace-nowrap">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-indigo-100/35 text-[11.5px]">
              {paginatedRows.length > 0 ? (
                paginatedRows.map((row, idx) => {
                  const typeCfg = REPORT_ICON_MAP[row.reportType] || {
                    Icon: FileText,
                    cls: 'text-indigo-600',
                  };
                  const TypeIcon = typeCfg.Icon;
                  const statusCfg = STATUS_BADGE[row.status] || STATUS_BADGE.Completed;
                  const StatusIcon = statusCfg.Icon;
                  return (
                    <tr
                      key={row.id}
                      className="group/row hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300"
                    >
                      <td className="py-2.5 pl-4 pr-1.5 font-bold text-slate-500 tabular-nums">
                        {(safePage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="py-2.5 px-2 font-medium text-slate-700 whitespace-nowrap">
                        {row.exportedOn}
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                          <TypeIcon className={`w-3.5 h-3.5 shrink-0 ${typeCfg.cls}`} />
                          <span>{row.reportType}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-2 font-bold text-slate-900 group-hover/row:text-indigo-700 whitespace-nowrap transition-colors">
                        {row.reportName}
                      </td>
                      <td className="py-2.5 px-2 font-medium text-slate-600 whitespace-nowrap">
                        {row.dateRange}
                      </td>
                      <td className="py-2.5 px-2 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide ${
                            FORMAT_PILL[row.format] || FORMAT_PILL.XLSX
                          }`}
                        >
                          {row.format}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap">
                        {row.requestedBy}
                      </td>
                      <td className="py-2.5 px-2 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${statusCfg.cls}`}
                        >
                          <StatusIcon className="w-3 h-3 shrink-0" />
                          <span>{row.status}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-2 font-semibold text-slate-700 whitespace-nowrap tabular-nums">
                        {row.fileSize}
                      </td>
                      <td className="py-2.5 pl-2 pr-4 text-center whitespace-nowrap">
                        {row.status === 'Completed' ? (
                          <button
                            type="button"
                            onClick={() => triggerDownload(row)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-indigo-200/90 bg-white hover:bg-indigo-50 text-indigo-800 text-[11px] font-bold shadow-2xs transition-all group-hover/row:scale-105 cursor-pointer"
                          >
                            <Download className="w-3 h-3 text-indigo-600" />
                            <span>Download</span>
                          </button>
                        ) : (
                          <span className="text-slate-400 font-semibold">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold">
                    No export records match your selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="relative z-10 md:hidden p-3.5 space-y-2.5">
          {paginatedRows.length > 0 ? (
            paginatedRows.map((row) => {
              const statusCfg = STATUS_BADGE[row.status] || STATUS_BADGE.Completed;
              const StatusIcon = statusCfg.Icon;
              return (
                <div
                  key={row.id}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[13px] font-black text-slate-900 truncate">
                        {row.reportName}
                      </p>
                      <p className="text-[11px] font-bold text-indigo-600">
                        {row.reportType} • {row.format}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${statusCfg.cls}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      <span>{row.status}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    <span>{row.exportedOn}</span>
                    <span>{row.fileSize}</span>
                  </div>

                  {row.status === 'Completed' && (
                    <button
                      type="button"
                      onClick={() => triggerDownload(row)}
                      className="w-full h-[32px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 text-indigo-700 text-[11.5px] font-bold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download ({row.format})</span>
                    </button>
                  )}
                </div>
              );
            })
          ) : (
            <div className="py-8 text-center text-[12px] font-semibold text-slate-400">
              No export records match your selected filters.
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-t border-slate-100 bg-slate-50/40">
          <p className="text-[11.5px] font-semibold text-slate-500">
            Showing {startRow} – {endRow} of {filteredRecords.length} records
          </p>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            <div className="flex items-center gap-1">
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

            <CustomSelect
              options={PAGE_SIZE_OPTIONS}
              value={pageSize}
              onChange={(val) => {
                setPageSize(Number(val));
                setPage(1);
              }}
              placement="up"
              buttonClassName="h-[30px] flex items-center justify-between gap-1.5 px-2.5 rounded-lg border border-slate-200 bg-white text-[11px] font-bold text-slate-700 cursor-pointer min-w-[88px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
