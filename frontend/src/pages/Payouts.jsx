import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ChevronRight, Plus, PlusCircle, Clock, History, CreditCard } from 'lucide-react';
import { toast } from 'react-toastify';
import { exportToExcel } from '../utils/excelExport';
import { fetchEarnings, withdrawFunds } from '../redux/slices/earningsSlice';
import { fetchUserProfile } from '../redux/slices/profileSlice';
import { fetchKycDetails } from '../redux/slices/kycSlice';
import { useTranslation } from '../hooks/useTranslation';

import PayoutStats from '../components/payouts/PayoutStats';
import PayoutFilters from '../components/payouts/PayoutFilters';
import PayoutHistoryTable from '../components/payouts/PayoutHistoryTable';
import PayoutRequestsList from '../components/payouts/PayoutRequestsList';
import PayoutSidebar from '../components/payouts/PayoutSidebar';
import RequestPayoutModal from '../components/payouts/RequestPayoutModal';
import PayoutDetailsModal from '../components/payouts/PayoutDetailsModal';
import ManagePayoutMethodsModal from '../components/payouts/ManagePayoutMethodsModal';

const cleanDescription = (desc = '') =>
  String(desc)
    .replace(/^\[(?:W?ADJ)\|[^\]]*\]\s*/i, '')
    .trim();

const formatDisplayDate = (dateVal, fallback = '-') => {
  if (!dateVal) return fallback;
  const parsed = new Date(dateVal);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata'
  });
};

export default function Payouts() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { data: earningsData, status: earningsStatus } = useSelector((state) => state.earnings || {});
  const { data: profileData } = useSelector((state) => state.profile || {});
  const { data: kycData } = useSelector((state) => state.kyc || {});

  const [activeTab, setActiveTab] = useState('history'); // 'history' | 'requests' | 'methods'

  // Filters State
  const [dateRange, setDateRange] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals State
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState(null);
  const [isManageMethodsOpen, setIsManageMethodsOpen] = useState(false);

  const loading = earningsStatus === 'loading';

  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch(fetchEarnings());
    dispatch(fetchUserProfile());
    dispatch(fetchKycDetails());
  }, [dispatch]);

  const availableBalance = Number(earningsData?.summary?.CurrentBalance || 0);

  const bankMethodDetail = useMemo(() => {
    if (profileData?.AccountNumber) {
      const last4 = String(profileData.AccountNumber).slice(-4);
      return profileData.BankName ? `${profileData.BankName} • •••• ${last4}` : `•••• ${last4}`;
    }
    return t('common.notAvailable');
  }, [profileData, t]);

  // Derive real payout records strictly from DB wallet transactions
  const allPayouts = useMemo(() => {
    const txs = Array.isArray(earningsData?.transactions) ? earningsData.transactions : [];
    return txs
      .filter((tx) => {
        const typeStr = String(tx.Type || '');
        const descStr = String(tx.Description || '');
        return /withdraw|payout/i.test(typeStr) || /withdraw|payout/i.test(descStr);
      })
      .map((tx, idx) => {
        const rawStatus = String(tx.Status || '').trim();
        let normalizedStatus = 'paid';
        if (/pending|process|hold|init/i.test(rawStatus)) {
          normalizedStatus = 'pending';
        } else if (/reject|fail|cancel|revers|declin/i.test(rawStatus)) {
          normalizedStatus = 'rejected';
        }

        const numericAmount = Math.abs(Number(tx.Amount || 0));
        const formattedDate = formatDisplayDate(tx.Date, t('common.notAvailable'));

        return {
          id: tx.TransactionId || idx + 1,
          transactionId: tx.TransactionId ? `WD-${tx.TransactionId}` : `TX-${idx + 1}`,
          rawDate: tx.Date,
          requestDate: formattedDate,
          processedDate: normalizedStatus === 'pending' ? t('common.notAvailable') : formattedDate,
          rawAmount: numericAmount,
          amount: numericAmount.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          }),
          method: t('payouts.methods.bankTransfer'),
          methodType: 'bank',
          methodDetail: bankMethodDetail,
          status: normalizedStatus,
          rawStatus: rawStatus || (normalizedStatus === 'paid' ? 'Completed' : normalizedStatus),
          remarks: cleanDescription(tx.Description) || t('payouts.methods.bankTransfer')
        };
      });
  }, [earningsData?.transactions, bankMethodDetail, t]);

  const requestsList = useMemo(
    () =>
      allPayouts.map((item) => ({
        ...item,
        status: item.status === 'paid' ? 'approved' : item.status
      })),
    [allPayouts]
  );

  const pendingRequestsOnly = useMemo(
    () => allPayouts.filter((item) => item.status === 'pending'),
    [allPayouts]
  );

  const summaryStats = useMemo(
    () => ({
      totalEarnings: Number(earningsData?.summary?.TotalEarned || 0),
      totalPaidOut: Number(earningsData?.summary?.TotalWithdrawn || 0),
      pendingPayouts: Number(earningsData?.summary?.PendingWithdrawal || 0),
      availableBalance
    }),
    [earningsData?.summary, availableBalance]
  );

  const requestStats = useMemo(
    () => ({
      totalRequests: requestsList.length,
      approved: requestsList.filter((r) => r.status === 'approved').length,
      pending: requestsList.filter((r) => r.status === 'pending').length,
      rejected: requestsList.filter((r) => r.status === 'rejected').length
    }),
    [requestsList]
  );

  const activeDataset = activeTab === 'requests' ? requestsList : allPayouts;

  const filteredItems = useMemo(() => {
    const now = new Date();
    return activeDataset.filter((item) => {
      if (statusFilter !== 'all') {
        const itemStatus = item.status.toLowerCase();
        const filter = statusFilter.toLowerCase();
        if (filter === 'paid' && itemStatus !== 'paid' && itemStatus !== 'approved') return false;
        if (filter === 'approved' && itemStatus !== 'approved' && itemStatus !== 'paid') return false;
        if (filter !== 'paid' && filter !== 'approved' && itemStatus !== filter) return false;
      }

      if (methodFilter !== 'all' && item.methodType !== methodFilter) {
        return false;
      }

      if (searchQuery.trim() !== '') {
        const query = searchQuery.trim().toLowerCase();
        const matchesId = item.transactionId.toLowerCase().includes(query);
        const matchesRemarks = item.remarks.toLowerCase().includes(query);
        const matchesMethod = item.method.toLowerCase().includes(query);
        if (!matchesId && !matchesRemarks && !matchesMethod) return false;
      }

      if (dateRange !== 'all') {
        const itemDate = new Date(item.rawDate || item.requestDate);
        if (!Number.isNaN(itemDate.getTime())) {
          const diffDays = (now - itemDate) / (1000 * 60 * 60 * 24);
          if (dateRange === '30days' && diffDays > 30) return false;
          if (dateRange === '3months' && diffDays > 90) return false;
          if (dateRange === '6months' && diffDays > 180) return false;
        }
      }

      return true;
    });
  }, [activeDataset, statusFilter, methodFilter, searchQuery, dateRange]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredItems.slice(startIndex, startIndex + pageSize);
  }, [filteredItems, currentPage, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [dateRange, statusFilter, methodFilter, searchQuery, activeTab, pageSize]);

  const handleExport = async () => {
    if (!filteredItems.length) {
      toast.info(t('payouts.table.noPayoutsFiltered'));
      return;
    }
    try {
      const exportData = filteredItems.map((p, idx) => ({
        srNo: idx + 1,
        transactionId: p.transactionId,
        requestDate: p.requestDate,
        processedDate: p.processedDate,
        amount: p.rawAmount,
        method: `${p.method} (${p.methodDetail})`,
        status: p.status.charAt(0).toUpperCase() + p.status.slice(1),
        remarks: p.remarks
      }));

      const columns = [
        { header: t('payouts.export.srNo'), key: 'srNo', width: 10 },
        { header: t('payouts.export.txId'), key: 'transactionId', width: 22 },
        { header: t('payouts.export.reqDate'), key: 'requestDate', width: 16 },
        { header: t('payouts.export.procDate'), key: 'processedDate', width: 16 },
        { header: t('payouts.export.amount'), key: 'amount', width: 15 },
        { header: t('payouts.export.method'), key: 'method', width: 28 },
        { header: t('payouts.export.status'), key: 'status', width: 14 },
        { header: t('payouts.export.remarks'), key: 'remarks', width: 35 }
      ];

      const fileName = activeTab === 'requests' ? t('payouts.export.fileRequests') : t('payouts.export.fileHistory');
      const sheetName = activeTab === 'requests' ? t('payouts.export.sheetRequests') : t('payouts.export.sheetHistory');

      await exportToExcel({
        data: exportData,
        columns,
        fileName,
        sheetName,
        title: t('payouts.export.reportTitle', { sheetName })
      });

      toast.success(t('payouts.export.exportedSuccess', { sheetName }));
    } catch (error) {
      toast.error(error?.message || t('payouts.export.exportFailed'));
    }
  };

  const handleViewDetails = (payout) => {
    setSelectedPayout(payout);
    setIsDetailsModalOpen(true);
  };

  const handleRequestPayoutSubmit = async ({ amount }) => {
    await dispatch(withdrawFunds({ amount })).unwrap();
    await dispatch(fetchEarnings());
    toast.success(t('payouts.requestModal.successMsg', { amount: amount.toFixed(2) }));
  };

  return (
    <div className="min-h-screen bg-[#f4f4fd]/40 pb-20 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-4 md:pt-6">

        {/* Breadcrumbs */}
        <nav className="hidden lg:flex items-center gap-1.5 text-[12px] font-medium text-slate-400 mb-3">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">{t('payouts.breadcrumbs.dashboard')}</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-600 font-semibold">{t('payouts.breadcrumbs.payouts')}</span>
        </nav>

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-[22px] sm:text-[26px] font-black text-[#1a1446] tracking-tight">
              {t('payouts.header.title')}
            </h1>
            <p className="text-[13px] sm:text-[14px] text-slate-500 font-medium mt-0.5">
              {t('payouts.header.subtitle')}
            </p>
          </div>

          <button
            onClick={() => setIsRequestModalOpen(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-[#4f3bf3] text-white rounded-xl text-[13.5px] font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all cursor-pointer active:scale-[0.98] self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            {t('payouts.header.requestBtn')}
          </button>
        </div>

        {/* Dynamic Stats Grid */}
        <div className="mb-6">
          <PayoutStats
            stats={summaryStats}
            type={activeTab === 'requests' ? 'requests' : 'history'}
            requestStats={requestStats}
          />
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center p-1.5 bg-white/60 backdrop-blur-md border border-slate-200 rounded-2xl w-full lg:w-auto lg:inline-flex mb-6 overflow-x-auto shadow-sm [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-none">
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 lg:flex-none flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-xl text-[12px] sm:text-[13.5px] font-bold transition-all duration-300 cursor-pointer whitespace-nowrap ${
              activeTab === 'history'
                ? 'bg-[#4f3bf3] text-white shadow-md hover:shadow-lg hover:-translate-y-0.5'
                : 'text-slate-600 hover:text-[#4f3bf3] hover:bg-white hover:shadow-sm hover:-translate-y-0.5'
            }`}
          >
            <History className="w-4 h-4" />
            <span>{t('payouts.tabs.history')}</span>
          </button>

          <button
            onClick={() => setActiveTab('requests')}
            className={`flex-1 lg:flex-none flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-xl text-[12px] sm:text-[13.5px] font-bold transition-all duration-300 cursor-pointer whitespace-nowrap ${
              activeTab === 'requests'
                ? 'bg-[#4f3bf3] text-white shadow-md hover:shadow-lg hover:-translate-y-0.5'
                : 'text-slate-600 hover:text-[#4f3bf3] hover:bg-white hover:shadow-sm hover:-translate-y-0.5'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{t('payouts.tabs.requests')}</span>
          </button>

          <button
            onClick={() => setActiveTab('methods')}
            className={`lg:hidden flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-[12px] font-bold transition-all duration-300 cursor-pointer whitespace-nowrap ${
              activeTab === 'methods'
                ? 'bg-[#4f3bf3] text-white shadow-md hover:shadow-lg hover:-translate-y-0.5'
                : 'text-slate-600 hover:text-[#4f3bf3] hover:bg-white hover:shadow-sm hover:-translate-y-0.5'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>{t('payouts.tabs.methods')}</span>
          </button>
        </div>

        {/* Main Content Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          <div className={`lg:col-span-8 flex flex-col gap-5 min-w-0 ${activeTab === 'methods' ? 'hidden lg:flex' : 'flex'}`}>
            {(activeTab === 'history' || activeTab === 'requests') && (
              <PayoutFilters
                dateRange={dateRange}
                setDateRange={setDateRange}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                methodFilter={methodFilter}
                setMethodFilter={setMethodFilter}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onExport={handleExport}
                mode={activeTab}
              />
            )}

            {activeTab === 'history' && (
              <PayoutHistoryTable
                payouts={paginatedItems}
                totalCount={filteredItems.length}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
                onViewDetails={handleViewDetails}
                isFiltered={statusFilter !== 'all' || methodFilter !== 'all' || searchQuery !== '' || dateRange !== 'all'}
                mode="history"
              />
            )}

            {activeTab === 'requests' && (
              <>
                <PayoutHistoryTable
                  payouts={paginatedItems}
                  totalCount={filteredItems.length}
                  currentPage={currentPage}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  onPageSizeChange={setPageSize}
                  onViewDetails={handleViewDetails}
                  isFiltered={statusFilter !== 'all' || methodFilter !== 'all' || searchQuery !== '' || dateRange !== 'all'}
                  mode="requests"
                />
                <PayoutRequestsList
                  requests={pendingRequestsOnly}
                  loading={loading}
                  onRequestPayout={() => setIsRequestModalOpen(true)}
                  onViewDetails={handleViewDetails}
                />
              </>
            )}
          </div>

          {/* Right Sidebar */}
          <div className={`lg:col-span-4 lg:block ${activeTab === 'methods' ? 'block' : 'hidden'}`}>
            <PayoutSidebar
              profileData={profileData}
              kycData={kycData}
              onManageMethods={() => setIsManageMethodsOpen(true)}
              onRequestPayout={() => setIsRequestModalOpen(true)}
            />
          </div>

        </div>

        {/* Mobile Floating Request Payout Pill */}
        <div className="md:hidden fixed bottom-20 right-4 z-40">
          <button
            onClick={() => setIsRequestModalOpen(true)}
            className="flex items-center gap-2 px-4 py-3 bg-[#4f3bf3] text-white rounded-full text-[13px] font-bold shadow-xl shadow-indigo-600/30 hover:bg-indigo-700 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{t('payouts.header.requestBtn')}</span>
          </button>
        </div>

      </div>

      <RequestPayoutModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        availableBalance={availableBalance}
        profileData={profileData}
        kycData={kycData}
        onSubmit={handleRequestPayoutSubmit}
      />

      <PayoutDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        payout={selectedPayout}
        profileData={profileData}
      />

      <ManagePayoutMethodsModal
        isOpen={isManageMethodsOpen}
        onClose={() => setIsManageMethodsOpen(false)}
        profileData={profileData}
        kycData={kycData}
      />
    </div>
  );
}
