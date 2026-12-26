import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ExcelJS from 'exceljs';
import { CheckCircle2, Info, X } from 'lucide-react';
import api from '../../https/axios';
import {
  fetchWalletAdjustments,
  createWalletAdjustment,
  completeWalletAdjustment,
} from '../../redux/slices/walletSlice';
import WalletAdjustmentsStatsCards from './WalletAdjustmentsStatsCards';
import WalletAdjustmentsFiltersCard from './WalletAdjustmentsFiltersCard';
import WalletAdjustmentsTable from './WalletAdjustmentsTable';
import CreateWalletAdjustmentModal from './CreateWalletAdjustmentModal';
import WalletAdjustmentDetailsModal from './WalletAdjustmentDetailsModal';

const DEFAULT_FILTERS = {
  search: '',
  adjustmentType: 'all',
  status: 'all',
  dateRange: null,
  walletSource: 'all',
  adjustedBy: 'all',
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

export default function WalletAdjustmentsSection() {
  const dispatch = useDispatch();
  const { adjustmentsLedger } = useSelector((state) => state.wallet);
  const paginatedAdjustments = adjustmentsLedger?.items || [];
  const summary = adjustmentsLedger?.summary || {};
  const pagination = adjustmentsLedger?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 };

  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedAdjustment, setSelectedAdjustment] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    dispatch(
      fetchWalletAdjustments({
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

  const sourceOptions = useMemo(
    () => [
      { label: 'All Sources', value: 'all' },
      { label: 'Admin', value: 'Admin' },
      { label: 'Campaign', value: 'Campaign' },
      { label: 'Support', value: 'Support' },
      { label: 'System Correction', value: 'System Correction' },
    ],
    []
  );

  const adminOptions = useMemo(() => {
    const admins = adjustmentsLedger?.admins || ['Admin User'];
    return [
      { label: 'All Admins', value: 'all' },
      ...admins.map((admin) => ({ label: admin, value: admin })),
    ];
  }, [adjustmentsLedger?.admins]);

  const totalPages = Math.max(1, Number(pagination.totalPages || 1));
  const safePage = Math.min(currentPage, totalPages);
  const totalRecords = Number(pagination.total ?? paginatedAdjustments.length);

  const hasActiveFilters =
    Boolean(appliedFilters.search.trim()) ||
    appliedFilters.adjustmentType !== 'all' ||
    appliedFilters.status !== 'all' ||
    appliedFilters.walletSource !== 'all' ||
    appliedFilters.adjustedBy !== 'all' ||
    Boolean(appliedFilters.dateRange?.startDate || appliedFilters.dateRange?.endDate);

  const displayTotalCount = hasActiveFilters
    ? totalRecords
    : summary.totalAdjustments ?? totalRecords;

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
    setSelectedIds([]);
  };

  const handleToggleSelect = (adjustmentId) => {
    setSelectedIds((prev) =>
      prev.includes(adjustmentId)
        ? prev.filter((id) => id !== adjustmentId)
        : [...prev, adjustmentId]
    );
  };

  const handleToggleSelectAll = () => {
    const visibleIds = paginatedAdjustments.map((a) => a.adjustmentId);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleCreateAdjustment = async (payload) => {
    const res = await dispatch(createWalletAdjustment(payload)).unwrap();
    setCurrentPage(1);
    dispatch(
      fetchWalletAdjustments({
        ...appliedFilters,
        page: 1,
        limit: pageSize,
      })
    );
    showToast(
      'success',
      res?.adjustmentId
        ? `Adjustment ${res.adjustmentId} applied for ${payload.memberId}.`
        : res?.message || 'Wallet adjustment applied.'
    );
    return res;
  };

  const handleMarkCompleted = async (adjustmentId) => {
    try {
      await dispatch(completeWalletAdjustment(adjustmentId)).unwrap();
      dispatch(
        fetchWalletAdjustments({
          ...appliedFilters,
          page: currentPage,
          limit: pageSize,
        })
      );
      showToast('success', `Adjustment ${adjustmentId} marked as Completed.`);
    } catch (err) {
      showToast('info', err || 'Unable to complete wallet adjustment.');
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      const res = await api.get('/admin/wallet/adjustments', {
        params: {
          search: appliedFilters.search?.trim() || undefined,
          adjustmentType: appliedFilters.adjustmentType !== 'all' ? appliedFilters.adjustmentType : undefined,
          status: appliedFilters.status !== 'all' ? appliedFilters.status : undefined,
          walletSource: appliedFilters.walletSource !== 'all' ? appliedFilters.walletSource : undefined,
          adjustedBy: appliedFilters.adjustedBy !== 'all' ? appliedFilters.adjustedBy : undefined,
          startDate: toIsoDateParam(appliedFilters.dateRange?.startDate),
          endDate: toIsoDateParam(appliedFilters.dateRange?.endDate),
          page: 1,
          limit: 5000,
        },
      });
      const allMatched = res.data?.adjustments || paginatedAdjustments;
      const exportRows =
        selectedIds.length > 0
          ? allMatched.filter((a) => selectedIds.includes(a.adjustmentId))
          : allMatched;

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Wallet Adjustments');

      worksheet.columns = [
        { header: 'Adjustment ID', key: 'adjustmentId', width: 16 },
        { header: 'Member ID', key: 'memberId', width: 14 },
        { header: 'Member Name', key: 'memberName', width: 22 },
        { header: 'Adjustment Type', key: 'adjustmentType', width: 16 },
        { header: 'Amount (₹)', key: 'amount', width: 16 },
        { header: 'Wallet Source', key: 'walletSource', width: 16 },
        { header: 'Reason / Remarks', key: 'reason', width: 32 },
        { header: 'Adjusted By', key: 'adjustedBy', width: 18 },
        { header: 'Adjusted On', key: 'adjustedOn', width: 20 },
        { header: 'Status', key: 'status', width: 14 },
      ];

      worksheet.getRow(1).font = { bold: true };
      exportRows.forEach((adj) => worksheet.addRow(adj));

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Eduvora_Wallet_Adjustments_${new Date().toISOString().slice(0, 10)}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      showToast('success', `Exported ${exportRows.length} wallet adjustment(s).`);
    } catch (err) {
      console.error('Wallet adjustments export failed:', err);
      showToast('info', 'Unable to export wallet adjustments right now.');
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
            Wallet Adjustments
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Manage manual wallet credits, debits and corrections for users.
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
          <span className="text-indigo-600 font-bold">Wallet Adjustments</span>
        </nav>
      </div>

      {/* Row 1: 4 Summary Stat Cards */}
      <WalletAdjustmentsStatsCards summary={summary} />

      {/* Row 2: Filters Card */}
      <WalletAdjustmentsFiltersCard
        filters={draftFilters}
        sourceOptions={sourceOptions}
        adminOptions={adminOptions}
        onChange={handleFieldChange}
        onApply={handleApply}
        onClear={handleClear}
      />

      {/* Row 3: Wallet Adjustments Table & Mobile Cards */}
      <WalletAdjustmentsTable
        adjustments={paginatedAdjustments}
        totalRecords={totalRecords}
        displayTotalCount={displayTotalCount}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        onToggleSelectAll={handleToggleSelectAll}
        onSelectAdjustment={setSelectedAdjustment}
        onOpenCreate={() => setIsCreateOpen(true)}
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

      {/* Create Adjustment Modal */}
      <CreateWalletAdjustmentModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreateAdjustment}
      />

      {/* Adjustment Details Modal */}
      <WalletAdjustmentDetailsModal
        adjustment={selectedAdjustment}
        onClose={() => setSelectedAdjustment(null)}
        onMarkCompleted={handleMarkCompleted}
      />
    </div>
  );
}
