import React from 'react';
import { FileSearch } from 'lucide-react';
import ModalShell from '../common/ModalShell';

export function CommissionAuditEventModal({ audit, onClose }) {
  if (!audit) return null;

  return (
    <ModalShell
      isOpen={Boolean(audit)}
      onClose={onClose}
      icon={FileSearch}
      title="Audit Event Details"
      subtitle={audit.id}
      size="compact"
      zIndexClass="z-[10020]"
      footer={
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12.5px] font-bold cursor-pointer"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="space-y-2 text-[12.5px] bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs">
        <p>
          <span className="text-slate-400 font-medium">Actor:</span>{' '}
          <span className="font-bold text-slate-900">
            {audit.actor} ({audit.role})
          </span>
        </p>
        <p>
          <span className="text-slate-400 font-medium">Timestamp:</span>{' '}
          <span className="font-semibold text-slate-800">{audit.timestamp}</span>
        </p>
        <p>
          <span className="text-slate-400 font-medium">Target Reference:</span>{' '}
          <span className="font-bold text-indigo-700">{audit.targetId}</span>
        </p>
        <p>
          <span className="text-slate-400 font-medium">IP Address:</span>{' '}
          <span className="font-mono text-slate-700">{audit.ip}</span>
        </p>
        <p className="pt-2 border-t border-slate-200/70 text-slate-800 font-medium">
          {audit.summary}
        </p>
      </div>
    </ModalShell>
  );
}

export default CommissionAuditEventModal;
