import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ExcelJS from 'exceljs';
import { CheckCircle2, Info, X } from 'lucide-react';
import { isDateWithinRange } from '../../utils/dateFilterUtils';
import WalletAuditStatsCards from './WalletAuditStatsCards';
import WalletAuditFiltersCard from './WalletAuditFiltersCard';
import WalletAuditTable from './WalletAuditTable';
import WalletAuditDetailsModal from './WalletAuditDetailsModal';

const DEFAULT_FILTERS = {
  search: '',
  actionType: 'all',
  walletSource: 'all',
  performedBy: 'all',
  dateRange: null,
  minAmount: '',
  maxAmount: '',
};

export default function WalletAuditHistorySection() {
  const { auditHistoryLedger } = useSelector((state) => state.wallet);
  const allLogs = auditHistoryLedger?.items || [];
  const summary = auditHistoryLedger?.summary || {};

  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const sourceOptions = useMemo(() => {
    const sources = Array.from(new Set(allLogs.map((l) => l.walletSource).filter(Boolean)));
    return [
      { label: 'All Sources', value: 'all' },
      ...sources.map((src) => ({ label: src, value: src })),
    ];
  }, [allLogs]);

  const actorOptions = useMemo(() => {
    const actors = Array.from(new Set(allLogs.map((l) => l.performedBy).filter(Boolean)));
    return [
      { label: 'All Users', value: 'all' },
      ...actors.map((actor) => ({ label: actor, value: actor })),
    ];
  }, [allLogs]);

  const filteredLogs = useMemo(() => {
    const q = (appliedFilters.search || '').trim().toLowerCase();
    const minAmt = appliedFilters.minAmount !== '' ? Number(appliedFilters.minAmount) : null;
    const maxAmt = appliedFilters.maxAmount !== '' ? Number(appliedFilters.maxAmount) : null;

    return allLogs.filter((log) => {
      if (q) {
        const hay = `${log.logId} ${log.memberId} ${log.memberName} ${log.adjustmentId || ''} ${log.remarks}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (appliedFilters.actionType !== 'all' && log.actionType !== appliedFilters.actionType) {
        return false;
      }
      if (
        appliedFilters.walletSource !== 'all' &&
        log.walletSource !== appliedFilters.walletSource
      ) {
        return false;
      }
      if (
        appliedFilters.performedBy !== 'all' &&
        log.performedBy !== appliedFilters.performedBy
      ) {
        return false;
      }
      if (
        appliedFilters.dateRange &&
        !isDateWithinRange(log.dateTime, appliedFilters.dateRange)
      ) {
        return false;
      }
      if (minAmt !== null && Number.isFinite(minAmt) && Number(log.amount) < minAmt) {
        return false;
      }
      if (maxAmt !== null && Number.isFinite(maxAmt) && Number(log.amount) > maxAmt) {
        return false;
      }
      return true;
    });
  }, [allLogs, appliedFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedLogs = filteredLogs.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const hasActiveFilters =
    Boolean(appliedFilters.search.trim()) ||
    appliedFilters.actionType !== 'all' ||
    appliedFilters.walletSource !== 'all' ||
    appliedFilters.performedBy !== 'all' ||
    appliedFilters.minAmount !== '' ||
    appliedFilters.maxAmount !== '' ||
    Boolean(appliedFilters.dateRange?.startDate || appliedFilters.dateRange?.endDate);

  const displayTotalCount = hasActiveFilters
    ? filteredLogs.length
    : summary.totalAuditLogs || filteredLogs.length;

  const handleFieldChange = (field, val) => {
    setDraftFilters((prev) => ({ ...prev, [field]: val }));
  };

  const handleApply = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setCurrentPage(1);
  };

  const handleClear = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Wallet Audit History');

      worksheet.columns = [
        { header: 'Log ID', key: 'logId', width: 16 },
        { header: 'Date & Time', key: 'dateTime', width: 20 },
        { header: 'Member ID', key: 'memberId', width: 14 },
        { header: 'Member Name', key: 'memberName', width: 22 },
        { header: 'Action Type', key: 'actionType', width: 14 },
        { header: 'Wallet Source', key: 'walletSource', width: 16 },
        { header: 'Amount (₹)', key: 'amount', width: 16 },
        { header: 'Balance Before (₹)', key: 'balanceBefore', width: 18 },
        { header: 'Balance After (₹)', key: 'balanceAfter', width: 18 },
        { header: 'Remarks', key: 'remarks', width: 38 },
        { header: 'Performed By', key: 'performedBy', width: 18 },
      ];

      worksheet.getRow(1).font = { bold: true };
      filteredLogs.forEach((log) => worksheet.addRow(log));

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Eduvora_Wallet_Audit_History_${new Date().toISOString().slice(0, 10)}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      showToast('success', `Exported ${filteredLogs.length} wallet audit log(s).`);
    } catch (err) {
      console.error('Wallet audit history export failed:', err);
      showToast('info', 'Unable to export wallet audit history right now.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Portal Toast */}
      {toast &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={`fixed top-4 sm:top-5 left-4 right-4 sm:left-auto sm:right-5 z-[10050] flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-indigo-50 border-indigo-200 text-indigo-800'
            }`}
          >
            <div className="flex items-center gap-2 text-[12px] font-bold">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <Info className="w-4 h-4 text-indigo-600 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="p-0.5 rounded-md hover:bg-black/5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>,
          document.body
        )}

      {/* Header + Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            Wallet Audit History
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Complete log of all wallet-related activities, changes and adjustments.
          </p>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap shrink-0 sm:pt-1">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            to="/wallet/overview"
            className="hover:text-indigo-600 transition-colors cursor-pointer"
          >
            Wallet Management
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">Wallet Audit History</span>
        </nav>
      </div>

      {/* Row 1: 4 Summary Stat Cards */}
      <WalletAuditStatsCards summary={summary} />

      {/* Row 2: Filters Card */}
      <WalletAuditFiltersCard
        filters={draftFilters}
        sourceOptions={sourceOptions}
        actorOptions={actorOptions}
        onChange={handleFieldChange}
        onApply={handleApply}
        onClear={handleClear}
      />

      {/* Row 3: Audit History Table & Mobile Cards */}
      <WalletAuditTable
        logs={paginatedLogs}
        totalRecords={filteredLogs.length}
        displayTotalCount={displayTotalCount}
        onSelectLog={setSelectedLog}
        pageSize={pageSize}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        currentPage={safePage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        onExport={handleExport}
        exporting={exporting}
      />

      {/* Audit Log Detail Popup Window */}
      <WalletAuditDetailsModal
        log={selectedLog}
        onClose={() => setSelectedLog(null)}
      />
    </div>
  );
}
