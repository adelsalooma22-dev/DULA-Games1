import React, { useState } from 'react';
import { Bot, SlidersHorizontal, Users } from 'lucide-react';
import type { GameId, Language, MatchHistoryItem, UserProfile } from '../../shared/types';
import type { Translations } from '../i18n/translations';
import { AvatarBadge } from '../components/AvatarBadge';
import { VintageRadioPlayer } from '../components/VintageRadioPlayer';
import { CAFE_IMAGES } from '../utils/avatars';

interface HomeScreenProps {
  user: UserProfile;
  history: MatchHistoryItem[];
  lang: Language;
  t: Translations;
  onPlayBot: (gameId: GameId) => void;
  onPlayLocal2p: (gameId: GameId) => void;
  onSelectGame: (gameId: GameId) => void;
}

const GAME_LIST: GameId[] = ['dominoes', 'tawla', 'basra', 'connect4', 'tictactoe'];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  history,
  lang,
  t,
  onPlayBot,
  onPlayLocal2p,
  onSelectGame,
}) => {
  const [tableImgErr, setTableImgErr] = useState(false);

  return (
    <div className="max-w-6xl w-full mx-auto px-4 py-6 space-y-8">
      {/* Hero Café Table Spotlight */}
      <section className="wood-panel rounded-3xl overflow-hidden grid lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <AvatarBadge avatar={user.avatar} size="md" />
              <div>
                <div className="text-sm font-bold text-[#f6dc93]">{user.nickname}</div>
                <div className="text-xs text-[#cbbda4] tabular-nums">
                  {t.level} {user.level} · {user.points} {t.points} · {user.wins} {t.wins}
                </div>
              </div>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#faf2e1] leading-tight text-balance">
              {t.heroHeadline}
            </h1>
            <p className="text-sm sm:text-base text-[#d5c8b0] max-w-xl leading-relaxed">
              {t.heroSub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onPlayBot('dominoes')}
              className="gold-btn min-h-[46px] px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 whitespace-nowrap"
            >
              <Bot className="w-4 h-4" />
              <span>{t.playBotBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => onPlayLocal2p('dominoes')}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#163120] hover:bg-[#1f442d] border border-[#d4a84b]/40 text-[#f6dc93] font-bold text-sm flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <Users className="w-4 h-4" />
              <span>{t.passAndPlayBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectGame('dominoes')}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#27170c] hover:bg-[#382112] border border-[#d4a84b]/30 text-[#f5efe2] font-semibold text-sm flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#e7c067]" />
              <span>{t.browseGamesBtn}</span>
            </button>
          </div>
        </div>

        {/* Visual Café Walnut Table Spotlight */}
        <div className="lg:col-span-5 relative min-h-[220px] bg-[#13261a] overflow-hidden">
          {!tableImgErr ? (
            <img
              src={CAFE_IMAGES.tableFelt}
              alt="DULA Walnut & Green Felt Café Table"
              referrerPolicy="no-referrer"
              onError={() => setTableImgErr(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full felt-surface" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1c1008]/90 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-[#f6dc93] font-semibold">
            <span>{t.games.dominoes.name}</span>
            <span className="font-mono-num">{t.games.dominoes.players}</span>
          </div>
        </div>
      </section>

      {/* Featured Games + Vintage Café Radio */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#f6dc93]">{t.featuredGames}</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAME_LIST.map((gid) => {
            const info = t.games[gid];
            return (
              <div
                key={gid}
                className="wood-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#e7c067]/55 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold text-[#f8ead0]">{info.name}</h3>
                    <GameMiniEmblem gameId={gid} />
                  </div>
                  <p className="text-xs text-[#cbbda4] leading-relaxed">{info.desc}</p>
                  <div className="text-[11px] text-[#e7c067] font-medium">{info.players}</div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onPlayBot(gid)}
                    className="gold-btn flex-1 min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap"
                  >
                    {t.vsBot}
                  </button>
                  <button
                    type="button"
                    onClick={() => onPlayLocal2p(gid)}
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-[#163120] hover:bg-[#1e422c] border border-[#d4a84b]/30 text-[#f5efe2] text-xs font-semibold whitespace-nowrap"
                  >
                    {t.local2pShort}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectGame(gid)}
                    className="min-h-[42px] px-2.5 py-2 rounded-xl bg-[#27170c] hover:bg-[#382112] border border-[#d4a84b]/25 text-[#e7c067]"
                    aria-label={t.selectModeTitle}
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Vintage Radio Card in the 6th Grid Slot */}
          <VintageRadioPlayer lang={lang} t={t} inlineCard />
        </div>
      </section>

      {/* Recent Match History */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-[#f6dc93]">{t.recentMatches}</h2>
        {history.length === 0 ? (
          <div className="wood-panel rounded-2xl p-5 text-sm text-[#c7b89c]">
            {t.noRecentMatches}
          </div>
        ) : (
          <div className="wood-panel rounded-2xl divide-y divide-[#d4a84b]/15">
            {history.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[#f5efe2] truncate">
                    {t.games[item.gameId]?.name || item.gameId}
                  </div>
                  <div className="text-[11px] text-[#bcae94]">
                    {item.mode === 'local2p' ? t.local2pShort : t.vsBot} ·{' '}
                    {new Date(item.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US')}
                  </div>
                </div>
                <div className="text-end shrink-0 tabular-nums">
                  <span
                    className={`font-bold ${
                      item.isDraw
                        ? 'text-[#e7c067]'
                        : item.didWin
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                    }`}
                  >
                    {item.isDraw ? t.draw : item.didWin ? t.won : t.lost}
                  </span>
                  <div className="text-[11px] text-[#cbbda4]">
                    +{item.pointsEarned} {t.points}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export const GameMiniEmblem: React.FC<{ gameId: GameId }> = ({ gameId }) => {
  if (gameId === 'dominoes') {
    return (
      <div className="w-8 h-8 rounded-lg bg-[#143020] border border-[#d4a84b]/40 flex items-center justify-center">
        <div className="w-3.5 h-5 rounded-[3px] bg-[#faf3e2] border border-[#a88a55] flex flex-col items-center justify-around py-0.5">
          <span className="w-1 h-1 rounded-full bg-[#1a120a]" />
          <span className="w-2.5 h-[1px] bg-[#8a7048]" />
          <span className="w-1 h-1 rounded-full bg-[#8b1e14]" />
        </div>
      </div>
    );
  }
  if (gameId === 'tawla') {
    return (
      <div className="w-8 h-8 rounded-lg bg-[#2a170c] border border-[#d4a84b]/40 flex items-center justify-center gap-0.5">
        <span className="w-2.5 h-2.5 rounded-full bg-[#faf3e2]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#c6922c]" />
      </div>
    );
  }
  if (gameId === 'basra') {
    return (
      <div className="w-8 h-8 rounded-lg bg-[#143020] border border-[#d4a84b]/40 flex items-center justify-center text-sm font-bold text-[#dc2626]">
        ♦
      </div>
    );
  }
  if (gameId === 'connect4') {
    return (
      <div className="w-8 h-8 rounded-lg bg-[#143020] border border-[#d4a84b]/40 grid grid-cols-2 gap-0.5 p-1.5">
        <span className="rounded-full bg-[#e7c067]" />
        <span className="rounded-full bg-[#dc2626]" />
        <span className="rounded-full bg-[#dc2626]" />
        <span className="rounded-full bg-[#e7c067]" />
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-lg bg-[#143020] border border-[#d4a84b]/40 flex items-center justify-center text-xs font-display font-bold text-[#f6dc93]">
      XO
    </div>
  );
};
