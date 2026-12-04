import React, { useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import type { Language, MatchMode, SanitizedTicTacToeState, TableSeat } from '../../../shared/types';
import type { Translations } from '../../i18n/translations';
import { AvatarBadge } from '../../components/AvatarBadge';
import { soundEngine } from '../../utils/audio';

interface TicTacToeBoardProps {
  state: SanitizedTicTacToeState;
  seats: TableSeat[];
  matchMode: MatchMode;
  lang: Language;
  t: Translations;
  onAction: (action: Record<string, unknown>) => void;
}

export const TicTacToeBoard: React.FC<TicTacToeBoardProps> = ({
  state,
  seats,
  matchMode,
  t,
  onAction,
}) => {
  useEffect(() => {
    soundEngine.playTileDraw();
  }, [state.turnSeat, state.phase]);

  const canInteract =
    state.phase === 'playing' && (matchMode === 'local2p' ? true : state.turnSeat === state.mySeat);
  const activeSeat = seats.find((s) => s.seatIndex === state.turnSeat);
  const winSet = new Set(state.winLine || []);

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 w-full max-w-xl mx-auto px-3 pb-4">
      <div className="w-full flex items-center justify-between gap-2">
        {seats.map((seat) => {
          const active = state.phase === 'playing' && state.turnSeat === seat.seatIndex;
          return (
            <div
              key={seat.seatIndex}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border ${
                active
                  ? 'bg-[#2a1a0e]/95 border-[#e7c067]/75'
                  : 'bg-[#132219]/85 border-[#d4a84b]/20'
              }`}
            >
              <AvatarBadge avatar={seat.avatar} size="sm" activeTurn={active} />
              <div>
                <div className="text-xs font-bold text-[#f5efe2]">
                  {seat.nickname} ({seat.seatIndex === 0 ? 'X' : 'O'})
                </div>
                <div className="text-[11px] text-[#f0cf80] tabular-nums">
                  {state.scores[seat.seatIndex]} / {state.targetWins}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-xs font-bold text-[#f6dc93] tabular-nums">
        {t.round} {state.roundNumber} ·{' '}
        {matchMode === 'local2p' && activeSeat
          ? `${t.playerTurnNamed} ${activeSeat.nickname}`
          : canInteract
            ? t.yourTurn
            : t.waitingForTurn}
      </div>

      <div dir="ltr" className="relative wood-panel rounded-3xl p-4 w-full max-w-[340px]">
        <div className="grid grid-cols-3 gap-2.5 felt-surface p-3 rounded-2xl border border-[#d4a84b]/30">
          {state.board.map((cell, idx) => {
            const canClick = canInteract && cell === null;
            const isWin = winSet.has(idx);
            return (
              <button
                key={idx}
                type="button"
                disabled={!canClick}
                onClick={() => canClick && onAction({ type: 'place', index: idx })}
                className={`aspect-square rounded-2xl border flex items-center justify-center text-4xl font-display font-bold transition-all ${
                  canClick
                    ? 'bg-[#143522] border-[#d4a84b]/35 hover:border-[#f0cf80] cursor-pointer active:scale-95'
                    : 'bg-[#0f291a] border-[#d4a84b]/20 cursor-default'
                } ${isWin ? 'ring-2 ring-[#f6dc93] bg-[#2a5439]' : ''}`}
              >
                {cell === 0 && <span className="text-[#f6dc93]">X</span>}
                {cell === 1 && <span className="text-[#ef5350]">O</span>}
              </button>
            );
          })}
        </div>

        {state.phase === 'round_end' && (
          <div className="absolute inset-0 z-20 bg-black/75 rounded-3xl flex items-center justify-center p-4">
            <div className="wood-panel rounded-2xl p-5 w-full text-center space-y-3">
              <h3 className="font-display text-xl font-bold text-[#f6dc93]">
                {state.isRoundDraw
                  ? t.drawTitle
                  : `${seats[state.roundWinnerSeat ?? 0]?.nickname} ${t.won}!`}
              </h3>
              <button
                type="button"
                onClick={() => onAction({ type: 'next_round' })}
                className="gold-btn w-full py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.nextRound}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
