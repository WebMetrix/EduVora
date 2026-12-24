import React from 'react';
import { Crown, Users, IndianRupee, BookOpen, Clock, ArrowRight } from 'lucide-react';
import ModalShell from '../common/ModalShell';
import { RankBadge } from './RankProgressionTableCard';

export default function MemberProgressionModal({ member, onClose, onManageRanks }) {
  return (
    <ModalShell
      isOpen={Boolean(member)}
      onClose={onClose}
      title={member?.memberName || 'Member Rank Progression'}
      subtitle={member ? `${member.memberId} • Rank Qualification Summary` : ''}
      icon={Crown}
      size="standard"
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
              onManageRanks?.();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold shadow-sm cursor-pointer transition-colors"
          >
            <span>Open Rank Management</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      }
    >
      {member && (
        <div className="space-y-3">
          {/* Member Profile Banner */}
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={member.avatar}
                alt={member.memberName}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    member.memberName || 'Member'
                  )}&background=eef2ff&color=4f46e5`;
                }}
                className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
              />
              <div className="min-w-0">
                <h4 className="text-[14px] font-black text-slate-900 truncate">
                  {member.memberName}
                </h4>
                <p className="text-[11.5px] font-bold text-indigo-600">{member.memberId}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 shrink-0">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{member.lastUpdated}</span>
            </div>
          </div>

          {/* Rank Transition Card */}
          <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Current Rank
                </span>
                <RankBadge rank={member.currentRank} />
              </div>

              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />

              <div className="text-right">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Next Target Rank
                </span>
                <RankBadge rank={member.nextRank} />
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-semibold text-slate-600">Overall Qualification Progress</span>
                <span className="font-black text-indigo-600 tabular-nums">{member.progress}%</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-linear-to-r from-indigo-600 to-violet-500"
                  style={{ width: `${Math.min(100, Math.max(0, Number(member.progress || 0)))}%` }}
                />
              </div>
            </div>
          </div>

          {/* Criteria Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 mb-1">
                <Users className="w-3.5 h-3.5 text-indigo-500" />
                <span>Direct Referrals</span>
              </div>
              <p className="text-[13.5px] font-black text-slate-900 tabular-nums">
                {member.directReferrals}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 mb-1">
                <IndianRupee className="w-3.5 h-3.5 text-emerald-500" />
                <span>Team Volume</span>
              </div>
              <p className="text-[13px] font-black text-slate-900 tabular-nums">
                {member.teamVolume}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-white border border-slate-200/80">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 mb-1">
                <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                <span>Active Courses</span>
              </div>
              <p className="text-[13.5px] font-black text-slate-900 tabular-nums">
                {member.activeCourses} Completed
              </p>
            </div>
          </div>
        </div>
      )}
    </ModalShell>
  );
}
