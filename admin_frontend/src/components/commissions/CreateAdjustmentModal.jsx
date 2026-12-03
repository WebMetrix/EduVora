import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertCircle, Plus } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

export function CreateAdjustmentModal({ isOpen, onClose, onCreate }) {
  const [memberName, setMemberName] = useState('Priya Sharma');
  const [userId, setUserId] = useState('USR100234');
  const [relatedTxn, setRelatedTxn] = useState('COM202610280546');
  const [type, setType] = useState('Credit');
  const [level, setLevel] = useState('L1');
  const [amount, setAmount] = useState('499.00');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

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

  if (!isOpen || typeof document === 'undefined') return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!memberName.trim() || !userId.trim() || !amount.trim() || !reason.trim()) {
      setError('Member name, User ID, Amount, and Reason are required.');
      return;
    }
    setError('');
    const numeric = amount.replace(/[^0-9.]/g, '') || '0.00';
    const prefix = type === 'Credit' ? '+₹' : '-₹';
    onCreate?.({
      memberName: memberName.trim(),
      userId: userId.trim(),
      relatedTxn: relatedTxn.trim() || '-',
      type,
      level,
      amountSigned: `${prefix}${numeric}`,
      reason: reason.trim(),
    });
    setReason('');
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="fixed inset-0" onClick={onClose} />

      <form
        onSubmit={handleSubmit}
        className="w-full max-h-[92vh] sm:max-w-[540px] bg-white rounded-t-3xl sm:rounded-[22px] flex flex-col shadow-2xl relative mt-auto sm:mt-0 overflow-hidden modal-slide-up sm:modal-fade-in z-10 border border-slate-200/90"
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
            <h2 className="text-[14.5px] sm:text-[15.5px] font-black text-slate-900">
              Create Commission Adjustment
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Member Name</label>
              <input
                type="text"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">User ID</label>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Adjustment Type
              </label>
              <CustomSelect
                options={[
                  { label: 'Credit', value: 'Credit' },
                  { label: 'Debit', value: 'Debit' },
                  { label: 'Reversal', value: 'Reversal' },
                ]}
                value={type}
                onChange={setType}
                buttonClassName="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between"
                textClassName="text-[12px] font-bold text-slate-800"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Level</label>
              <CustomSelect
                options={[
                  { label: 'L1 (Direct)', value: 'L1' },
                  { label: 'L2 (Indirect)', value: 'L2' },
                ]}
                value={level}
                onChange={setLevel}
                buttonClassName="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between"
                textClassName="text-[12px] font-bold text-slate-800"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Amount (₹)</label>
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Related Commission Transaction (Optional)
            </label>
            <input
              type="text"
              value={relatedTxn}
              onChange={(e) => setRelatedTxn(e.target.value)}
              placeholder="e.g. COM202610280546 or -"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white font-semibold text-slate-800 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Adjustment Reason <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError('');
              }}
              rows={2}
              placeholder="Specify reason for credit, debit, or reversal..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 resize-none"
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
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-xs cursor-pointer"
          >
            Create Adjustment
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}

export default CreateAdjustmentModal;
