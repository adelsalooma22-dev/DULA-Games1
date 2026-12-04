import React, { useEffect } from 'react';
import type { Language, MatchMode, SanitizedConnect4State, TableSeat } from '../../../shared/types';
import type { Translations } from '../../i18n/translations';
import { AvatarBadge } from '../../components/AvatarBadge';
import { soundEngine } from '../../utils/audio';

interface Connect4BoardProps {
  state: SanitizedConnect4State;
  seats: TableSeat[];
  matchMode: MatchMode;
  lang: Language;
  t: Translations;
  onAction: (action: Record<string, unknown>) => void;
}

export const Connect4Board: React.FC<Connect4BoardProps> = ({
  state,
  seats,
  matchMode,
  t,
  onAction,
}) => {
  useEffect(() => {
    if (state.lastDrop) {
      soundEngine.playDominoSlam(false);
    }
  }, [state.lastDrop]);

  const canInteract =
    state.phase === 'playing' && (matchMode === 'local2p' ? true : state.turnSeat === state.mySeat);
  const activeSeat = seats.find((s) => s.seatIndex === state.turnSeat);
  const winSet = new Set((state.winCells || []).map(([r, c]) => `${r}_${c}`));

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 w-full max-w-2xl mx-auto px-3 pb-4">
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
              <div className="flex items-center gap-2">
                <span
                  className={`w-3.5 h-3.5 rounded-full border ${
                    seat.seatIndex === 0
                      ? 'bg-gradient-to-br from-[#f6dc93] to-[#b57e1a] border-[#fff1c2]'
                      : 'bg-gradient-to-br from-[#dc2626] to-[#7f1d1d] border-[#fca5a5]'
                  }`}
                />
                <span className="text-xs font-bold text-[#f5efe2]">{seat.nickname}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-xs font-bold text-[#f6dc93]">
        {state.phase === 'playing'
          ? matchMode === 'local2p' && activeSeat
            ? `${t.playerTurnNamed} ${activeSeat.nickname}`
            : canInteract
              ? t.yourTurn
              : t.waitingForTurn
          : ''}
      </div>

      <div dir="ltr" className="wood-panel rounded-3xl p-3 sm:p-5 w-full max-w-[440px]">
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 bg-[#193d28] p-2.5 sm:p-3.5 rounded-2xl border border-[#d4a84b]/35 shadow-inner">
          {state.grid.map((row, rIdx) =>
            row.map((cell, cIdx) => {
              const isWin = winSet.has(`${rIdx}_${cIdx}`);
              const colOpen = state.grid[0][cIdx] === null;
              return (
                <button
                  key={`${rIdx}_${cIdx}`}
                  type="button"
                  disabled={!canInteract || !colOpen}
                  onClick={() => canInteract && colOpen && onAction({ type: 'drop', col: cIdx })}
                  className={`aspect-square rounded-full border border-[#d4a84b]/30 shadow-inner flex items-center justify-center transition-transform ${
                    canInteract && colOpen ? 'cursor-pointer hover:ring-2 hover:ring-[#f0cf80]' : 'cursor-default'
                  } ${
                    cell === null
                      ? 'bg-[#0b1911]'
                      : cell === 0
                        ? 'bg-gradient-to-br from-[#f6dc93] via-[#d4a23d] to-[#8a5d10] shadow-[0_3px_8px_rgba(0,0,0,0.6)]'
                        : 'bg-gradient-to-br from-[#ef4444] via-[#b91c1c] to-[#6b1111] shadow-[0_3px_8px_rgba(0,0,0,0.6)]'
                  } ${isWin ? 'ring-3 ring-white scale-105' : ''}`}
                  aria-label={`Column ${cIdx + 1}`}
                />
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
};
