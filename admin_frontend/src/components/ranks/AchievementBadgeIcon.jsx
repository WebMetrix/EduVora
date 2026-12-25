import React from 'react';
import { Star, Users, CalendarCheck2, Gem } from 'lucide-react';
import RankEmblem from './RankEmblem';

export default function AchievementBadgeIcon({ iconType = 'star', size = 32 }) {
  if (iconType === 'silver') return <RankEmblem theme="Silver" size={size} />;
  if (iconType === 'gold') return <RankEmblem theme="Gold" size={size} />;
  if (iconType === 'platinum') return <RankEmblem theme="Platinum" size={size} />;

  if (iconType === 'diamond') {
    return (
      <div
        className="rounded-xl bg-violet-50 border border-violet-200/80 text-violet-600 flex items-center justify-center shrink-0 shadow-2xs"
        style={{ width: size, height: size }}
      >
        <Gem className="w-4.5 h-4.5 fill-violet-500/20" />
      </div>
    );
  }

  if (iconType === 'users') {
    return (
      <div
        className="rounded-xl bg-indigo-50 border border-indigo-200/70 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs"
        style={{ width: size, height: size }}
      >
        <Users className="w-4.5 h-4.5" />
      </div>
    );
  }

  if (iconType === 'streak') {
    return (
      <div
        className="rounded-xl bg-purple-50 border border-purple-200/80 text-purple-600 flex items-center justify-center shrink-0 shadow-2xs"
        style={{ width: size, height: size }}
      >
        <CalendarCheck2 className="w-4.5 h-4.5" />
      </div>
    );
  }

  return (
    <div
      className="rounded-xl bg-amber-50 border border-amber-200/80 text-amber-500 flex items-center justify-center shrink-0 shadow-2xs"
      style={{ width: size, height: size }}
    >
      <Star className="w-4.5 h-4.5 fill-amber-400 text-amber-500" />
    </div>
  );
}
