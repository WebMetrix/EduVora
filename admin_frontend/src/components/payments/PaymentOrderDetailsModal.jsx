import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X, Eye, ShoppingCart, Calendar, User, Mail, Phone, MapPin,
  Layers, BookOpen, Headphones, CreditCard, Smartphone,
  Landmark, Wallet, FileText, Download, ShoppingBag, GitCommitHorizontal, Check, Clock
} from 'lucide-react';

const ORDER_STATUS_STYLES = {
  Completed: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', dot: 'bg-emerald-500' },
  Pending: { pill: 'bg-amber-50 text-amber-700 border-amber-200/70', dot: 'bg-amber-500' },
  Failed: { pill: 'bg-rose-50 text-rose-700 border-rose-200/70', dot: 'bg-rose-500' },
  Refunded: { pill: 'bg-sky-50 text-sky-700 border-sky-200/70', dot: 'bg-sky-500' },
};

const PAYMENT_STATUS_MAP = {
  Completed: 'Paid',
  Pending: 'Pending',
  Failed: 'Failed',
  Refunded: 'Refunded',
};

const PAYMENT_STATUS_STYLES = {
  Paid: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', dot: 'bg-emerald-500' },
  Pending: { pill: 'bg-amber-50 text-amber-700 border-amber-200/70', dot: 'bg-amber-500' },
  Failed: { pill: 'bg-rose-50 text-rose-700 border-rose-200/70', dot: 'bg-rose-500' },
  Refunded: { pill: 'bg-sky-50 text-sky-700 border-sky-200/70', dot: 'bg-sky-500' },
};

export default function PaymentOrderDetailsModal({
  order,
  loading = false,
  isOpen,
  onClose,
  onViewInvoice,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !order || typeof document === 'undefined') return null;

  const orderStatusCfg = ORDER_STATUS_STYLES[order.status] || ORDER_STATUS_STYLES.Pending;
  const paymentStatus = PAYMENT_STATUS_MAP[order.status] || 'Pending';
  const payStatusCfg = PAYMENT_STATUS_STYLES[paymentStatus] || PAYMENT_STATUS_STYLES.Pending;

  const PaymentIcon =
    order.paymentMethod === 'Net Banking'
      ? Landmark
      : order.paymentMethod === 'UPI'
      ? Smartphone
      : order.paymentMethod === 'Wallet'
      ? Wallet
      : order.paymentMethod === 'Not Selected'
      ? Clock
      : CreditCard;

  const totalNumeric = Number(order.amountNumeric || 0);
  const gstNumeric = Number(order.gstAmountNumeric || 0);
  const subTotalNumeric =
    typeof order.subTotalNumeric === 'number'
      ? order.subTotalNumeric
      : Number((totalNumeric - gstNumeric).toFixed(2));

  const timelineSteps = (() => {
    const dt = order.orderDate || '-';
    if (Array.isArray(order.trail) && order.trail.length > 0) {
      return [
        { label: 'Order Placed', time: dt, state: 'done' },
        ...order.trail.map((t) => ({
          label: t.comments || `Status -> ${t.nextStatusId}`,
          time: `${t.modifiedDate} • ${t.changedBy}`,
          state:
            t.nextStatusId === 4
              ? 'refunded'
              : t.nextStatusId === 3
              ? 'failed'
              : t.nextStatusId === 2
              ? 'done'
              : 'pending',
        })),
      ];
    }
    if (order.status === 'Pending') {
      return [
        { label: 'Order Placed', time: dt, state: 'done' },
        { label: 'Payment Verification', time: 'Awaiting Gateway Callback', state: 'pending' },
        { label: 'Order Confirmation', time: 'Pending', state: 'idle' },
        { label: 'Content Access', time: 'Pending', state: 'idle' },
      ];
    }
    if (order.status === 'Failed') {
      return [
        { label: 'Order Placed', time: dt, state: 'done' },
        { label: 'Payment Failed', time: dt, state: 'failed' },
        { label: 'Content Access', time: 'Not Granted', state: 'idle' },
      ];
    }
    if (order.status === 'Refunded') {
      return [
        { label: 'Order Placed', time: dt, state: 'done' },
        { label: 'Payment Completed', time: dt, state: 'done' },
        { label: 'Order Refunded & Cancelled', time: dt, state: 'refunded' },
      ];
    }
    return [
      { label: 'Order Placed', time: dt, state: 'done' },
      { label: 'Payment Completed', time: dt, state: 'done' },
      { label: order.hasInvoice ? `Invoice (${order.invoiceNo})` : 'Order Confirmed', time: order.invoiceDate || dt, state: 'done' },
      { label: order.hasActivePackageAccess ? 'Package Access Active' : 'Package Provisioned', time: dt, state: 'done' },
    ];
  })();

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="w-full h-[92vh] sm:h-[86vh] sm:max-h-[86vh] sm:max-w-[860px] lg:max-w-[920px] bg-white rounded-t-3xl sm:rounded-[22px] flex flex-col shadow-2xl relative mt-auto sm:mt-0 overflow-hidden modal-slide-up sm:modal-fade-in z-10 border border-slate-200/90">
        <div
          onClick={onClose}
          className="w-full flex justify-center pt-2.5 pb-1 sm:hidden bg-white shrink-0 cursor-pointer"
        >
          <div className="w-10 h-1 bg-slate-200 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-2.5 sm:py-3 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100/80 flex items-center justify-center text-indigo-600 shrink-0">
              <Eye className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[14.5px] sm:text-[16px] font-black text-indigo-700 leading-tight truncate">
                Order Details
              </h2>
              <p className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium truncate">
                Database order, customer, package entitlement, payment and invoice record.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700 cursor-pointer shrink-0"
            aria-label="Close Order Details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-3 custom-scrollbar bg-slate-50/40">
          <div className="rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/35 border border-slate-200/80 p-3 sm:p-3.5 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 items-center">
              <div className="col-span-2 sm:col-span-1 flex items-center gap-2.5 bg-indigo-50/60 border border-indigo-100 rounded-xl px-2.5 py-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold text-slate-500">Order ID</span>
                  <span className="block text-[11.5px] font-black text-indigo-700 truncate">
                    {order.orderId}
                  </span>
                </div>
              </div>

              <div className="lg:border-l lg:border-slate-100 lg:pl-3">
                <span className="block text-[10px] font-semibold text-slate-400">Order Date</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-[11.5px] font-bold text-slate-800">{order.orderDate}</span>
                </div>
              </div>

              <div className="lg:border-l lg:border-slate-100 lg:pl-3">
                <span className="block text-[10px] font-semibold text-slate-400 mb-1">Order Status</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${orderStatusCfg.pill}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${orderStatusCfg.dot}`} />
                  {order.status}
                </span>
              </div>

              <div className="lg:border-l lg:border-slate-100 lg:pl-3">
                <span className="block text-[10px] font-semibold text-slate-400 mb-1">Payment Status</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${payStatusCfg.pill}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${payStatusCfg.dot}`} />
                  {paymentStatus}
                </span>
              </div>

              <div className="lg:border-l lg:border-slate-100 lg:pl-3">
                <span className="block text-[10px] font-semibold text-slate-400">Total Amount</span>
                <span className="block text-[16px] sm:text-[17px] font-black text-slate-900 mt-0.5">
                  ₹{order.amount}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-stretch">
            <div className="md:col-span-4 rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-2 text-[11.5px] text-slate-600">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 mb-1">
                <User className="w-4 h-4 text-indigo-600 shrink-0" />
                <h3 className="text-[13px] font-black text-indigo-700">Customer Information</h3>
              </div>

              <div className="flex items-center gap-2.5 py-1">
                <img
                  src={order.avatar}
                  alt={order.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      order.name || 'User'
                    )}&background=eef2ff&color=4f46e5`;
                  }}
                  className="w-10 h-10 rounded-full object-cover border border-indigo-100 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-[13px] font-black text-slate-900 truncate">{order.name}</p>
                  <p className="text-[10.5px] font-bold text-slate-400">{order.userId}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 min-w-0">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate font-medium">{order.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-medium">{order.mobile}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate font-medium">
                  {loading ? 'Loading...' : order.location || '-'}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-100 flex justify-between text-[11px]">
                <span className="text-slate-400 font-medium">Registered On</span>
                <span className="font-bold text-slate-700">{order.registeredOn || '-'}</span>
              </div>
            </div>

            <div className="md:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Layers className="w-4 h-4 text-indigo-600 shrink-0" />
                <h3 className="text-[13px] font-black text-indigo-700">Package &amp; Access</h3>
              </div>

              <div className="rounded-xl bg-slate-50/70 border border-slate-100 p-2.5 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-200/80 flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-black text-slate-900 truncate">{order.package}</p>
                    <p className="text-[10.5px] font-medium text-slate-500 truncate">
                      {loading ? 'Loading package details...' : order.packageDescription || 'Digital learning package'}
                    </p>
                  </div>
                </div>
                <span className="text-[14px] font-black text-slate-900 shrink-0">₹{order.amount}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 px-2.5 py-2">
                  <span className="text-[10px] text-slate-400 font-semibold block">Courses</span>
                  <span className="font-black text-slate-800">
                    {typeof order.totalCourses === 'number' ? order.totalCourses : '-'}
                  </span>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 px-2.5 py-2">
                  <span className="text-[10px] text-slate-400 font-semibold block">EBooks</span>
                  <span className="font-black text-slate-800 flex items-center gap-1">
                    <BookOpen className="w-3 h-3 text-indigo-500" />
                    {typeof order.totalEBooks === 'number' ? order.totalEBooks : '-'}
                  </span>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 px-2.5 py-2">
                  <span className="text-[10px] text-slate-400 font-semibold block">Audio Tracks</span>
                  <span className="font-black text-slate-800 flex items-center gap-1">
                    <Headphones className="w-3 h-3 text-indigo-500" />
                    {typeof order.totalAudio === 'number' ? order.totalAudio : '-'}
                  </span>
                </div>
              </div>

              <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[11.5px]">
                <span className="text-slate-500 font-medium">Entitlement (Tb_UserPackage)</span>
                <span className="font-bold text-slate-800">
                  {order.hasActivePackageAccess ? 'Active' : 'Inactive / Pending'}
                </span>
              </div>
            </div>

            <div className="md:col-span-3 rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-2 text-[11.5px]">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <CreditCard className="w-4 h-4 text-indigo-600 shrink-0" />
                <h3 className="text-[13px] font-black text-indigo-700">Payment Summary</h3>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Method</span>
                <span className="font-bold text-slate-800 inline-flex items-center gap-1">
                  <PaymentIcon className="w-3.5 h-3.5 text-indigo-500" />
                  {order.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Gateway</span>
                <span className="font-bold text-slate-800">{order.gateway || 'Razorpay'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Txn ID</span>
                <span className="font-bold text-slate-800 truncate max-w-[135px]">
                  {order.txnId || <span className="italic text-slate-400 font-semibold">Not generated yet</span>}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">SubTotal</span>
                <span className="font-bold text-slate-800">₹{subTotalNumeric.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">GST</span>
                <span className="font-bold text-slate-800">₹{gstNumeric.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between gap-2 pt-1.5 border-t border-slate-100">
                <span className="font-bold text-slate-700">Total</span>
                <span className="font-black text-slate-900">₹{order.amount}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                <h3 className="text-[13px] font-black text-indigo-700">Invoice Record</h3>
              </div>

              <div className="text-[11.5px] space-y-1.5">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Invoice Number</span>
                  <span className="font-bold text-slate-800">
                    {order.hasInvoice ? order.invoiceNo : 'Not Generated'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Invoice Date</span>
                  <span className="font-bold text-slate-800">{order.invoiceDate || '-'}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={!order.hasInvoice}
                onClick={() => onViewInvoice?.(order)}
                className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 text-white text-[11.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{order.hasInvoice ? 'View / Download Invoice' : 'Invoice Unavailable'}</span>
              </button>
            </div>

            <div className="md:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <GitCommitHorizontal className="w-4 h-4 text-indigo-600 shrink-0" />
                <h3 className="text-[13px] font-black text-indigo-700">Order &amp; Status Timeline</h3>
              </div>

              <div className="space-y-2.5 pl-4 relative">
                <div className="absolute left-[6px] top-2 bottom-2 w-px bg-slate-200" />
                {timelineSteps.map((step, idx) => (
                  <div key={idx} className="relative flex items-start gap-2 text-[11.5px]">
                    <span
                      className={`absolute -left-[16px] top-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center ring-2 ring-white ${
                        step.state === 'done'
                          ? 'bg-emerald-500 text-white'
                          : step.state === 'pending'
                          ? 'bg-amber-500 text-white'
                          : step.state === 'failed'
                          ? 'bg-rose-500 text-white'
                          : step.state === 'refunded'
                          ? 'bg-sky-500 text-white'
                          : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      <Check className="w-2 h-2 stroke-[3]" />
                    </span>
                    <div className="min-w-0 leading-tight">
                      <p className="font-bold text-slate-800">{step.label}</p>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">{step.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-2.5 sm:py-3 border-t border-slate-100 bg-white flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
