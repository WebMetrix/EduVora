import React from 'react';
import { Check, AlertTriangle } from 'lucide-react';
import PackageModalShell from './PackageModalShell';

export function DeleteEbookModal({ book, isOpen, onClose, onConfirm }) {
  if (!book) return null;

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={AlertTriangle}
      title="Delete EBook"
      subtitle="Confirm removal"
      size="compact"
      borderTone="border-rose-100"
      footer={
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
      }
    >
      <p className="text-[12.5px] text-slate-600 py-1">
        Are you sure you want to remove{' '}
        <span className="font-bold text-slate-900">{book.title}</span> ({book.code}) from
        the digital library?
      </p>
    </PackageModalShell>
  );
}

export default DeleteEbookModal;
