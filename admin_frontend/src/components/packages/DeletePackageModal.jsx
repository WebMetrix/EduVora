import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Check, AlertTriangle } from 'lucide-react';

export function DeletePackageModal({ pkg, isOpen, onClose, onConfirm }) {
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

  if (!isOpen || !pkg || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="w-full md:max-w-md bg-white rounded-t-3xl md:rounded-[24px] shadow-2xl border border-rose-100 p-5 flex flex-col gap-4 relative mt-auto md:mt-0 modal-slide-up md:modal-fade-in z-10">
        <div
          onClick={onClose}
          className="w-full flex justify-center pb-1 md:hidden cursor-pointer"
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-[15.5px] font-black text-slate-900">Delete Package</h4>
            <p className="text-[12.5px] text-slate-600 mt-1">
              Remove <span className="font-bold text-slate-900">{pkg.name}</span> ({pkg.code})?
              Existing customer enrollments remain intact, but the bundle will no longer be sold.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-bold cursor-pointer inline-flex items-center gap-1"
          >
            <Check className="w-3.5 h-3.5" /> Confirm Delete
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default DeletePackageModal;
