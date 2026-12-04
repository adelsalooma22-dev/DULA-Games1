import React, { useEffect, useState } from 'react';
import { Check, UserPlus } from 'lucide-react';
import type { AvatarId, Language, MatchHistoryItem, UserProfile } from '../../shared/types';
import type { Translations } from '../i18n/translations';
import { AvatarBadge } from '../components/AvatarBadge';
import { AVATAR_OPTIONS } from '../utils/avatars';

interface ProfileScreenProps {
  user: UserProfile;
  allProfiles: UserProfile[];
  history: MatchHistoryItem[];
  lang: Language;
  t: Translations;
  onUpdateProfile: (nickname: string, avatar: AvatarId) => void;
  onSwitchProfile: (profileId: string) => void;
  onCreateAnother: () => void;
}

function getXpProgress(xp: number) {
  let lvl = 1;
  let threshold = 100;
  let rem = xp;
  while (rem >= threshold) {
    rem -= threshold;
    lvl += 1;
    threshold = Math.round(threshold * 1.35);
  }
  return { current: rem, required: threshold, level: lvl };
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  allProfiles,
  history,
  lang,
  t,
  onUpdateProfile,
  onSwitchProfile,
  onCreateAnother,
}) => {
  const [nickname, setNickname] = useState(user.nickname);
  const [avatar, setAvatar] = useState<AvatarId>(user.avatar);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setNickname(user.nickname);
    setAvatar(user.avatar);
  }, [user.id, user.nickname, user.avatar]);

  const prog = getXpProgress(user.xp);
  const winRate = user.gamesPlayed > 0 ? Math.round((user.wins / user.gamesPlayed) * 100) : 0;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    onUpdateProfile(nickname.trim(), avatar);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-[#f6dc93]">{t.profileTitle}</h1>
        <button
          type="button"
          onClick={onCreateAnother}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#163120] border border-[#d4a84b]/35 text-xs font-bold text-[#f6dc93] flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" />
          <span>{t.createAnotherProfile}</span>
        </button>
      </div>

      <div className="wood-panel rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <AvatarBadge avatar={user.avatar} size="xl" />
          <div className="flex-1 min-w-[200px] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-[#faf2e1]">{user.nickname}</h2>
              <span className="text-xs font-bold text-[#f6dc93] font-mono-num">
                {t.level} {prog.level}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#101e15] border border-[#d4a84b]/25 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#c6922c] to-[#f6dc93]"
                style={{ width: `${Math.min(100, Math.round((prog.current / prog.required) * 100))}%` }}
              />
            </div>
            <div className="text-xs text-[#cbbda4] tabular-nums">
              {prog.current} / {prog.required} XP
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-[#122218] border border-[#d4a84b]/20 rounded-2xl p-3">
            <div className="text-xs text-[#cbbda4]">{t.points}</div>
            <div className="text-xl font-bold text-[#f6dc93] font-mono-num">{user.points}</div>
          </div>
          <div className="bg-[#122218] border border-[#d4a84b]/20 rounded-2xl p-3">
            <div className="text-xs text-[#cbbda4]">{t.wins}</div>
            <div className="text-xl font-bold text-emerald-400 font-mono-num">{user.wins}</div>
          </div>
          <div className="bg-[#122218] border border-[#d4a84b]/20 rounded-2xl p-3">
            <div className="text-xs text-[#cbbda4]">{t.gamesPlayed}</div>
            <div className="text-xl font-bold text-[#f5efe2] font-mono-num">{user.gamesPlayed}</div>
          </div>
          <div className="bg-[#122218] border border-[#d4a84b]/20 rounded-2xl p-3">
            <div className="text-xs text-[#cbbda4]">{t.winRate}</div>
            <div className="text-xl font-bold text-[#e7c067] font-mono-num">{winRate}%</div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 pt-4 border-t border-[#d4a84b]/20">
          <h3 className="text-sm font-bold text-[#e7c067]">{t.editProfile}</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              maxLength={20}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="h-11 px-4 rounded-xl bg-[#101e15] border border-[#d4a84b]/30 text-sm text-[#f5efe2] focus:outline-none focus:border-[#f0cf80]"
            />
            <button
              type="submit"
              className="gold-btn h-11 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
            >
              {saved && <Check className="w-4 h-4" />}
              <span>{saved ? t.savedLabel : t.saveChanges}</span>
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {AVATAR_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAvatar(opt.id)}
                className={`p-2 rounded-2xl border flex flex-col items-center gap-1 ${
                  avatar === opt.id
                    ? 'bg-[#2a1d0f] border-[#f0cf80]'
                    : 'bg-[#122218]/75 border-[#d4a84b]/20'
                }`}
              >
                <AvatarBadge avatar={opt.id} size="sm" />
                <span className="text-[10px] text-[#e5d8c0] truncate w-full text-center">
                  {lang === 'ar' ? opt.labelAr : opt.labelEn}
                </span>
              </button>
            ))}
          </div>
        </form>

        {allProfiles.length > 1 && (
          <div className="space-y-2.5 pt-4 border-t border-[#d4a84b]/20">
            <h3 className="text-sm font-bold text-[#e7c067]">{t.switchProfile}</h3>
            <div className="flex flex-wrap gap-2">
              {allProfiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSwitchProfile(p.id)}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                    p.id === user.id
                      ? 'bg-[#2a1d0f] border-[#f0cf80] text-[#f6dc93]'
                      : 'bg-[#122218] border-[#d4a84b]/25 text-[#dfd2b8]'
                  }`}
                >
                  <AvatarBadge avatar={p.avatar} size="xs" />
                  <span>{p.nickname}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-2xl font-bold text-[#f6dc93]">{t.matchHistory}</h2>
        {history.length === 0 ? (
          <div className="wood-panel rounded-2xl p-6 text-sm text-[#c7b89c]">
            {t.noRecentMatches}
          </div>
        ) : (
          <div className="wood-panel rounded-2xl divide-y divide-[#d4a84b]/15">
            {history.map((m) => (
              <div key={m.id} className="p-4 flex items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="min-w-0">
                  <div className="font-bold text-[#f5efe2]">
                    {t.games[m.gameId]?.name || m.gameId}
                  </div>
                  <div className="text-[11px] text-[#bcae94] truncate">
                    {m.players.map((p) => p.nickname).join(' · ')}
                  </div>
                </div>
                <div className="text-end shrink-0 tabular-nums">
                  <div
                    className={`font-bold ${
                      m.isDraw ? 'text-[#e7c067]' : m.didWin ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {m.isDraw ? t.draw : m.didWin ? t.won : t.lost}
                  </div>
                  <div className="text-[11px] text-[#cbbda4]">
                    {new Date(m.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
