import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X, SlidersHorizontal, Check, Clock, XCircle, Copy, User, FileText,
  AlertCircle, ArrowUp, ArrowDown, RotateCcw
} from 'lucide-react';

const STATUS_CFG = {
  Approved: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', Icon: Check },
  Pending: { pill: 'bg-amber-50 text-amber-700 border-amber-200/70', Icon: Clock },
  Rejected: { pill: 'bg-rose-50 text-rose-700 border-rose-200/70', Icon: XCircle },
};

const TYPE_CFG = {
  Credit: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', Icon: ArrowUp },
  Debit: { pill: 'bg-rose-50 text-rose-600 border-rose-200/70', Icon: ArrowDown },
  Reversal: { pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/70', Icon: RotateCcw },
};

export function AdjustmentDetailsModal({
  adjustment,
  isOpen,
  onClose,
  onStatusUpdate,
  onToast,
}) {
  const [remarks, setRemarks] = useState('');
  const [remarksError, setRemarksError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEsc);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (adjustment) {
      setRemarks(adjustment.adminRemarks || '');
      setRemarksError('');
      setCopiedKey('');
    }
  }, [adjustment]);

  if (!isOpen || !adjustment || typeof document === 'undefined') return null;

  const stCfg = STATUS_CFG[adjustment.status] || STATUS_CFG.Pending;
  const StatusIcon = stCfg.Icon;
  const tpCfg = TYPE_CFG[adjustment.type] || TYPE_CFG.Credit;
  const TypeIcon = tpCfg.Icon;
  const isPositive = adjustment.amountSigned.startsWith('+');

  const handleCopy = (key, val, label) => {
    navigator.clipboard?.writeText(String(val));
    setCopiedKey(key);
    onToast?.('info', `Copied ${label}.`);
    setTimeout(() => setCopiedKey(''), 1600);
  };

  const handleDecision = (newStatus) => {
    const trimmed = remarks.trim();
    if (newStatus === 'Rejected' && !trimmed) {
      setRemarksError('Review notes are required when rejecting a commission adjustment.');
      return;
    }
    setRemarksError('');
    onStatusUpdate?.(adjustment.id, newStatus, trimmed);
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="w-full h-[90vh] sm:h-auto sm:max-h-[86vh] sm:max-w-[720px] bg-white rounded-t-3xl sm:rounded-[22px] flex flex-col shadow-2xl relative mt-auto sm:mt-0 overflow-hidden modal-slide-up sm:modal-fade-in z-10 border border-slate-200/90">
        <div
          onClick={onClose}
          className="w-full flex justify-center pt-2.5 pb-1 sm:hidden bg-white shrink-0 cursor-pointer"
        >
          <div className="w-10 h-1 bg-slate-200 rounded-full" />
        </div>

        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100/80 flex items-center justify-center text-indigo-600 shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[14.5px] sm:text-[15.5px] font-black text-slate-900 truncate">
                Commission Adjustment Details
              </h2>
              <p className="text-[10.5px] sm:text-[11px] text-slate-500 font-medium truncate">
                Review adjustment specifics, member attribution, and approval notes.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-3 custom-scrollbar bg-slate-50/40">
          <div className="rounded-2xl bg-linear-to-br from-white/95 to-indigo-50/35 border border-slate-200/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="min-w-0">
              <span className="text-[10px] font-semibold text-slate-400 block">Adjustment ID</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[13.5px] font-black text-indigo-700">{adjustment.id}</span>
                <button
                  type="button"
                  onClick={() => handleCopy('id', adjustment.id, 'Adjustment ID')}
                  className="p-1 rounded-md text-slate-400 hover:text-indigo-600 cursor-pointer"
                >
                  {copiedKey === 'id' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                Date: <span className="font-semibold text-slate-700">{adjustment.date}</span> • By{' '}
                <span className="font-semibold text-slate-700">{adjustment.requestedBy}</span>
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-center">
              <div className="text-left sm:text-right">
                <span className="block text-[10px] font-semibold text-slate-400">Amount</span>
                <span
                  className={`text-[17px] font-black ${
                    isPositive ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {adjustment.amountSigned}
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${stCfg.pill}`}
              >
                <StatusIcon className="w-3.5 h-3.5" />
                <span>{adjustment.status}</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-2 text-[11.5px]">
              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100">
                <User className="w-4 h-4 text-indigo-600" />
                <h3 className="text-[12.5px] font-black text-slate-900">Member &amp; Attribution</h3>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Member</span>
                <span className="font-bold text-slate-900 text-right">
                  {adjustment.memberName} ({adjustment.userId})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Commission Level</span>
                <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold text-[10.5px]">
                  {adjustment.level}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Related Transaction</span>
                <span className="font-bold text-slate-800">{adjustment.relatedTxn || '-'}</span>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-2 text-[11.5px]">
              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100">
                <FileText className="w-4 h-4 text-indigo-600" />
                <h3 className="text-[12.5px] font-black text-slate-900">Adjustment Details</h3>
              </div>
              <div className="flex justify-between gap-2 items-center">
                <span className="text-slate-500">Type</span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border ${tpCfg.pill}`}
                >
                  <TypeIcon className="w-3 h-3" />
                  <span>{adjustment.type}</span>
                </span>
              </div>
              <div>
                <span className="text-slate-500 block mb-0.5">Reason</span>
                <p className="font-semibold text-slate-800 leading-snug">{adjustment.reason}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[12px] font-black text-slate-900">
                Audit / Approval Remarks
              </label>
              <span className="text-[10px] font-medium text-slate-400">
                Required when rejecting
              </span>
            </div>
            <textarea
              value={remarks}
              onChange={(e) => {
                setRemarks(e.target.value.slice(0, 300));
                if (remarksError && e.target.value.trim()) setRemarksError('');
              }}
              rows={2}
              placeholder="Enter authorization remarks or rejection justification..."
              className={`w-full rounded-xl px-3 py-2 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none resize-none border ${
                remarksError
                  ? 'border-rose-400 bg-rose-50/40 focus:ring-4 focus:ring-rose-500/15'
                  : 'border-slate-200/90 bg-slate-50/60 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10'
              }`}
            />
            {remarksError && (
              <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{remarksError}</span>
              </p>
            )}
          </div>
        </div>

        <div className="px-4 sm:px-5 py-3 border-t border-slate-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-[12px] font-bold cursor-pointer order-3 sm:order-1"
          >
            Close
          </button>

          {adjustment.status === 'Pending' && (
            <div className="grid grid-cols-2 sm:flex items-center gap-2 order-1 sm:order-2">
              <button
                type="button"
                onClick={() => handleDecision('Rejected')}
                className="px-4 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-[12px] font-bold cursor-pointer transition-colors"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => handleDecision('Approved')}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-bold shadow-xs cursor-pointer transition-colors"
              >
                Approve Adjustment
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default AdjustmentDetailsModal;
