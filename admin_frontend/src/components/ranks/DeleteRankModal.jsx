import React from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import ModalShell from '../common/ModalShell';
import RankEmblem from './RankEmblem';

export default function DeleteRankModal({ rank, onClose, onConfirm }) {
  return (
    <ModalShell
      isOpen={Boolean(rank)}
      onClose={onClose}
      title="Delete Rank"
      subtitle="Confirm permanent removal of this rank tier"
      icon={Trash2}
      iconBoxTone="bg-rose-50 border-rose-100 text-rose-600"
      borderTone="border-rose-200/80"
      size="compact"
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-600 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm?.(rank);
              onClose?.();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-bold shadow-sm shadow-rose-600/20 cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Rank</span>
          </button>
        </div>
      }
    >
      {rank && (
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/80">
            <RankEmblem theme={rank.badgeTheme || rank.name} size={42} />
            <div className="min-w-0">
              <p className="text-[14px] font-black text-slate-900 truncate">{rank.name} Rank</p>
              <p className="text-[11.5px] font-semibold text-slate-500">
                {rank.category} • {Number(rank.members || 0).toLocaleString('en-IN')} active members
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/90 border border-amber-200/80 text-amber-800 text-[11.5px] font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Removing <strong>{rank.name}</strong> will unassign this tier configuration from
              rank progression rules. You can re-create it anytime using Add Rank.
            </span>
          </div>
        </div>
      )}
    </ModalShell>
  );
}
