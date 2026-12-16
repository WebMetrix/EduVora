import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ExcelJS from 'exceljs';
import { CheckCircle2, Info, X } from 'lucide-react';
import { isDateWithinRange } from '../../utils/dateFilterUtils';
import WalletTransactionsStatsCards from './WalletTransactionsStatsCards';
import WalletTransactionsFiltersCard from './WalletTransactionsFiltersCard';
import WalletTransactionsTable from './WalletTransactionsTable';
import WalletTransactionModal from './WalletTransactionModal';

const DEFAULT_FILTERS = {
  search: '',
  transactionType: 'all',
  status: 'all',
  dateRange: null,
  packageName: 'all',
  source: 'all',
};

export default function WalletTransactionsSection() {
  const { transactionsLedger } = useSelector((state) => state.wallet);
  const allTransactions = transactionsLedger?.items || [];
  const summary = transactionsLedger?.summary || {};

  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [sortConfig, setSortConfig] = useState({ key: null, dir: null });
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const packageOptions = useMemo(() => {
    const names = Array.from(new Set(allTransactions.map((t) => t.packageName).filter(Boolean)));
    return [
      { label: 'All Packages', value: 'all' },
      ...names.map((name) => ({ label: name, value: name })),
    ];
  }, [allTransactions]);

  const sourceOptions = useMemo(() => {
    const sources = Array.from(new Set(allTransactions.map((t) => t.source).filter(Boolean)));
    return [
      { label: 'All Sources', value: 'all' },
      ...sources.map((src) => ({ label: src, value: src })),
    ];
  }, [allTransactions]);

  const filteredTransactions = useMemo(() => {
    const q = (appliedFilters.search || '').trim().toLowerCase();
    const list = allTransactions.filter((txn) => {
      if (q) {
        const hay = `${txn.txnId} ${txn.memberId} ${txn.memberName} ${txn.email} ${txn.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (
        appliedFilters.transactionType !== 'all' &&
        txn.transactionType !== appliedFilters.transactionType
      ) {
        return false;
      }
      if (appliedFilters.status !== 'all' && txn.status !== appliedFilters.status) {
        return false;
      }
      if (
        appliedFilters.packageName !== 'all' &&
        txn.packageName !== appliedFilters.packageName
      ) {
        return false;
      }
      if (appliedFilters.source !== 'all' && txn.source !== appliedFilters.source) {
        return false;
      }
      if (
        appliedFilters.dateRange &&
        !isDateWithinRange(txn.dateTime, appliedFilters.dateRange)
      ) {
        return false;
      }
      return true;
    });

    if (!sortConfig.key || !sortConfig.dir) return list;
    const mult = sortConfig.dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortConfig.key === 'amount') {
        const av = a.isCredit ? a.amount : -a.amount;
        const bv = b.isCredit ? b.amount : -b.amount;
        return (av - bv) * mult;
      }
      if (sortConfig.key === 'balanceAfter') {
        return (Number(a.balanceAfter) - Number(b.balanceAfter)) * mult;
      }
      return String(a.dateTime).localeCompare(String(b.dateTime)) * mult;
    });
  }, [allTransactions, appliedFilters, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTransactions = filteredTransactions.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const hasActiveFilters =
    Boolean(appliedFilters.search.trim()) ||
    appliedFilters.transactionType !== 'all' ||
    appliedFilters.status !== 'all' ||
    appliedFilters.packageName !== 'all' ||
    appliedFilters.source !== 'all' ||
    Boolean(appliedFilters.dateRange?.startDate || appliedFilters.dateRange?.endDate);

  const displayTotalCount = hasActiveFilters
    ? filteredTransactions.length
    : summary.totalTransactions || filteredTransactions.length;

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

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, dir: 'asc' };
      if (prev.dir === 'asc') return { key, dir: 'desc' };
      return { key: null, dir: null };
    });
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Wallet Transactions');

      worksheet.columns = [
        { header: 'Txn ID', key: 'txnId', width: 14 },
        { header: 'Member ID', key: 'memberId', width: 14 },
        { header: 'Member Name', key: 'memberName', width: 22 },
        { header: 'Package', key: 'packageName', width: 14 },
        { header: 'Wallet Source', key: 'source', width: 16 },
        { header: 'Transaction Type', key: 'transactionType', width: 16 },
        { header: 'Description', key: 'description', width: 32 },
        { header: 'Amount (₹)', key: 'amount', width: 16 },
        { header: 'Balance After (₹)', key: 'balanceAfter', width: 18 },
        { header: 'Transaction Date', key: 'dateTime', width: 20 },
        { header: 'Status', key: 'status', width: 14 },
      ];

      worksheet.getRow(1).font = { bold: true };
      filteredTransactions.forEach((txn) => worksheet.addRow(txn));

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Eduvora_Wallet_Transactions_${new Date().toISOString().slice(0, 10)}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      showToast('success', `Exported ${filteredTransactions.length} wallet transaction(s).`);
    } catch (err) {
      console.error('Wallet transactions export failed:', err);
      showToast('info', 'Unable to export wallet transactions right now.');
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
            Wallet Transactions
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            Track all wallet credits, debits and reversals with detailed transaction history.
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
          <span className="text-indigo-600 font-bold">Wallet Transactions</span>
        </nav>
      </div>

      {/* Row 1: 4 Summary Stat Cards */}
      <WalletTransactionsStatsCards summary={summary} />

      {/* Row 2: Filters Card */}
      <WalletTransactionsFiltersCard
        filters={draftFilters}
        packageOptions={packageOptions}
        sourceOptions={sourceOptions}
        onChange={handleFieldChange}
        onApply={handleApply}
        onClear={handleClear}
      />

      {/* Row 3: Wallet Transactions Table & Mobile Cards */}
      <WalletTransactionsTable
        transactions={paginatedTransactions}
        totalRecords={filteredTransactions.length}
        displayTotalCount={displayTotalCount}
        onSelectTransaction={setSelectedTransaction}
        sortConfig={sortConfig}
        onSort={handleSort}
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

      {/* Detail Modal */}
      <WalletTransactionModal
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
      />
    </div>
  );
}
