import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ExcelJS from 'exceljs';
import { CheckCircle2, Info, X } from 'lucide-react';
import { isDateWithinRange } from '../../utils/dateFilterUtils';
import UserWalletStatsCards from './UserWalletStatsCards';
import UserWalletFiltersCard from './UserWalletFiltersCard';
import UserWalletsTable from './UserWalletsTable';
import UserWalletDetailsModal from './UserWalletDetailsModal';

const DEFAULT_FILTERS = {
  search: '',
  status: 'all',
  packageName: 'all',
  dateRange: null,
};

export default function UserWalletManagementSection() {
  const { userWallets } = useSelector((state) => state.wallet);
  const allWallets = userWallets?.items || [];
  const summary = userWallets?.summary || {};

  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [sortDir, setSortDir] = useState(null); // null | 'asc' | 'desc'
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const packageOptions = useMemo(() => {
    const names = Array.from(new Set(allWallets.map((w) => w.packageName).filter(Boolean)));
    return [
      { label: 'All Packages', value: 'all' },
      ...names.map((name) => ({ label: name, value: name })),
    ];
  }, [allWallets]);

  const filteredWallets = useMemo(() => {
    const q = (appliedFilters.search || '').trim().toLowerCase();
    const list = allWallets.filter((w) => {
      if (q) {
        const hay = `${w.memberId} ${w.name} ${w.email} ${w.mobile}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (appliedFilters.status !== 'all' && w.walletStatus !== appliedFilters.status) {
        return false;
      }
      if (
        appliedFilters.packageName !== 'all' &&
        w.packageName !== appliedFilters.packageName
      ) {
        return false;
      }
      if (appliedFilters.dateRange && !isDateWithinRange(w.joinedDate, appliedFilters.dateRange)) {
        return false;
      }
      return true;
    });

    if (!sortDir) return list;
    return [...list].sort((a, b) =>
      sortDir === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    );
  }, [allWallets, appliedFilters, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredWallets.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedWallets = filteredWallets.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const hasActiveFilters =
    Boolean(appliedFilters.search.trim()) ||
    appliedFilters.status !== 'all' ||
    appliedFilters.packageName !== 'all' ||
    Boolean(appliedFilters.dateRange?.startDate || appliedFilters.dateRange?.endDate);

  const displayTotalCount = hasActiveFilters
    ? filteredWallets.length
    : summary.totalUsers || filteredWallets.length;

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

  const handleToggleSortName = () => {
    setSortDir((prev) => (prev === 'asc' ? 'desc' : prev === 'desc' ? null : 'asc'));
  };

  const handleToggleSelect = (memberId) => {
    setSelectedIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const handleToggleSelectAll = () => {
    const visibleIds = paginatedWallets.map((w) => w.memberId);
    const allSelected =
      visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      const exportRows =
        selectedIds.length > 0
          ? filteredWallets.filter((w) => selectedIds.includes(w.memberId))
          : filteredWallets;

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('User Wallets');

      worksheet.columns = [
        { header: 'Member ID', key: 'memberId', width: 14 },
        { header: 'Name', key: 'name', width: 22 },
        { header: 'Email', key: 'email', width: 28 },
        { header: 'Mobile', key: 'mobile', width: 18 },
        { header: 'Package', key: 'packageName', width: 14 },
        { header: 'Total Earned (₹)', key: 'totalEarned', width: 18 },
        { header: 'Available Balance (₹)', key: 'availableBalance', width: 20 },
        { header: 'On Hold Balance (₹)', key: 'onHoldBalance', width: 18 },
        { header: 'Total Balance (₹)', key: 'totalBalance', width: 18 },
        { header: 'Wallet Status', key: 'walletStatus', width: 15 },
        { header: 'Last Transaction', key: 'lastTransaction', width: 20 },
      ];

      worksheet.getRow(1).font = { bold: true };
      exportRows.forEach((w) => worksheet.addRow(w));

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Eduvora_User_Wallets_${new Date().toISOString().slice(0, 10)}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      showToast('success', `Exported ${exportRows.length} user wallet record(s).`);
    } catch (err) {
      console.error('Wallet export failed:', err);
      showToast('info', 'Unable to export user wallets right now.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Portal Toast (never clips beneath sticky header) */}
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
            User Wallet Management
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            View and manage individual member wallets and their balances.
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
          <span className="text-indigo-600 font-bold">User Wallet Management</span>
        </nav>
      </div>

      {/* Row 1: 4 Summary Stat Cards */}
      <UserWalletStatsCards summary={summary} />

      {/* Row 2: Filters Card */}
      <UserWalletFiltersCard
        filters={draftFilters}
        packageOptions={packageOptions}
        onChange={handleFieldChange}
        onApply={handleApply}
        onClear={handleClear}
      />

      {/* Row 3: User Wallets Table & Mobile Cards */}
      <UserWalletsTable
        wallets={paginatedWallets}
        totalRecords={filteredWallets.length}
        displayTotalCount={displayTotalCount}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        onToggleSelectAll={handleToggleSelectAll}
        onSelectWallet={setSelectedWallet}
        sortDir={sortDir}
        onToggleSortName={handleToggleSortName}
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

      {/* Detail Popup Modal */}
      <UserWalletDetailsModal
        wallet={selectedWallet}
        onClose={() => setSelectedWallet(null)}
      />
    </div>
  );
}
