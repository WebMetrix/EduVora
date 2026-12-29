import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export default function DeleteContentModal({ item, onClose, onConfirm }) {
  const [isDeleting, setIsDeleting] = useState(false);
  if (!item) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm?.(item);
      onClose?.();
    } catch {
      // Parent handler already shows error toast; keep modal open on failure
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ModalShell
      isOpen={Boolean(item)}
      onClose={onClose}
      title="Delete Content Item"
      subtitle={item.id}
      icon={Trash2}
      iconBoxTone="bg-rose-50 border-rose-200/80 text-rose-600"
      size="compact"
      zIndexClass="z-[10000]"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-[12.5px] font-bold hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleConfirm}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12.5px] font-bold shadow-sm shadow-rose-600/20 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
          </button>
        </div>
      }
    >
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2 shadow-2xs text-[12.5px]">
        <p className="font-bold text-slate-900">
          Are you sure you want to delete <span className="text-indigo-700">“{item.title}”</span>?
        </p>
        <p className="text-slate-600 font-medium leading-relaxed">
          This {item.category?.toLowerCase()} record ({item.status}) will be permanently removed from Content &amp; Legal management.
        </p>
      </div>
    </ModalShell>
  );
}
