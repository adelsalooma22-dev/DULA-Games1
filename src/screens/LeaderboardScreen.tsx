import React from 'react';
import { RefreshCw } from 'lucide-react';
import type { Language, LeaderboardEntry, UserProfile } from '../../shared/types';
import type { Translations } from '../i18n/translations';
import { AvatarBadge } from '../components/AvatarBadge';

interface LeaderboardScreenProps {
  entries: LeaderboardEntry[];
  currentUser: UserProfile;
  lang: Language;
  t: Translations;
  onRefresh: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  entries,
  currentUser,
  t,
  onRefresh,
}) => {
  return (
    <div className="max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-[#f6dc93]">{t.leaderboardTitle}</h1>
        <button
          type="button"
          onClick={onRefresh}
          className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#15281c] border border-[#d4a84b]/30 text-xs font-semibold text-[#f5efe2] flex items-center gap-1.5"
        >
          <RefreshCw className="w-4 h-4 text-[#e7c067]" />
          <span>{t.refresh}</span>
        </button>
      </div>

      <div className="wood-panel rounded-3xl overflow-hidden">
        <div className="grid grid-cols-12 px-4 py-3 bg-[#1c1008]/70 border-b border-[#d4a84b]/20 text-[11px] font-bold text-[#e7c067]">
          <div className="col-span-2">{t.rank}</div>
          <div className="col-span-5">{t.player}</div>
          <div className="col-span-2 text-center">{t.wins}</div>
          <div className="col-span-3 text-end">{t.points}</div>
        </div>

        <div className="divide-y divide-[#d4a84b]/15">
          {entries.map((entry, idx) => {
            const isMe = entry.id === currentUser.id;
            return (
              <div
                key={entry.id}
                className={`grid grid-cols-12 items-center px-4 py-3 text-xs sm:text-sm ${
                  isMe ? 'bg-[#1f3b2a]/70' : ''
                }`}
              >
                <div className="col-span-2 font-mono-num font-bold text-[#f6dc93]">
                  #{idx + 1}
                </div>
                <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                  <AvatarBadge avatar={entry.avatar} size="xs" />
                  <div className="min-w-0">
                    <div className="font-bold text-[#f5efe2] truncate">{entry.nickname}</div>
                    <div className="text-[11px] text-[#bcae94] tabular-nums">
                      {t.level} {entry.level}
                    </div>
                  </div>
                </div>
                <div className="col-span-2 text-center font-mono-num text-emerald-400 font-semibold">
                  {entry.wins}
                </div>
                <div className="col-span-3 text-end font-mono-num font-bold text-[#f0cf80]">
                  {entry.points}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
