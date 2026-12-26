import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingBag, X, FileText, Check, Clock, IndianRupee,
  Search, ChevronDown, ChevronLeft, ChevronRight,
  Download, Eye, CreditCard, Wallet, RotateCcw
} from 'lucide-react';
import OrderStatusDetailsModal from './OrderStatusDetailsModal';
import DateRangePicker from '../common/DateRangePicker';
import { DashboardAvatar, DynamicPackageBadge } from './DashboardAvatar';
import { fetchDashboardOrdersModal } from '../../redux/slices/dashboardSlice';

export default function OrderStatusModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const { records: orders, total: totalFilteredCount, summary, loading } = useSelector(
    (state) => state.dashboard.ordersModal
  );
  const packages = useSelector((state) => state.dashboard.lookups?.packages || []);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [paymentFilter, setPaymentFilter] = useState('Payment Status');
  const [packageFilter, setPackageFilter] = useState('all');
  const [dateRangeFilter, setDateRangeFilter] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const itemsPerPage = 10;

  useEffect(() => {
    if (isOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.paddingRight = '';
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.paddingRight = '';
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (selectedOrder) {
          setSelectedOrder(null);
        } else {
          onClose();
        }
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedOrder, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      dispatch(
        fetchDashboardOrdersModal({
          search: searchQuery,
          status: statusFilter,
          paymentStatus: paymentFilter,
          packageId: packageFilter,
          dateRange: dateRangeFilter,
          page: currentPage,
          limit: itemsPerPage,
        })
      );
    }, 180);
    return () => clearTimeout(timer);
  }, [isOpen, searchQuery, statusFilter, paymentFilter, packageFilter, dateRangeFilter, currentPage, dispatch]);

  const filteredOrders = orders;
  const totalOrdersCount = totalFilteredCount;
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / itemsPerPage));
  const currentRecords = orders;
  const pageNumbers = useMemo(
    () => Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1),
    [totalPages]
  );

  const summaryDenom = summary.total > 0 ? summary.total : 1;
  const pctCompleted = summary.total > 0 ? Math.round((summary.completed * 100) / summaryDenom) : 0;
  const pctPending = summary.total > 0 ? Math.round((summary.pending * 100) / summaryDenom) : 0;
  const pctCancelled = summary.total > 0 ? Math.round(((summary.failed + summary.refunded) * 100) / summaryDenom) : 0;
  const totalOrderAmountVisible = Number(summary.totalAmount || 0);

  const handleReset = () => {
    setSearchQuery('');
    setStatusFilter('All Status');
    setPaymentFilter('Payment Status');
    setPackageFilter('all');
    setDateRangeFilter(null);
    setCurrentPage(1);
  };

  const handleExport = () => {
    setIsExporting(true);
    const headers = ['#', 'Order ID', 'Customer Name', 'Email', 'Package', 'Amount', 'Payment Method', 'Order Date', 'Status', 'Payment Status'];
    const rows = filteredOrders.map((o, i) => [
      i + 1,
      o.orderId,
      `"${o.name}"`,
      o.email,
      `"${o.package}"`,
      o.amount,
      o.paymentMethod,
      `"${o.orderDate}"`,
      o.status,
      o.paymentStatus
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `order_status_records_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setIsExporting(false), 600);
  };

  if (!isOpen) return null;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200/60 whitespace-nowrap">
            Completed
          </span>
        );
      case 'Processing':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-amber-50 text-amber-600 border border-amber-200/60 whitespace-nowrap">
            Processing
          </span>
        );
      case 'Cancelled':
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-rose-50 text-rose-600 border border-rose-200/60 whitespace-nowrap">
            Cancelled
          </span>
        );
    }
  };

  const getPaymentBadge = (status) => {
    switch (status) {
      case 'Paid':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200/60 whitespace-nowrap">
            Paid
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-amber-50 text-amber-600 border border-amber-200/60 whitespace-nowrap">
            Pending
          </span>
        );
      case 'Refunded':
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-bold bg-rose-50 text-rose-600 border border-rose-200/60 whitespace-nowrap">
            Refunded
          </span>
        );
    }
  };

  const getPackageBadge = (pkg) => <DynamicPackageBadge pkg={pkg} />;

  const renderDateTime = (dateTimeStr) => {
    if (!dateTimeStr || dateTimeStr === '-') {
      return <span className="text-slate-400 font-medium">-</span>;
    }
    const parts = dateTimeStr.split(', ');
    if (parts.length === 2) {
      return (
        <div className="flex flex-col leading-tight">
          <span className="font-semibold text-slate-700 text-[11.5px] whitespace-nowrap">{parts[0]}</span>
          <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap mt-0.5">{parts[1]}</span>
        </div>
      );
    }
    return <span className="font-medium text-slate-600 text-[11.5px] whitespace-nowrap">{dateTimeStr}</span>;
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="w-full h-[90vh] md:h-[620px] lg:h-[670px] md:max-h-[92vh] md:max-w-5xl bg-white rounded-t-3xl md:rounded-[24px] flex flex-col shadow-2xl relative mt-auto md:mt-0 overflow-hidden modal-slide-up md:modal-fade-in">
        {/* Mobile Drag Handle Bar */}
        <div onClick={onClose} className="w-full flex justify-center pt-3 pb-1 md:hidden bg-white shrink-0 cursor-pointer">
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* Compact Header */}
        <div className="flex items-center justify-between px-4 md:px-5 py-2 md:py-2.5 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-100/80 flex items-center justify-center text-indigo-600 shrink-0">
              <ShoppingBag className="w-3.5 h-3.5 text-indigo-600" />
            </div>
            <h2 className="text-[14.5px] md:text-[15px] font-bold text-slate-900">
              Order Status
            </h2>
            <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
              • View and manage product orders of all users.
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700 cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Container */}
        <div className="flex-1 min-h-0 flex flex-col p-3 md:p-4 gap-2.5 sm:gap-3 bg-white overflow-hidden">
          {/* Top 5 Metric Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 md:gap-2.5 shrink-0">
            {/* Card 1: Total Orders */}
            <div className="relative overflow-hidden rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/40 backdrop-blur-xl border border-indigo-100/70 p-2.5 md:p-3 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.15)] hover:border-indigo-300 hover:-translate-y-0.5 md:hover:-translate-y-1 transition-all duration-300 group flex items-center gap-2.5">
              <div className="absolute top-0 right-0 w-28 h-28 bg-indigo-400/10 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
              <div className="relative z-10 w-8 h-8 md:w-9 md:h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <FileText className="w-4 h-4 md:w-4.5 md:h-4.5" />
              </div>
              <div className="relative z-10 min-w-0">
                <span className="block text-[10px] md:text-[10.5px] font-semibold text-slate-500 group-hover:text-slate-700 transition-colors truncate">
                  Total Orders
                </span>
                <span className="text-[17px] md:text-[18px] font-black text-slate-900 group-hover:text-indigo-950 transition-colors leading-tight">
                  {summary.total}
                </span>
              </div>
            </div>

            {/* Card 2: Completed */}
            <div className="relative overflow-hidden rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-emerald-50/40 backdrop-blur-xl border border-emerald-100/70 p-2.5 md:p-3 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(16,185,129,0.15)] hover:border-emerald-300 hover:-translate-y-0.5 md:hover:-translate-y-1 transition-all duration-300 group flex items-center gap-2.5">
              <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-400/15 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
              <div className="relative z-10 w-7 h-7 md:w-8 md:h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <Check className="w-3.5 h-3.5 md:w-4 md:h-4 stroke-[3]" />
              </div>
              <div className="relative z-10 min-w-0">
                <span className="block text-[10px] md:text-[10.5px] font-semibold text-slate-500 group-hover:text-slate-700 transition-colors truncate">
                  Completed
                </span>
                <span className="text-[17px] md:text-[18px] font-black text-slate-900 group-hover:text-emerald-950 transition-colors leading-tight">
                  {summary.completed}
                </span>
              </div>
              <span className="relative z-10 ml-auto text-[11px] md:text-[11.5px] font-bold text-slate-400 group-hover:text-emerald-600 transition-colors">
                {pctCompleted}%
              </span>
            </div>

            {/* Card 3: Pending */}
            <div className="relative overflow-hidden rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-amber-50/40 backdrop-blur-xl border border-amber-100/70 p-2.5 md:p-3 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(245,158,11,0.15)] hover:border-amber-300 hover:-translate-y-0.5 md:hover:-translate-y-1 transition-all duration-300 group flex items-center gap-2.5">
              <div className="absolute top-0 right-0 w-28 h-28 bg-amber-400/15 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
              <div className="relative z-10 w-7 h-7 md:w-8 md:h-8 rounded-full bg-amber-400 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <Clock className="w-3.5 h-3.5 md:w-4 md:h-4 stroke-[2.5]" />
              </div>
              <div className="relative z-10 min-w-0">
                <span className="block text-[10px] md:text-[10.5px] font-semibold text-slate-500 group-hover:text-slate-700 transition-colors truncate">
                  Pending
                </span>
                <span className="text-[17px] md:text-[18px] font-black text-slate-900 group-hover:text-amber-950 transition-colors leading-tight">
                  {summary.pending}
                </span>
              </div>
              <span className="relative z-10 ml-auto text-[11px] md:text-[11.5px] font-bold text-slate-400 group-hover:text-amber-600 transition-colors">
                {pctPending}%
              </span>
            </div>

            {/* Card 4: Failed / Cancelled */}
            <div className="relative overflow-hidden rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-rose-50/40 backdrop-blur-xl border border-rose-100/70 p-2.5 md:p-3 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(244,63,94,0.15)] hover:border-rose-300 hover:-translate-y-0.5 md:hover:-translate-y-1 transition-all duration-300 group flex items-center gap-2.5">
              <div className="absolute top-0 right-0 w-28 h-28 bg-rose-400/15 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
              <div className="relative z-10 w-7 h-7 md:w-8 md:h-8 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <X className="w-3.5 h-3.5 md:w-4 md:h-4 stroke-[3]" />
              </div>
              <div className="relative z-10 min-w-0">
                <span className="block text-[10px] md:text-[10.5px] font-semibold text-slate-500 group-hover:text-slate-700 transition-colors truncate">
                  Failed / Cancelled
                </span>
                <span className="text-[17px] md:text-[18px] font-black text-slate-900 group-hover:text-rose-950 transition-colors leading-tight">
                  {summary.failed + summary.refunded}
                </span>
              </div>
              <span className="relative z-10 ml-auto text-[11px] md:text-[11.5px] font-bold text-slate-400 group-hover:text-rose-600 transition-colors">
                {pctCancelled}%
              </span>
            </div>

            {/* Card 5: Total Order Amount */}
            <div className="relative overflow-hidden rounded-xl md:rounded-2xl bg-linear-to-br from-white/95 to-blue-50/40 backdrop-blur-xl border border-blue-100/70 p-2.5 md:p-3 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(59,130,246,0.15)] hover:border-blue-300 hover:-translate-y-0.5 md:hover:-translate-y-1 transition-all duration-300 group flex items-center gap-2.5 col-span-2 sm:col-span-1">
              <div className="absolute top-0 right-0 w-28 h-28 bg-blue-400/15 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover:scale-125 transition-transform duration-700" />
              <div className="relative z-10 w-7 h-7 md:w-8 md:h-8 rounded-full bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <IndianRupee className="w-3.5 h-3.5 md:w-4 md:h-4 stroke-[2.5]" />
              </div>
              <div className="relative z-10 min-w-0">
                <span className="block text-[10px] md:text-[10.5px] font-semibold text-slate-500 group-hover:text-slate-700 transition-colors truncate">
                  Total Order Amount
                </span>
                <span className="text-[15px] md:text-[16.5px] font-black text-slate-900 group-hover:text-blue-950 transition-colors leading-tight whitespace-nowrap">
                  ₹ {Math.round(totalOrderAmountVisible).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Filters & Actions Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 pt-0.5 shrink-0">
            {/* Search Input */}
            <div className="flex-1 min-w-[180px] lg:max-w-[290px]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by Order ID, User ID, name or package..."
                  className="w-full pl-8 pr-3 py-1.5 md:py-2 bg-white border border-slate-200 rounded-xl text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all shadow-2xs"
                />
              </div>
            </div>

            {/* Filter Dropdowns and Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Order Status */}
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 md:py-2 pr-6 text-[11.5px] md:text-[12px] font-semibold text-slate-700 hover:border-slate-300 focus:outline-none focus:border-indigo-500 transition-colors shadow-2xs cursor-pointer"
                >
                  <option value="All Status">All Status</option>
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Payment Status */}
              <div className="relative">
                <select
                  value={paymentFilter}
                  onChange={(e) => {
                    setPaymentFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 md:py-2 pr-6 text-[11.5px] md:text-[12px] font-semibold text-slate-700 hover:border-slate-300 focus:outline-none focus:border-indigo-500 transition-colors shadow-2xs cursor-pointer"
                >
                  <option value="Payment Status">Payment Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                  <option value="Refunded">Refunded</option>
                </select>
                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Package Filter */}
              <div className="relative">
                <select
                  value={packageFilter}
                  onChange={(e) => {
                    setPackageFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 md:py-2 pr-6 text-[11.5px] md:text-[12px] font-semibold text-slate-700 hover:border-slate-300 focus:outline-none focus:border-indigo-500 transition-colors shadow-2xs cursor-pointer"
                >
                  <option value="all">All Packages</option>
                  {packages.map((p) => (
                    <option key={p.packageId} value={p.packageId}>
                      {p.packageName}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Date Filter */}
              <DateRangePicker
                variant="modal"
                value={dateRangeFilter}
                onChange={(val) => {
                  setDateRangeFilter(val);
                  setCurrentPage(1);
                }}
                placeholder="Select date range"
              />

              {/* Reset Button */}
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 md:py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11.5px] md:text-[12px] font-bold rounded-xl transition-colors shadow-2xs cursor-pointer whitespace-nowrap"
              >
                Reset
              </button>

              {/* Export Button */}
              <button
                type="button"
                onClick={handleExport}
                disabled={isExporting}
                className="px-3 py-1.5 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-[11.5px] md:text-[12px] font-bold rounded-xl transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExporting ? 'Exporting...' : 'Export'}</span>
              </button>
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:flex flex-col flex-1 min-h-0 border border-slate-200/80 rounded-xl overflow-hidden shadow-2xs bg-white">
            {/* Fixed Header */}
            <div className="bg-slate-50/95 border-b border-slate-200/80 shrink-0 pr-[6px]">
              <table className="w-full table-fixed text-left border-collapse">
                <colgroup>
                  <col style={{ width: '34px' }} />
                  <col style={{ width: '95px' }} />
                  <col style={{ width: '155px' }} />
                  <col style={{ width: '110px' }} />
                  <col style={{ width: '85px' }} />
                  <col style={{ width: '90px' }} />
                  <col style={{ width: '90px' }} />
                  <col style={{ width: '80px' }} />
                  <col style={{ width: '80px' }} />
                  <col style={{ width: '65px' }} />
                </colgroup>
                <thead>
                  <tr className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-2.5 px-2 text-center">#</th>
                    <th className="py-2.5 px-2">Order ID</th>
                    <th className="py-2.5 px-2">User Details</th>
                    <th className="py-2.5 px-2">
                      <span className="block whitespace-nowrap leading-tight">Package /</span>
                      <span className="block whitespace-nowrap leading-tight">Product</span>
                    </th>
                    <th className="py-2.5 px-2">
                      <span className="block whitespace-nowrap leading-tight">Order</span>
                      <span className="block whitespace-nowrap leading-tight">Amount</span>
                    </th>
                    <th className="py-2.5 px-2">
                      <span className="block whitespace-nowrap leading-tight">Payment</span>
                      <span className="block whitespace-nowrap leading-tight">Method</span>
                    </th>
                    <th className="py-2.5 px-2">
                      <span className="block whitespace-nowrap leading-tight">Order</span>
                      <span className="block whitespace-nowrap leading-tight">Date</span>
                    </th>
                    <th className="py-2.5 px-2">Status</th>
                    <th className="py-2.5 px-2">
                      <span className="block whitespace-nowrap leading-tight">Payment</span>
                      <span className="block whitespace-nowrap leading-tight">Status</span>
                    </th>
                    <th className="py-2.5 px-2 text-center">Actions</th>
                  </tr>
                </thead>
              </table>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden custom-scrollbar">
              <table className="w-full table-fixed text-left border-collapse text-[12px]">
                <colgroup>
                  <col style={{ width: '34px' }} />
                  <col style={{ width: '95px' }} />
                  <col style={{ width: '155px' }} />
                  <col style={{ width: '110px' }} />
                  <col style={{ width: '85px' }} />
                  <col style={{ width: '90px' }} />
                  <col style={{ width: '90px' }} />
                  <col style={{ width: '80px' }} />
                  <col style={{ width: '80px' }} />
                  <col style={{ width: '65px' }} />
                </colgroup>
                <tbody className="divide-y divide-indigo-100/30">
                  {loading && currentRecords.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="py-10 text-center text-slate-400 font-medium">
                        Loading orders...
                      </td>
                    </tr>
                  ) : currentRecords.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="py-10 text-center text-slate-400 font-medium">
                        No orders found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    currentRecords.map((item, idx) => (
                      <tr
                        key={item.numericOrderId || item.id}
                        className="group border-b border-indigo-100/30 hover:bg-white hover:shadow-md hover:-translate-y-0.5 hover:z-10 relative transition-all duration-300 cursor-pointer"
                      >
                        <td className="py-2.5 px-2 text-center text-slate-400 font-semibold text-[11px] rounded-l-xl">
                          {(currentPage - 1) * itemsPerPage + idx + 1}
                        </td>
                        <td className="py-2.5 px-2 font-bold text-slate-800 group-hover:text-indigo-600 transition-colors whitespace-nowrap truncate">
                          {item.orderId}
                        </td>
                        <td className="py-2.5 px-2 min-w-0">
                          <div className="flex items-center gap-2">
                            <DashboardAvatar src={item.avatar} name={item.name} />
                            <div className="flex flex-col min-w-0">
                              <span className="font-bold text-slate-900 group-hover:text-indigo-950 transition-colors leading-tight truncate">
                                {item.name}
                              </span>
                              <span className="text-[10.5px] font-medium text-slate-400 leading-tight truncate">
                                {item.email}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          {getPackageBadge(item.package)}
                        </td>
                        <td className="py-2.5 px-2 font-bold text-slate-800 whitespace-nowrap">
                          {item.amount}
                        </td>
                        <td className="py-2.5 px-2 font-medium text-slate-700 whitespace-nowrap">
                          {item.paymentMethod}
                        </td>
                        <td className="py-2.5 px-2">
                          {renderDateTime(item.orderDate)}
                        </td>
                        <td className="py-2.5 px-2">
                          <span className="inline-block transition-transform duration-300 group-hover:scale-105 shadow-2xs">
                            {getStatusBadge(item.status)}
                          </span>
                        </td>
                        <td className="py-2.5 px-2">
                          <span className="inline-block transition-transform duration-300 group-hover:scale-105 shadow-2xs">
                            {getPaymentBadge(item.paymentStatus)}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-center rounded-r-xl">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(item)}
                            className="p-1 rounded-lg text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 transition-all duration-300 group-hover:scale-110 cursor-pointer"
                            title="View Order Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden flex-1 min-h-0 overflow-y-auto custom-scrollbar flex flex-col gap-2.5 pr-0.5">
            {currentRecords.length === 0 ? (
              <div className="py-8 text-center text-slate-400 font-medium bg-white rounded-xl border border-slate-200">
                No orders found.
              </div>
            ) : (
              currentRecords.map((item) => (
                <div
                  key={item.id}
                  className="group p-3 sm:p-4 flex flex-col gap-2.5 bg-white/60 border border-indigo-100/50 rounded-2xl hover:bg-white hover:shadow-lg hover:border-indigo-300 hover:-translate-y-1 transition-all duration-300 cursor-pointer relative z-10"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <DashboardAvatar src={item.avatar} name={item.name} />
                      <div className="flex flex-col min-w-0">
                        <span className="text-[12.5px] font-bold text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight truncate">
                          {item.name}
                        </span>
                        <span className="text-[10.5px] font-semibold text-slate-400">
                          {item.orderId}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center gap-1.5">
                      <span className="inline-block transition-transform duration-300 group-hover:scale-105 shadow-2xs">
                        {getStatusBadge(item.status)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(item)}
                        className="p-1 rounded-lg text-indigo-600 hover:bg-indigo-50 transition-transform duration-300 group-hover:scale-110 cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[9.5px] font-bold uppercase">Package</span>
                      <div className="mt-0.5">{getPackageBadge(item.package)}</div>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9.5px] font-bold uppercase">Amount & Method</span>
                      <span className="font-bold text-slate-800">{item.amount}</span>
                      <span className="text-slate-400 text-[10px] ml-1">({item.paymentMethod})</span>
                    </div>
                  </div>

                  <div className="text-[10.5px] text-slate-500 bg-slate-50 rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                    <span>Payment: {getPaymentBadge(item.paymentStatus)}</span>
                    <span>{item.orderDate}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer: Pagination */}
        <div className="px-4 md:px-5 py-2.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white shrink-0">
          <span className="text-[11.5px] font-semibold text-slate-500">
            Showing {filteredOrders.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to{' '}
            {Math.min(currentPage * itemsPerPage, totalOrdersCount)} of {totalOrdersCount} orders
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-7 h-7 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {pageNumbers.map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`w-7 h-7 rounded-lg text-[11.5px] font-bold flex items-center justify-center transition-all cursor-pointer ${
                  currentPage === pageNum
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {pageNum}
              </button>
            ))}

            {totalPages > 5 && (
              <>
                <span className="px-1 text-slate-400 text-xs">...</span>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  className={`w-7 h-7 rounded-lg text-[11.5px] font-bold flex items-center justify-center transition-all cursor-pointer ${
                    currentPage === totalPages
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-7 h-7 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Nested Order Detail Dialog (View All -> Actions Click Window) */}
      <OrderStatusDetailsModal
        order={selectedOrder}
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />
    </div>,
    document.body
  );
}
