import React from 'react';
import { Trophy, ArrowRight } from 'lucide-react';
import ModalShell from '../common/ModalShell';
import { RankBadge } from './RankProgressionTableCard';

export default function RankProgressDetailsModal({
  isOpen,
  onClose,
  progressOverview = {},
  onOpenRankRules,
}) {
  const transitions = progressOverview.transitions || [];

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="Rank Progress Breakdown"
      subtitle={`${Number(progressOverview.membersNearNextRank ?? 0).toLocaleString('en-IN')} members approaching next rank`}
      icon={Trophy}
      size="medium"
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[12px] font-bold text-slate-600 cursor-pointer transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose?.();
              onOpenRankRules?.();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm cursor-pointer transition-colors"
          >
            <span>Configure Rank Rules</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        {transitions.map((row) => (
          <div
            key={row.id}
            className="p-3.5 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-200 transition-colors space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <RankBadge rank={row.fromRank} />
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                <RankBadge rank={row.toRank} />
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-[11px] font-extrabold text-indigo-700 tabular-nums">
                {Number(row.nearMembers || 0).toLocaleString('en-IN')} Members Near Rank
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-linear-to-r from-indigo-600 to-violet-500"
                  style={{ width: `${Math.min(100, Math.max(0, Number(row.progress || 0)))}%` }}
                />
              </div>
              <span className="text-[12px] font-black text-slate-800 w-9 text-right tabular-nums">
                {row.progress}%
              </span>
            </div>

            <p className="text-[11.5px] font-medium text-slate-500">
              Qualification Threshold: <span className="font-semibold text-slate-700">{row.requirement}</span>
            </p>
          </div>
        ))}
      </div>
    </ModalShell>
  );
}
