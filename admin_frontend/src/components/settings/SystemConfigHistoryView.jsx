import React, { useState, useMemo } from 'react';
import {
  History,
  Settings,
  PlusCircle,
  Pencil,
  Trash2,
  Search,
  RotateCcw,
  Download,
  Eye,
  X,
  ArrowUpDown,
  FileText,
  User,
  Calendar,
  Monitor,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import CustomSelect from '../common/CustomSelect';
import DateRangePicker from '../common/DateRangePicker';
import { downloadCsvFile } from '../../utils/csvExport';
import { parseFlexibleDate } from '../../utils/dateFilterUtils';

const CHANGE_TYPE_OPTIONS = [
  { label: 'All Types', value: 'All Types' },
  { label: 'Add', value: 'Add' },
  { label: 'Update', value: 'Update' },
  { label: 'Deactivate', value: 'Deactivate' },
];

const PAGE_SIZE_OPTIONS = [
  { label: '10', value: 10 },
  { label: '25', value: 25 },
  { label: '50', value: 50 },
];

function StatCard({ icon: Icon, label, value, iconBg, iconColor, flareColor }) {
  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.14)] hover:border-indigo-300 hover:-translate-y-0.5 transition-all duration-300 group p-4 flex items-center gap-3.5">
      <div
        className={`absolute top-0 right-0 w-28 h-28 ${flareColor} rounded-full blur-[45px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700`}
      />
      <div
        className={`relative z-10 w-11 h-11 rounded-full ${iconBg} ${iconColor} flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="relative z-10 min-w-0">
        <p className="text-[11.5px] font-bold text-slate-500">{label}</p>
        <p className="text-[22px] sm:text-[24px] font-black text-indigo-950 leading-tight tabular-nums">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function SystemConfigHistoryView({ history = [], onToast }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('All Modules');
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [dateRange, setDateRange] = useState({ preset: 'all', startDate: null, endDate: null });
  const [sortField, setSortField] = useState('');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedId, setSelectedId] = useState(history[0]?.id || null);
  const [detailOpen, setDetailOpen] = useState(true);

  const normalizedHistory = useMemo(
    () =>
      (history || []).map((item, idx) => ({
        id: item.id || `CFG-${idx + 1}`,
        changedOn: item.changedOn || '12 Dec 2026, 10:24 AM',
        module: item.module || item.section || 'System Configuration',
        configuration: item.configuration || item.section || 'Configuration Update',
        summary: item.summary || 'Updated configuration settings',
        changeType: item.changeType || 'Update',
        changedBy: item.changedBy || 'Admin User',
        previousValue: item.previousValue || 'Previous Value',
        newValue: item.newValue || 'Updated Value',
        details: item.details || item.summary || 'Configuration update applied by administrator.',
        ipAddress: item.ipAddress || '103.82.12.45',
      })),
    [history]
  );

  const moduleOptions = useMemo(() => {
    const unique = Array.from(new Set(normalizedHistory.map((r) => r.module)));
    return [{ label: 'All Modules', value: 'All Modules' }, ...unique.map((m) => ({ label: m, value: m }))];
  }, [normalizedHistory]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const startMs = dateRange?.startDate ? new Date(dateRange.startDate).setHours(0, 0, 0, 0) : null;
    const endMs = dateRange?.endDate ? new Date(dateRange.endDate).setHours(23, 59, 59, 999) : null;

    const filtered = normalizedHistory.filter((item) => {
      const matchesModule = moduleFilter === 'All Modules' || item.module === moduleFilter;
      const matchesType = typeFilter === 'All Types' || item.changeType === typeFilter;
      const matchesQuery =
        !q ||
        item.module.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.changedBy.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);

      let matchesDate = true;
      if (startMs || endMs) {
        const datePart = String(item.changedOn).split(',')[0].trim();
        const parsed = parseFlexibleDate(datePart);
        if (parsed) {
          const ts = parsed.getTime();
          if (startMs && ts < startMs) matchesDate = false;
          if (endMs && ts > endMs) matchesDate = false;
        }
      }
      return matchesModule && matchesType && matchesQuery && matchesDate;
    });

    if (!sortField) return filtered;
    return [...filtered].sort((a, b) => {
      const av = String(a[sortField] || '').toLowerCase();
      const bv = String(b[sortField] || '').toLowerCase();
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [normalizedHistory, searchQuery, moduleFilter, typeFilter, dateRange, sortField, sortDir]);

  const stats = useMemo(() => {
    const additions = filteredRecords.filter((r) => r.changeType === 'Add').length;
    const updates = filteredRecords.filter((r) => r.changeType === 'Update').length;
    const deactivations = filteredRecords.filter((r) => r.changeType === 'Deactivate').length;
    return {
      total: filteredRecords.length,
      additions,
      updates,
      deactivations,
    };
  }, [filteredRecords]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredRecords.slice((safePage - 1) * pageSize, safePage * pageSize);

  const selectedRecord =
    filteredRecords.find((r) => r.id === selectedId) ||
    normalizedHistory.find((r) => r.id === selectedId) ||
    filteredRecords[0] ||
    null;

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    setModuleFilter('All Modules');
    setTypeFilter('All Types');
    setDateRange({ preset: 'all', startDate: null, endDate: null });
    setSortField('');
    setPage(1);
    onToast?.('info', 'Reset configuration history filters.');
  };

  const handleExport = () => {
    downloadCsvFile(
      'eduvora-system-configuration-history.csv',
      ['Change ID', 'Date & Time', 'Module', 'Configuration / Change', 'Change Type', 'Changed By', 'IP Address'],
      filteredRecords.map((r) => [
        r.id,
        r.changedOn,
        r.module,
        r.summary,
        r.changeType,
        r.changedBy,
        r.ipAddress,
      ])
    );
    onToast?.('success', `Exported ${filteredRecords.length} audit trail records.`);
  };

  const changeTypeBadge = (type) => {
    if (type === 'Add') return 'bg-sky-50 text-sky-700 border-sky-200';
    if (type === 'Deactivate') return 'bg-rose-50 text-rose-700 border-rose-200';
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  };

  const startRow = filteredRecords.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRow = Math.min(safePage * pageSize, filteredRecords.length);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-2">
      {/* Page Header */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
          <History className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            System Configuration History
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            View the audit trail of all system, master data, maintenance and feature configuration
            changes.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] p-3.5 sm:p-4 flex flex-wrap items-end gap-2.5">
        <div className="flex-1 min-w-[210px]">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by module, change or user..."
              className="w-full h-[36px] pl-8 pr-3 rounded-xl border border-slate-200 bg-white text-[12px] font-medium text-slate-700 focus:outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="w-full sm:w-auto min-w-[160px]">
          <label className="block text-[10.5px] font-bold text-slate-600 mb-1">Module</label>
          <CustomSelect
            options={moduleOptions}
            value={moduleFilter}
            onChange={(v) => {
              setModuleFilter(v);
              setPage(1);
            }}
            buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold text-slate-700 cursor-pointer"
          />
        </div>

        <div className="w-full sm:w-auto min-w-[135px]">
          <label className="block text-[10.5px] font-bold text-slate-600 mb-1">Change Type</label>
          <CustomSelect
            options={CHANGE_TYPE_OPTIONS}
            value={typeFilter}
            onChange={(v) => {
              setTypeFilter(v);
              setPage(1);
            }}
            buttonClassName="w-full h-[36px] flex items-center justify-between gap-2 px-3 rounded-xl border border-slate-200 bg-white text-[12px] font-semibold text-slate-700 cursor-pointer"
          />
        </div>

        <div className="w-full sm:w-auto min-w-[205px]">
          <label className="block text-[10.5px] font-bold text-slate-600 mb-1">Date Range</label>
          <DateRangePicker
            value={dateRange}
            onChange={(val) => {
              setDateRange(val || { preset: 'all', startDate: null, endDate: null });
              setPage(1);
            }}
            variant="field"
            placeholder="All Dates"
          />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={handleReset}
            className="h-[36px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-indigo-600" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="h-[36px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Stat Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          icon={Settings}
          label="Total Changes"
          value={stats.total}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
          flareColor="bg-indigo-400/15"
        />
        <StatCard
          icon={PlusCircle}
          label="Additions"
          value={stats.additions}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          flareColor="bg-emerald-400/15"
        />
        <StatCard
          icon={Pencil}
          label="Updates"
          value={stats.updates}
          iconBg="bg-sky-50"
          iconColor="text-sky-600"
          flareColor="bg-sky-400/15"
        />
        <StatCard
          icon={Trash2}
          label="Deactivations"
          value={stats.deactivations}
          iconBg="bg-rose-50"
          iconColor="text-rose-500"
          flareColor="bg-rose-400/15"
        />
      </div>

      {/* Split Content: Table Left + Change Details Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Table Card */}
        <div
          className={`${
            detailOpen && selectedRecord ? 'lg:col-span-8' : 'lg:col-span-12'
          } relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 p-4 sm:p-5 flex flex-col`}
        >
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200/80 flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-indigo-50/75 text-[10.5px] font-black text-indigo-950 uppercase border-b border-indigo-100/80">
                  <th className="py-2.5 px-3 w-9">#</th>
                  <th
                    onClick={() => handleSort('changedOn')}
                    className="py-2.5 px-3 cursor-pointer select-none whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-1">
                      Date &amp; Time <ArrowUpDown className="w-3 h-3 text-indigo-500" />
                    </span>
                  </th>
                  <th
                    onClick={() => handleSort('module')}
                    className="py-2.5 px-3 cursor-pointer select-none whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-1">
                      Module <ArrowUpDown className="w-3 h-3 text-indigo-500" />
                    </span>
                  </th>
                  <th className="py-2.5 px-3">Configuration / Change</th>
                  <th
                    onClick={() => handleSort('changeType')}
                    className="py-2.5 px-3 cursor-pointer select-none whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-1">
                      Change Type <ArrowUpDown className="w-3 h-3 text-indigo-500" />
                    </span>
                  </th>
                  <th
                    onClick={() => handleSort('changedBy')}
                    className="py-2.5 px-3 cursor-pointer select-none whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-1">
                      Changed By <ArrowUpDown className="w-3 h-3 text-indigo-500" />
                    </span>
                  </th>
                  <th className="py-2.5 px-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12px]">
                {paginatedRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 font-semibold">
                      No configuration history matches your filters.
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((row, idx) => {
                    const isSelected = selectedRecord?.id === row.id && detailOpen;
                    return (
                      <tr
                        key={row.id}
                        onClick={() => {
                          setSelectedId(row.id);
                          setDetailOpen(true);
                        }}
                        className={`transition-colors cursor-pointer ${
                          isSelected ? 'bg-indigo-50/75' : 'hover:bg-indigo-50/35'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-semibold text-slate-500">
                          {(safePage - 1) * pageSize + idx + 1}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-700 whitespace-nowrap">
                          {row.changedOn}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                            {row.module}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-800">{row.summary}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${changeTypeBadge(
                              row.changeType
                            )}`}
                          >
                            {row.changeType}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap">
                          {row.changedBy}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(row.id);
                              setDetailOpen(true);
                            }}
                            className="p-1 rounded-lg text-indigo-600 hover:bg-indigo-100/70 cursor-pointer"
                            title="Inspect Change"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked History Cards */}
          <div className="md:hidden space-y-2.5">
            {paginatedRows.map((row) => (
              <div
                key={row.id}
                onClick={() => {
                  setSelectedId(row.id);
                  setDetailOpen(true);
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                  selectedRecord?.id === row.id && detailOpen
                    ? 'bg-indigo-50/75 border-indigo-400'
                    : 'bg-white border-slate-200/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {row.module}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${changeTypeBadge(
                      row.changeType
                    )}`}
                  >
                    {row.changeType}
                  </span>
                </div>
                <p className="text-[12.5px] font-bold text-slate-900">{row.summary}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                  <span>{row.changedBy}</span>
                  <span>{row.changedOn}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-3 mt-3 border-t border-slate-100">
            <p className="text-[11.5px] font-semibold text-slate-500">
              Showing {startRow} – {endRow} of {filteredRecords.length} records
            </p>
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                {pageNumbers.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={`w-7 h-7 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      n === safePage
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-600 inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Rows per page</span>
                <CustomSelect
                  options={PAGE_SIZE_OPTIONS}
                  value={pageSize}
                  onChange={(v) => {
                    setPageSize(Number(v));
                    setPage(1);
                  }}
                  placement="up"
                  buttonClassName="h-[28px] flex items-center justify-between gap-1 px-2 rounded-lg border border-slate-200 bg-white text-[11px] font-bold text-slate-700 cursor-pointer min-w-[54px]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Change Details Panel */}
        {detailOpen && selectedRecord && (
          <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(99,102,241,0.12)] hover:border-indigo-300 transition-all duration-300 flex flex-col">
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 bg-indigo-50/55 border-b border-indigo-100/70">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white text-indigo-600 border border-indigo-100 flex items-center justify-center shadow-2xs">
                  <FileText className="w-4 h-4" />
                </div>
                <h3 className="text-[15px] font-black text-indigo-950">Change Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-200/60 cursor-pointer"
                title="Close Details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
              <div className="space-y-2.5 text-[12px]">
                <div className="grid grid-cols-[105px_12px_1fr] items-center">
                  <span className="font-bold text-slate-800">Change ID</span>
                  <span className="text-slate-400">:</span>
                  <span className="font-bold text-slate-800 tabular-nums">{selectedRecord.id}</span>
                </div>
                <div className="grid grid-cols-[105px_12px_1fr] items-center">
                  <span className="font-bold text-slate-800">Module</span>
                  <span className="text-slate-400">:</span>
                  <span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                      {selectedRecord.module}
                    </span>
                  </span>
                </div>
                <div className="grid grid-cols-[105px_12px_1fr] items-center">
                  <span className="font-bold text-slate-800">Configuration</span>
                  <span className="text-slate-400">:</span>
                  <span className="font-bold text-slate-800">{selectedRecord.configuration}</span>
                </div>
                <div className="grid grid-cols-[105px_12px_1fr] items-center">
                  <span className="font-bold text-slate-800">Change Type</span>
                  <span className="text-slate-400">:</span>
                  <span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${changeTypeBadge(
                        selectedRecord.changeType
                      )}`}
                    >
                      {selectedRecord.changeType}
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-[105px_12px_1fr] items-center pt-1">
                  <span className="font-bold text-slate-800">Previous Value</span>
                  <span className="text-slate-400">:</span>
                  <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 font-semibold text-slate-700">
                    {selectedRecord.previousValue}
                  </div>
                </div>
                <div className="grid grid-cols-[105px_12px_1fr] items-center">
                  <span className="font-bold text-slate-800">New Value</span>
                  <span className="text-slate-400">:</span>
                  <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 font-semibold text-slate-700">
                    {selectedRecord.newValue}
                  </div>
                </div>

                <div className="grid grid-cols-[105px_12px_1fr] items-start pt-1">
                  <span className="font-bold text-slate-800 pt-1">Change Details</span>
                  <span className="text-slate-400 pt-1">:</span>
                  <div className="p-3 rounded-xl bg-white border border-slate-200/90 text-[11.5px] font-medium text-slate-700 leading-relaxed">
                    {selectedRecord.details}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100 text-[12px]">
                <div className="space-y-1.5">
                  <div className="grid grid-cols-[105px_12px_1fr] items-center">
                    <span className="font-bold text-slate-800 inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-indigo-600" />
                      Changed By
                    </span>
                    <span className="text-slate-400">:</span>
                    <span className="font-semibold text-slate-800">{selectedRecord.changedBy}</span>
                  </div>
                  <div className="grid grid-cols-[105px_12px_1fr] items-center">
                    <span className="font-bold text-slate-800 inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                      Changed On
                    </span>
                    <span className="text-slate-400">:</span>
                    <span className="font-semibold text-slate-700">{selectedRecord.changedOn}</span>
                  </div>
                  <div className="grid grid-cols-[105px_12px_1fr] items-center">
                    <span className="font-bold text-slate-800 inline-flex items-center gap-1.5">
                      <Monitor className="w-3.5 h-3.5 text-indigo-600" />
                      IP Address
                    </span>
                    <span className="text-slate-400">:</span>
                    <span className="font-semibold text-slate-700 tabular-nums">
                      {selectedRecord.ipAddress}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setModuleFilter(selectedRecord.module);
                    setPage(1);
                    onToast?.('info', `Filtered history by module: ${selectedRecord.module}`);
                  }}
                  className="w-full h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[12px] font-bold cursor-pointer transition-colors"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>View Related Changes</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
