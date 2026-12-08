import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertCircle, Plus } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

export function InitiateRefundModal({
  isOpen,
  saving = false,
  methods = [],
  eligiblePayments = [],
  onClose,
  onCreateRefund,
}) {
  const [selectedPaymentId, setSelectedPaymentId] = useState('');
  const [orderId, setOrderId] = useState('');
  const [txnId, setTxnId] = useState('');
  const [refundMethod, setRefundMethod] = useState('Original Method');
  const [reason, setReason] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');

  const availableMethods = (methods || []).filter((m) => m !== 'Not Selected');
  const firstEligible = eligiblePayments?.[0] || null;
  const orderPlaceholder = firstEligible?.orderId ? `e.g. ${firstEligible.orderId}` : 'Enter Order ID';
  const txnPlaceholder = firstEligible?.txnId ? `e.g. ${firstEligible.txnId}` : 'Enter Transaction ID';

  const handleSelectEligiblePayment = (val) => {
    setSelectedPaymentId(val);
    if (!val) return;
    const found = (eligiblePayments || []).find((p) => String(p.paymentId) === String(val));
    if (found) {
      setOrderId(found.orderId || '');
      setTxnId(found.txnId || '');
      if (found.paymentMethod && availableMethods.includes(found.paymentMethod)) {
        setRefundMethod(found.paymentMethod);
      } else {
        setRefundMethod('Original Method');
      }
      if (error) setError('');
    }
  };

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEsc);
      setError('');
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((!orderId.trim() && !txnId.trim()) || !reason.trim()) {
      setError('Enter Order Number or Transaction ID along with Refund Reason.');
      return;
    }
    setError('');
    const result = await onCreateRefund?.({
      paymentId: selectedPaymentId ? Number(selectedPaymentId) : undefined,
      orderId: orderId.trim(),
      txnId: txnId.trim(),
      refundMethod,
      reason: reason.trim(),
      remarks: remarks.trim(),
    });
    if (result?.ok) {
      setSelectedPaymentId('');
      setOrderId('');
      setTxnId('');
      setReason('');
      setRemarks('');
    } else if (result?.error) {
      setError(result.error);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="fixed inset-0" onClick={onClose} />

      <form
        onSubmit={handleSubmit}
        className="w-full max-h-[92vh] sm:max-w-[520px] bg-white rounded-t-3xl sm:rounded-[22px] flex flex-col shadow-2xl relative mt-auto sm:mt-0 overflow-hidden modal-slide-up sm:modal-fade-in z-10 border border-slate-200/90"
      >
        <div
          onClick={onClose}
          className="w-full flex justify-center pt-2.5 pb-1 sm:hidden bg-white shrink-0 cursor-pointer"
        >
          <div className="w-10 h-1 bg-slate-200 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Plus className="w-4 h-4" />
            </div>
            <h2 className="text-[14.5px] sm:text-[15.5px] font-black text-indigo-700">
              Initiate Refund Request
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-slate-50/40 text-[12px]">
          {eligiblePayments.length > 0 && (
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Select Eligible Paid Payment (Optional)
              </label>
              <CustomSelect
                options={[
                  { label: '-- Enter manually or select paid order --', value: '' },
                  ...eligiblePayments.map((p) => ({
                    label: `${p.orderId} • ${p.name} • ₹${p.amount}`,
                    value: String(p.paymentId),
                  })),
                ]}
                value={selectedPaymentId}
                onChange={handleSelectEligiblePayment}
                buttonClassName="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between"
                textClassName="text-[12px] font-bold text-slate-800 truncate"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Order ID</label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => {
                  setOrderId(e.target.value);
                  setSelectedPaymentId('');
                  if (error) setError('');
                }}
                placeholder={orderPlaceholder}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Transaction ID
              </label>
              <input
                type="text"
                value={txnId}
                onChange={(e) => {
                  setTxnId(e.target.value);
                  setSelectedPaymentId('');
                  if (error) setError('');
                }}
                placeholder={txnPlaceholder}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Refund Method
            </label>
            <CustomSelect
              options={[
                { label: 'Original Method', value: 'Original Method' },
                ...(methods || [])
                  .filter((m) => m !== 'Not Selected')
                  .map((m) => ({ label: m, value: m })),
              ]}
              value={refundMethod}
              onChange={setRefundMethod}
              buttonClassName="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between"
              textClassName="text-[12px] font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Reason for Refund <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError('');
              }}
              rows={2}
              placeholder="Explain why this refund is being initiated..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Admin Notes (Optional)
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Internal reference or resolution note..."
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </div>

        <div className="px-4 sm:px-5 py-3 border-t border-slate-100 bg-white flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-[12px] font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-[12px] font-bold shadow-xs cursor-pointer"
          >
            {saving ? 'Submitting...' : 'Submit Refund Request'}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}

export default InitiateRefundModal;
