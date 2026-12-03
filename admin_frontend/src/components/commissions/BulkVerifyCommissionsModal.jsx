import React from 'react';
import { ShieldCheck } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function BulkVerifyCommissionsModal({
  isOpen,
  pendingRows = [],
  onClose,
  onOpenVerification,
  onBulkVerifyAll,
}) {
  if (!isOpen) return null;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={ShieldCheck}
      title="Bulk Verify Commissions"
      subtitle={`${pendingRows.length} pending transaction(s) in current queue`}
      size="compact"
      zIndexClass="z-[10020]"
      footer={
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenVerification?.();
            }}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl border border-indigo-200 text-indigo-700 text-[12px] font-bold cursor-pointer hover:bg-indigo-50"
          >
            Open Verification Queue
          </button>
          {pendingRows.length > 0 && (
            <button
              type="button"
              onClick={onBulkVerifyAll}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
            >
              Verify All ({pendingRows.length})
            </button>
          )}
        </div>
      }
    >
      {pendingRows.length > 0 ? (
        <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white">
          {pendingRows.map((p) => (
            <div key={p.id} className="px-3.5 py-2.5 flex items-center justify-between text-[12px]">
              <div>
                <p className="font-bold text-indigo-600">{p.id}</p>
                <p className="text-slate-600">{p.member}</p>
              </div>
              <span className="font-black text-slate-900">{p.amount}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[12.5px] text-slate-600 bg-white rounded-xl p-3.5 border border-slate-200/80">
          All listed commission transactions are already verified. Open Verification Queue for full
          audit controls.
        </p>
      )}
    </ModalShell>
  );
}

export default BulkVerifyCommissionsModal;
