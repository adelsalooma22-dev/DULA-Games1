import React, { useEffect } from 'react';
import { Award, Home, RotateCcw, Trophy } from 'lucide-react';
import type { Language, MatchMode, SanitizedGameState, TableSeat, UserProfile } from '../../shared/types';
import type { Translations } from '../i18n/translations';
import { AvatarBadge } from '../components/AvatarBadge';
import { CafeAtmosphere } from '../components/CafeAtmosphere';
import { VintageRadioPlayer } from '../components/VintageRadioPlayer';
import { soundEngine } from '../utils/audio';

interface ResultsScreenProps {
  gameState: SanitizedGameState;
  seats: TableSeat[];
  matchMode: MatchMode;
  user: UserProfile;
  pointsEarned: number;
  xpEarned: number;
  lang: Language;
  t: Translations;
  onPlayAgain: () => void;
  onBackHome: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  gameState,
  seats,
  matchMode,
  user,
  pointsEarned,
  xpEarned,
  lang,
  t,
  onPlayAgain,
  onBackHome,
}) => {
  const mySeat = seats.find((s) => s.userId === user.id);
  const winnerSeats = gameState.winnerSeats || [];
  const isDraw = winnerSeats.length === 0;
  const iWon = mySeat ? winnerSeats.includes(mySeat.seatIndex) : false;
  const winnerSeatObj = winnerSeats.length > 0 ? seats.find((s) => s.seatIndex === winnerSeats[0]) : null;

  useEffect(() => {
    if (iWon || (matchMode === 'local2p' && !isDraw)) {
      soundEngine.playWinFanfare();
    }
  }, [iWon, matchMode, isDraw]);

  return (
    <CafeAtmosphere>
      <div className="w-full max-w-5xl mx-auto px-4 pt-4 flex justify-end">
        <VintageRadioPlayer lang={lang} t={t} />
      </div>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="wood-panel rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-[#183825] border border-[#e7c067]/50 flex items-center justify-center shadow-lg">
            {iWon || (matchMode === 'local2p' && !isDraw) ? (
              <Trophy className="w-8 h-8 text-[#f6dc93]" />
            ) : (
              <Award className="w-8 h-8 text-[#d4a84b]" />
            )}
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-bold text-[#f6dc93]">
              {isDraw
                ? t.drawTitle
                : matchMode === 'local2p' && winnerSeatObj
                  ? `${winnerSeatObj.nickname} — ${t.localWinTitle}`
                  : iWon
                    ? t.victoryTitle
                    : t.defeatTitle}
            </h1>
            <p className="text-xs text-[#cbbda4]">{t.games[gameState.gameId].name}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#122218] border border-[#d4a84b]/25 rounded-2xl p-3">
              <div className="text-xs text-[#cbbda4]">{t.pointsEarned}</div>
              <div className="text-2xl font-bold text-[#f6dc93] font-mono-num">+{pointsEarned}</div>
            </div>
            <div className="bg-[#122218] border border-[#d4a84b]/25 rounded-2xl p-3">
              <div className="text-xs text-[#cbbda4]">{t.xpEarned}</div>
              <div className="text-2xl font-bold text-emerald-400 font-mono-num">+{xpEarned}</div>
            </div>
          </div>

          <div className="bg-[#101c15] border border-[#d4a84b]/20 rounded-2xl divide-y divide-[#d4a84b]/15 text-start">
            {seats.map((seat) => {
              const won = winnerSeats.includes(seat.seatIndex);
              let scoreText = '';
              if (gameState.gameId === 'dominoes') scoreText = `${gameState.scores[seat.seatIndex] ?? 0} ${t.points}`;
              else if (gameState.gameId === 'basra') scoreText = `${gameState.scores[seat.seatIndex] ?? 0} ${t.points}`;
              else if (gameState.gameId === 'tawla') scoreText = `${gameState.off[seat.seatIndex] ?? 0}/15`;
              else if (gameState.gameId === 'tictactoe') scoreText = `${gameState.scores[seat.seatIndex] ?? 0}`;

              return (
                <div key={seat.seatIndex} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarBadge avatar={seat.avatar} size="sm" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#f5efe2] truncate">{seat.nickname}</div>
                      {won && <div className="text-[11px] font-bold text-[#f6dc93]">{t.won} ★</div>}
                    </div>
                  </div>
                  {scoreText && (
                    <span className="text-xs font-mono-num font-bold text-[#e7c067]">{scoreText}</span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onPlayAgain}
              className="gold-btn flex-1 min-h-[46px] rounded-xl font-bold text-sm flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.playAgain}</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="flex-1 min-h-[46px] rounded-xl bg-[#163120] hover:bg-[#1e432c] border border-[#d4a84b]/35 text-[#f5efe2] font-bold text-sm flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              <span>{t.backToHome}</span>
            </button>
          </div>
        </div>
      </div>
    </CafeAtmosphere>
  );
};
