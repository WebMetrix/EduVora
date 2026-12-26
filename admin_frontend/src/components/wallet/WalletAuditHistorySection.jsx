import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ExcelJS from 'exceljs';
import { CheckCircle2, Info, X } from 'lucide-react';
import api from '../../https/axios';
import { fetchWalletAuditHistory } from '../../redux/slices/walletSlice';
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

const toIsoDateParam = (val) => {
  if (!val) return undefined;
  const d = val instanceof Date ? val : new Date(val);
  if (Number.isNaN(d.getTime())) return undefined;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export default function WalletAuditHistorySection() {
  const dispatch = useDispatch();
  const { auditHistoryLedger } = useSelector((state) => state.wallet);
  const paginatedLogs = auditHistoryLedger?.items || [];
  const summary = auditHistoryLedger?.summary || {};
  const pagination = auditHistoryLedger?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 };

  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    dispatch(
      fetchWalletAuditHistory({
        ...appliedFilters,
        page: currentPage,
        limit: pageSize,
      })
    );
  }, [dispatch, appliedFilters, currentPage, pageSize]);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const sourceOptions = useMemo(() => {
    const sources = auditHistoryLedger?.sources || [];
    return [
      { label: 'All Sources', value: 'all' },
      ...sources.map((src) => ({ label: src, value: src })),
    ];
  }, [auditHistoryLedger?.sources]);

  const actorOptions = useMemo(() => {
    const actors = auditHistoryLedger?.actors || ['System', 'Admin User'];
    return [
      { label: 'All Users', value: 'all' },
      ...actors.map((actor) => ({ label: actor, value: actor })),
    ];
  }, [auditHistoryLedger?.actors]);

  const totalPages = Math.max(1, Number(pagination.totalPages || 1));
  const safePage = Math.min(currentPage, totalPages);
  const totalRecords = Number(pagination.total ?? paginatedLogs.length);

  const hasActiveFilters =
    Boolean(appliedFilters.search.trim()) ||
    appliedFilters.actionType !== 'all' ||
    appliedFilters.walletSource !== 'all' ||
    appliedFilters.performedBy !== 'all' ||
    appliedFilters.minAmount !== '' ||
    appliedFilters.maxAmount !== '' ||
    Boolean(appliedFilters.dateRange?.startDate || appliedFilters.dateRange?.endDate);

  const displayTotalCount = hasActiveFilters
    ? totalRecords
    : summary.totalAuditLogs ?? totalRecords;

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
      const res = await api.get('/admin/wallet/audit-history', {
        params: {
          search: appliedFilters.search?.trim() || undefined,
          actionType: appliedFilters.actionType !== 'all' ? appliedFilters.actionType : undefined,
          walletSource: appliedFilters.walletSource !== 'all' ? appliedFilters.walletSource : undefined,
          performedBy: appliedFilters.performedBy !== 'all' ? appliedFilters.performedBy : undefined,
          minAmount: appliedFilters.minAmount !== '' ? appliedFilters.minAmount : undefined,
          maxAmount: appliedFilters.maxAmount !== '' ? appliedFilters.maxAmount : undefined,
          startDate: toIsoDateParam(appliedFilters.dateRange?.startDate),
          endDate: toIsoDateParam(appliedFilters.dateRange?.endDate),
          page: 1,
          limit: 5000,
        },
      });
      const exportRows = res.data?.logs || paginatedLogs;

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
      exportRows.forEach((log) => worksheet.addRow(log));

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
      showToast('success', `Exported ${exportRows.length} wallet audit log(s).`);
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
        totalRecords={totalRecords}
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
