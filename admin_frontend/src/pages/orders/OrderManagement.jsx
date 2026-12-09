import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingCart, FileText, RotateCcw, Clock, AlertTriangle, CheckCircle2, Info, AlertCircle, X
} from 'lucide-react';
import OrderStatsCards from '../../components/orders/OrderStatsCards';
import OrderFiltersCard from '../../components/orders/OrderFiltersCard';
import OrdersTable from '../../components/orders/OrdersTable';
import InvoicePreviewModal from '../../components/orders/InvoicePreviewModal';
import OrderActionDetailsModal from '../../components/orders/OrderActionDetailsModal';
import {
  fetchOrdersList,
  fetchOrderDetails,
  updateOrderStatusBulk,
  generateOrdersInvoices,
  exportOrdersCsv,
  downloadOrderInvoicePdf,
  resendOrderInvoiceEmail,
  clearSelectedOrder,
  clearOrderError,
} from '../../redux/slices/orderSlice';

const DEFAULT_DATE_RANGE = {
  preset: 'all',
  label: 'All Time',
  startDate: null,
  endDate: null,
};

const TABS = [
  {
    id: 'orders',
    label: 'Order Management',
    path: '/orders',
    icon: ShoppingCart,
    subtitle: 'View and manage all user package orders.',
    tableTitle: 'Orders',
  },
  {
    id: 'invoices',
    label: 'Invoice Management',
    path: '/orders/invoices',
    icon: FileText,
    subtitle: 'Access generated GST invoices and credit notes.',
    tableTitle: 'Invoices',
  },
  {
    id: 'refunds',
    label: 'Refund & Cancellation Management',
    path: '/orders/refunds',
    icon: RotateCcw,
    subtitle: 'Track refund requests, cancellations, and reversals.',
    tableTitle: 'Refund & Cancellation Requests',
  },
  {
    id: 'history',
    label: 'Order Status History',
    path: '/orders/history',
    icon: Clock,
    subtitle: 'Audit chronological payment and activation updates.',
    tableTitle: 'Order Status Logs',
  },
  {
    id: 'exceptions',
    label: 'Order Exceptions',
    path: '/orders/exceptions',
    icon: AlertTriangle,
    subtitle: 'Investigate failed transactions and pending verifications.',
    tableTitle: 'Flagged Orders',
  },
];

export default function OrderManagement({ defaultTab = 'orders' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    orders,
    packages,
    methods,
    stats,
    pagination,
    selectedOrder,
    loading,
    detailsLoading,
    downloadingInvoice,
    resendingInvoice,
    error,
  } = useSelector((state) => state.order);

  const resolveTabFromPath = (pathname) => {
    if (pathname.includes('/invoices')) return 'invoices';
    if (pathname.includes('/refunds')) return 'refunds';
    if (pathname.includes('/history')) return 'history';
    if (pathname.includes('/exceptions')) return 'exceptions';
    return defaultTab;
  };

  const [activeTab, setActiveTab] = useState(() => resolveTabFromPath(location.pathname));

  useEffect(() => {
    setActiveTab(resolveTabFromPath(location.pathname));
  }, [location.pathname, defaultTab]);

  const [draftFilters, setDraftFilters] = useState({
    search: '',
    packageId: 'all',
    status: 'all',
    paymentMethod: 'all',
    dateRange: DEFAULT_DATE_RANGE,
  });
  const [appliedFilters, setAppliedFilters] = useState(draftFilters);

  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [viewingInvoice, setViewingInvoice] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = (type, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  useEffect(() => {
    if (error) {
      showToast('error', error);
      dispatch(clearOrderError());
    }
  }, [error, dispatch]);

  // Fetch filtered/paginated orders & global KPIs whenever tab, filters, or pagination change
  useEffect(() => {
    dispatch(
      fetchOrdersList({
        tabMode: activeTab,
        ...appliedFilters,
        page,
        limit: pageSize,
      })
    );
  }, [dispatch, activeTab, appliedFilters, page, pageSize]);

  const currentTabConfig = TABS.find((t) => t.id === activeTab) || TABS[0];

  const handleFilterFieldChange = (field, value) => {
    setDraftFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
    setPage(1);
    setSelectedIds([]);
  };

  const handleResetFilters = () => {
    const reset = {
      search: '',
      packageId: 'all',
      status: 'all',
      paymentMethod: 'all',
      dateRange: DEFAULT_DATE_RANGE,
    };
    setDraftFilters(reset);
    setAppliedFilters(reset);
    setPage(1);
    setSelectedIds([]);
    showToast('info', 'Filters reset to All Time.');
  };

  const handleToggleSelect = (numericOrderId) => {
    setSelectedIds((prev) =>
      prev.includes(numericOrderId)
        ? prev.filter((id) => id !== numericOrderId)
        : [...prev, numericOrderId]
    );
  };

  const handleToggleSelectAll = () => {
    const pageIds = orders.map((r) => r.numericOrderId ?? r.id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleOpenOrderDetails = (orderRow) => {
    setViewingOrder(orderRow);
    const targetId = orderRow?.numericOrderId ?? orderRow?.id ?? orderRow?.orderId;
    if (targetId) {
      dispatch(fetchOrderDetails(targetId));
    }
  };

  const handleCloseOrderDetails = () => {
    setViewingOrder(null);
    dispatch(clearSelectedOrder());
  };

  const handleOpenInvoicePreview = (orderRow) => {
    setViewingInvoice(orderRow);
    const targetId = orderRow?.numericOrderId ?? orderRow?.id ?? orderRow?.orderId;
    if (targetId && selectedOrder?.numericOrderId !== orderRow?.numericOrderId) {
      dispatch(fetchOrderDetails(targetId));
    }
  };

  const handleDownloadInvoicePdf = async (orderRow) => {
    const res = await dispatch(
      downloadOrderInvoicePdf({
        numericOrderId: orderRow?.numericOrderId ?? orderRow?.id,
        orderId: orderRow?.orderId,
        invoiceNo: orderRow?.invoiceNo,
      })
    );
    if (downloadOrderInvoicePdf.fulfilled.match(res)) {
      showToast('success', `Downloaded invoice ${orderRow.invoiceNo || orderRow.orderId}.`);
    } else {
      showToast('error', res.payload || 'Invoice PDF does not exist at the configured path.');
    }
  };

  const handleResendInvoice = async (orderRow) => {
    const targetId = orderRow?.numericOrderId ?? orderRow?.id ?? orderRow?.orderId;
    if (!targetId) return;
    const res = await dispatch(resendOrderInvoiceEmail(targetId));
    if (resendOrderInvoiceEmail.fulfilled.match(res) && res.payload?.success) {
      showToast('success', res.payload.message || `Invoice resent to ${orderRow.email}.`);
    } else {
      showToast('error', res.payload || 'Unable to resend invoice email.');
    }
  };

  const handleExportAll = async () => {
    const res = await dispatch(
      exportOrdersCsv({
        tabMode: activeTab,
        ...appliedFilters,
        filename: `${activeTab}_export.csv`,
      })
    );
    if (exportOrdersCsv.fulfilled.match(res)) {
      showToast('success', 'Exported orders to CSV.');
    } else {
      showToast('error', res.payload || 'Failed to export orders.');
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedIds.length === 0) {
      showToast('info', 'Select at least one order to run a bulk action.');
      return;
    }

    if (action === 'mark_completed' || action === 'mark_failed') {
      const res = await dispatch(
        updateOrderStatusBulk({
          orderIds: selectedIds,
          action,
        })
      );
      if (updateOrderStatusBulk.fulfilled.match(res) && res.payload?.success) {
        showToast('success', res.payload.message || 'Orders updated.');
        setSelectedIds([]);
        dispatch(
          fetchOrdersList({
            tabMode: activeTab,
            ...appliedFilters,
            page,
            limit: pageSize,
          })
        );
      } else {
        showToast('error', res.payload || 'Failed to update selected orders.');
      }
      return;
    }

    if (action === 'generate_invoices') {
      const res = await dispatch(generateOrdersInvoices({ orderIds: selectedIds }));
      if (generateOrdersInvoices.fulfilled.match(res) && res.payload?.success) {
        showToast('success', res.payload.message || 'Invoices generated.');
        setSelectedIds([]);
        dispatch(
          fetchOrdersList({
            tabMode: activeTab,
            ...appliedFilters,
            page,
            limit: pageSize,
          })
        );
      } else {
        showToast('info', res.payload || 'Unable to generate invoices.');
      }
      return;
    }

    if (action === 'export_selected') {
      const res = await dispatch(
        exportOrdersCsv({
          tabMode: activeTab,
          orderIds: selectedIds,
          filename: 'selected_orders.csv',
        })
      );
      if (exportOrdersCsv.fulfilled.match(res)) {
        showToast('success', `Exported ${selectedIds.length} selected order(s).`);
      } else {
        showToast('error', res.payload || 'Failed to export selected orders.');
      }
    }
  };

  const modalOrder =
    selectedOrder && viewingOrder && selectedOrder.numericOrderId === viewingOrder.numericOrderId
      ? selectedOrder
      : viewingOrder;

  const modalInvoice =
    selectedOrder &&
    viewingInvoice &&
    selectedOrder.numericOrderId === viewingInvoice.numericOrderId
      ? selectedOrder
      : viewingInvoice;

  return (
    <div className="flex flex-col gap-4 sm:gap-5 animate-fade-in relative pb-1 sm:pb-2">
      {/* Toast Notification (Portaled above Header & Modals) */}
      {toast &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className={`fixed top-16 sm:top-[68px] left-4 right-4 sm:left-auto sm:right-5 z-[10050] flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border animate-slide-in-right max-w-md ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : toast.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-indigo-50 border-indigo-200 text-indigo-800'
            }`}
          >
            <div className="flex items-center gap-2 text-[12px] font-bold">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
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
          <Link to="/orders" className="hover:text-indigo-600 transition-colors cursor-pointer">
            Orders &amp; Invoices
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-indigo-600 font-bold">{currentTabConfig.label}</span>
        </nav>
      </div>

      {/* 5 Top Navigation Tab Cards */}
      <div className="overflow-x-auto no-scrollbar py-1.5 -my-1 px-0.5 -mx-0.5">
        <div className="grid grid-flow-col auto-cols-max lg:grid-flow-row lg:grid-cols-5 gap-2.5 min-w-max lg:min-w-0">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setPage(1);
                  setSelectedIds([]);
                  navigate(tab.path);
                }}
                className={`flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl border text-[11.5px] sm:text-[12px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap lg:whitespace-normal ${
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

      {/* Row 2: 5 Live DB Stat Cards */}
      <OrderStatsCards stats={stats} />

      {/* Row 3: Dynamic Filter Bar */}
      <OrderFiltersCard
        filters={draftFilters}
        packages={packages}
        methods={methods}
        onChange={handleFilterFieldChange}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />

      {/* Row 4: Dynamic Orders Table Card */}
      <OrdersTable
        sectionTitle={currentTabConfig.tableTitle}
        totalFilteredCount={pagination.total}
        rows={orders}
        loading={loading}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        onToggleSelectAll={handleToggleSelectAll}
        onExport={handleExportAll}
        onBulkAction={handleBulkAction}
        onViewOrder={handleOpenOrderDetails}
        onViewInvoice={handleOpenInvoicePreview}
        page={pagination.page || page}
        pageSize={pagination.limit || pageSize}
        onPageChange={setPage}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPage(1);
        }}
        activeTab={activeTab}
      />

      {/* Order Details Modal */}
      <OrderActionDetailsModal
        order={modalOrder}
        loading={detailsLoading}
        resendingInvoice={resendingInvoice}
        isOpen={Boolean(viewingOrder)}
        onClose={handleCloseOrderDetails}
        onViewInvoice={(order) => {
          setViewingOrder(null);
          handleOpenInvoicePreview(order);
        }}
        onResendInvoice={handleResendInvoice}
      />

      {/* Tax Invoice Preview Modal (Strictly path-based PDF downloads) */}
      <InvoicePreviewModal
        order={modalInvoice}
        downloading={downloadingInvoice}
        isOpen={Boolean(viewingInvoice)}
        onClose={() => setViewingInvoice(null)}
        onDownloadPdf={handleDownloadInvoicePdf}
      />
    </div>
  );
}
