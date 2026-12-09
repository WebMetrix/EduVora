import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchPaymentOverview,
  fetchPaymentDetails,
  fetchPaymentTransactions,
  initiatePaymentRefund,
  downloadPaymentInvoice,
  resendPaymentInvoice,
  clearSelectedPayment,
} from '../../redux/slices/paymentSlice';
import {
  CreditCard, ArrowLeftRight, ShieldCheck, RotateCcw, Layers, AlertTriangle,
  CheckCircle2, Info, X
} from 'lucide-react';
import PaymentFiltersCard from '../../components/payments/PaymentFiltersCard';
import PaymentStatsCards from '../../components/payments/PaymentStatsCards';
import PaymentCharts from '../../components/payments/PaymentCharts';
import {
  PaymentsOverviewBottom,
} from '../../components/payments/PaymentsBottomSection';
import TransactionManagementSection from '../../components/payments/TransactionManagementSection';
import RefundManagementSection from '../../components/payments/RefundManagementSection';
import TransactionDetailsModal from '../../components/payments/TransactionDetailsModal';
import PaymentOrderDetailsModal from '../../components/payments/PaymentOrderDetailsModal';
import PaymentInvoiceModal from '../../components/payments/PaymentInvoiceModal';

const DEFAULT_DATE_RANGE = {
  preset: 'all',
  label: 'All Time',
  startDate: null,
  endDate: null,
};

const TABS = [
  {
    id: 'overview',
    label: 'Payment Overview',
    path: '/payments',
    icon: CreditCard,
    subtitle: 'Monitor payment performance and transaction statistics across all packages.',
  },
  {
    id: 'transactions',
    label: 'Transaction Management',
    path: '/payments/transactions',
    icon: ArrowLeftRight,
    subtitle: 'View and manage every payment transaction across payment methods.',
  },
  {
    id: 'verification',
    label: 'Payment Verification',
    path: '/payments/verification',
    icon: ShieldCheck,
    subtitle: 'Verify pending gateway callbacks and confirm manual settlements.',
  },
  {
    id: 'refunds',
    label: 'Refund Management',
    path: '/payments/refunds',
    icon: RotateCcw,
    subtitle: 'Process, track and manage payment refunds for packages and orders.',
  },
  {
    id: 'reconciliation',
    label: 'Payment Reconciliation',
    path: '/payments/reconciliation',
    icon: Layers,
    subtitle: 'Cross-check gateway settlements with platform order ledger.',
  },
  {
    id: 'webhooks',
    label: 'Payment Webhook & Exceptions',
    path: '/payments/webhooks',
    icon: AlertTriangle,
    subtitle: 'Track webhook delivery failures and unresolved payment exceptions.',
  },
];

export default function PaymentOverview({ defaultTab = 'overview' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    overview,
    packages,
    methods,
    selectedPayment: detailedPayment,
    detailsLoading,
    downloadingInvoice,
    resendingInvoice,
  } = useSelector((state) => state.payment);

  const resolveTabFromPath = (pathname) => {
    if (pathname.includes('/transactions')) return 'transactions';
    if (pathname.includes('/verification')) return 'verification';
    if (pathname.includes('/refunds')) return 'refunds';
    if (pathname.includes('/reconciliation')) return 'reconciliation';
    if (pathname.includes('/webhooks')) return 'webhooks';
    return defaultTab;
  };

  const [activeTab, setActiveTab] = useState(() => resolveTabFromPath(location.pathname));

  useEffect(() => {
    setActiveTab(resolveTabFromPath(location.pathname));
  }, [location.pathname, defaultTab]);

  const [draftFilters, setDraftFilters] = useState({
    dateRange: DEFAULT_DATE_RANGE,
    packageId: 'all',
    paymentMethod: 'all',
    status: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);
  const [activePreviewTxn, setActivePreviewTxn] = useState(null);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [viewingInvoice, setViewingInvoice] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  // Load overview data when on Overview tab (or ensure package catalog loads)
  useEffect(() => {
    if (activeTab === 'overview' || packages.length === 0) {
      dispatch(fetchPaymentOverview(appliedFilters));
    }
  }, [dispatch, activeTab, appliedFilters, packages.length]);

  const currentTabConfig = TABS.find((t) => t.id === activeTab) || TABS[0];

  const handleFieldChange = (field, val) => {
    setDraftFilters((prev) => ({ ...prev, [field]: val }));
  };

  const handleApply = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
  };

  const handleReset = () => {
    const reset = {
      dateRange: DEFAULT_DATE_RANGE,
      packageId: 'all',
      paymentMethod: 'all',
      status: 'all',
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
  };

  const handleOpenTransactionModal = (row) => {
    setActivePreviewTxn(row);
    if (row?.paymentId) {
      dispatch(fetchPaymentDetails(row.paymentId));
    }
  };

  const handleCloseTransactionModal = () => {
    setActivePreviewTxn(null);
    dispatch(clearSelectedPayment());
  };

  const handleResendInvoice = async (txn) => {
    if (!txn?.paymentId) return;
    const res = await dispatch(resendPaymentInvoice(txn.paymentId));
    if (resendPaymentInvoice.fulfilled.match(res) && res.payload?.success) {
      showToast('success', res.payload.message || `Invoice resent to ${txn.email}.`);
    } else {
      showToast('info', res.payload || 'Unable to resend invoice email.');
    }
  };

  const handleDownloadInvoicePdf = async (txn) => {
    if (!txn?.paymentId) return;
    const res = await dispatch(
      downloadPaymentInvoice({
        paymentId: txn.paymentId,
        invoiceNo: txn.invoiceNo,
        orderId: txn.orderId,
      })
    );
    if (downloadPaymentInvoice.fulfilled.match(res)) {
      showToast('success', `Downloaded invoice ${txn.invoiceNo || txn.orderId}.`);
    } else {
      showToast('info', res.payload || 'Invoice PDF file is not available on disk.');
    }
  };

  const handleInitiateRefundFromDetails = async (txn) => {
    const res = await dispatch(
      initiatePaymentRefund({
        orderId: txn.orderId,
        txnId: txn.txnId,
        paymentId: txn.paymentId,
        refundMethod: 'Original Method',
        reason: 'Admin initiated refund from transaction details',
        remarks: `Initiated for payment ${txn.txnId || txn.orderId}`,
      })
    );
    if (initiatePaymentRefund.fulfilled.match(res) && res.payload?.success) {
      showToast('success', res.payload.message || `Refund initiated for ${txn.txnId || txn.orderId}.`);
      handleCloseTransactionModal();
      if (activeTab === 'overview') {
        dispatch(fetchPaymentOverview(appliedFilters));
      } else {
        dispatch(fetchPaymentTransactions({ tabMode: activeTab, page: 1, limit: 10 }));
      }
    } else {
      showToast('info', res.payload || 'Unable to initiate refund for this payment.');
    }
  };

  const modalTransaction =
    detailedPayment && activePreviewTxn && detailedPayment.paymentId === activePreviewTxn.paymentId
      ? detailedPayment
      : activePreviewTxn;

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Toast Notification (Portaled to document.body above Header & Modals) */}
      {toast &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={`fixed top-16 sm:top-[68px] left-4 right-4 sm:left-auto sm:right-5 z-[10050] flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border animate-slide-in-right max-w-md ${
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
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[26px] lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            {currentTabConfig.label}
          </h1>
          <p className="text-[12px] sm:text-[13.5px] text-slate-500 font-medium mt-0.5">
            {currentTabConfig.subtitle}
          </p>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12.5px] font-medium text-slate-500 flex-wrap shrink-0">
          <Link to="/dashboard" className="hover:text-indigo-600 transition-colors cursor-pointer">
            Dashboard
          </Link>
          <span className="text-slate-300">/</span>
          <Link to="/payments" className="hover:text-indigo-600 transition-colors cursor-pointer">
            Payments
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">{currentTabConfig.label}</span>
        </nav>
      </div>

      {/* 6 Navigation Tab Cards */}
      <div className="overflow-x-auto no-scrollbar py-1.5 -my-1 px-0.5 -mx-0.5">
        <div className="grid grid-flow-col auto-cols-max xl:grid-flow-row xl:grid-cols-6 gap-2.5 min-w-max xl:min-w-0">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  navigate(tab.path);
                }}
                className={`flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl border text-[11.5px] sm:text-[12px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap xl:whitespace-normal ${
                  isActive
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                    : 'bg-white/90 border-slate-200/80 text-slate-700 hover:border-indigo-300 hover:text-indigo-600 hover:-translate-y-0.5 hover:shadow-xs shadow-2xs'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="leading-tight text-left">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'overview' ? (
        <>
          {/* Row 2: Filters Bar */}
          <PaymentFiltersCard
            filters={draftFilters}
            packages={packages}
            methods={methods}
            onChange={handleFieldChange}
            onApply={handleApply}
            onReset={handleReset}
          />

          {/* Row 3: 6 KPI Stat Cards */}
          <PaymentStatsCards kpis={overview.kpis} loading={overview.loading} />

          {/* Row 4: Payment Trend + Payments by Method */}
          <PaymentCharts
            trendData={overview.trendData}
            methodBreakdown={overview.methodBreakdown}
            totalAmount={overview.kpis?.totalPaymentAmount}
          />

          {/* Row 5: Payments by Package + Recent Payments */}
          <PaymentsOverviewBottom
            packageBreakdown={overview.packageBreakdown}
            recentPayments={overview.recentPayments}
            onViewAll={() => {
              setActiveTab('transactions');
              navigate('/payments/transactions');
            }}
            onSelectPayment={handleOpenTransactionModal}
          />
        </>
      ) : activeTab === 'refunds' ? (
        <RefundManagementSection onToast={showToast} />
      ) : (
        <TransactionManagementSection
          onSelectTransaction={handleOpenTransactionModal}
          onToast={showToast}
          activeTab={activeTab}
          sectionLabel={activeTab === 'transactions' ? 'Transactions' : currentTabConfig.label}
        />
      )}

      {/* Transaction Details Modal */}
      <TransactionDetailsModal
        transaction={modalTransaction}
        loading={detailsLoading}
        resendingInvoice={resendingInvoice}
        isOpen={Boolean(activePreviewTxn)}
        onClose={handleCloseTransactionModal}
        onViewOrder={(txn) => {
          setActivePreviewTxn(null);
          setViewingOrder(txn);
          if (txn?.paymentId && detailedPayment?.paymentId !== txn.paymentId) {
            dispatch(fetchPaymentDetails(txn.paymentId));
          }
        }}
        onViewInvoice={(txn) => {
          setActivePreviewTxn(null);
          setViewingInvoice(txn);
        }}
        onResendInvoice={handleResendInvoice}
        onInitiateRefund={handleInitiateRefundFromDetails}
        onToast={showToast}
      />

      {/* Order Details Modal (Payments-owned, sourced from DB) */}
      <PaymentOrderDetailsModal
        order={
          detailedPayment && viewingOrder && detailedPayment.paymentId === viewingOrder.paymentId
            ? detailedPayment
            : viewingOrder
        }
        loading={detailsLoading}
        isOpen={Boolean(viewingOrder)}
        onClose={() => {
          setViewingOrder(null);
          dispatch(clearSelectedPayment());
        }}
        onViewInvoice={(order) => {
          setViewingOrder(null);
          setViewingInvoice(order);
        }}
      />

      {/* Invoice Preview Modal (Payments-owned, sourced from Tb_Invoice & PDF endpoint) */}
      <PaymentInvoiceModal
        payment={
          detailedPayment && viewingInvoice && detailedPayment.paymentId === viewingInvoice.paymentId
            ? detailedPayment
            : viewingInvoice
        }
        downloading={downloadingInvoice}
        isOpen={Boolean(viewingInvoice)}
        onClose={() => setViewingInvoice(null)}
        onDownloadPdf={handleDownloadInvoicePdf}
      />
    </div>
  );
}
