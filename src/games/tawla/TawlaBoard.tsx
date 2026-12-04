import React, { useEffect, useMemo, useState } from 'react';
import { Dices } from 'lucide-react';
import type { Language, MatchMode, SanitizedTawlaState, TableSeat } from '../../../shared/types';
import type { Translations } from '../../i18n/translations';
import { AvatarBadge } from '../../components/AvatarBadge';
import { soundEngine } from '../../utils/audio';

interface TawlaBoardProps {
  state: SanitizedTawlaState;
  seats: TableSeat[];
  matchMode: MatchMode;
  lang: Language;
  t: Translations;
  onAction: (action: Record<string, unknown>) => void;
}

export const TawlaBoard: React.FC<TawlaBoardProps> = ({
  state,
  seats,
  matchMode,
  t,
  onAction,
}) => {
  const [selectedFrom, setSelectedFrom] = useState<number | null>(null);

  useEffect(() => {
    setSelectedFrom(null);
  }, [state.turnSeat, state.phase, state.remainingDice.length]);

  useEffect(() => {
    if ((state.turnSeat === state.mySeat || matchMode === 'local2p') && state.phase === 'rolling') {
      soundEngine.playTurnChime();
    }
  }, [state.turnSeat, state.mySeat, state.phase, matchMode]);

  const activeSeat = seats.find((s) => s.seatIndex === state.turnSeat);
  const canInteract =
    state.phase !== 'match_end' && (matchMode === 'local2p' ? true : state.turnSeat === state.mySeat);

  const legalFromSet = useMemo(() => {
    const s = new Set<number>();
    for (const m of state.legalMoves) s.add(m.from);
    return s;
  }, [state.legalMoves]);

  const targetMovesForSelected = useMemo(() => {
    if (selectedFrom === null) return [];
    return state.legalMoves.filter((m) => m.from === selectedFrom);
  }, [selectedFrom, state.legalMoves]);

  const handlePointClick = (pointIdx: number) => {
    if (!canInteract || state.phase !== 'moving') return;

    if (selectedFrom !== null) {
      const move = targetMovesForSelected.find((m) => m.to === pointIdx);
      if (move) {
        soundEngine.playDominoSlam(false);
        onAction({ type: 'move', from: move.from, to: move.to, die: move.die });
        setSelectedFrom(null);
        return;
      }
    }

    if (legalFromSet.has(pointIdx)) {
      setSelectedFrom((prev) => (prev === pointIdx ? null : pointIdx));
    } else {
      setSelectedFrom(null);
    }
  };

  const handleBearOffClick = () => {
    if (!canInteract || state.phase !== 'moving' || selectedFrom === null) return;
    const move = targetMovesForSelected.find((m) => m.to === -1);
    if (move) {
      soundEngine.playDominoSlam(false);
      onAction({ type: 'move', from: move.from, to: -1, die: move.die });
      setSelectedFrom(null);
    }
  };

  const handleBarClick = () => {
    if (!canInteract || state.phase !== 'moving') return;
    if (legalFromSet.has(24)) {
      setSelectedFrom((prev) => (prev === 24 ? null : 24));
    }
  };

  const topLeft = [12, 13, 14, 15, 16, 17];
  const topRight = [18, 19, 20, 21, 22, 23];
  const bottomLeft = [11, 10, 9, 8, 7, 6];
  const bottomRight = [5, 4, 3, 2, 1, 0];

  const renderPoint = (idx: number, isTop: boolean) => {
    const val = state.points[idx];
    const owner = val > 0 ? 0 : val < 0 ? 1 : null;
    const count = Math.abs(val);
    const isSource = canInteract && legalFromSet.has(idx);
    const isSelected = selectedFrom === idx;
    const isTarget = targetMovesForSelected.some((m) => m.to === idx);
    const isDarkTriangle = idx % 2 === 0;
    const visibleCount = Math.min(count, 5);

    return (
      <button
        key={idx}
        type="button"
        onClick={() => handlePointClick(idx)}
        className={`relative flex-1 h-28 sm:h-36 flex ${
          isTop ? 'flex-col justify-start pt-1' : 'flex-col-reverse justify-start pb-1'
        } items-center cursor-pointer`}
      >
        <svg
          viewBox="0 0 40 120"
          preserveAspectRatio="none"
          className={`absolute inset-0 w-full h-full pointer-events-none ${isTop ? '' : 'rotate-180'}`}
        >
          <polygon
            points="2,0 38,0 20,108"
            fill={isDarkTriangle ? '#183f29' : '#b78b43'}
            fillOpacity={isDarkTriangle ? 0.92 : 0.78}
            stroke={isTarget ? '#f6dc93' : '#e7c067'}
            strokeOpacity={isTarget ? 1 : 0.25}
            strokeWidth={isTarget ? 2.5 : 0.8}
          />
        </svg>

        {isTarget && (
          <span
            className={`relative z-20 w-4 h-4 rounded-full bg-[#f6dc93] shadow-[0_0_12px_#f6dc93] mb-1 ${
              isTop ? 'order-last mt-auto mb-2' : 'order-last mb-auto mt-2'
            }`}
          />
        )}

        <div
          className={`relative z-10 flex ${
            isTop ? 'flex-col' : 'flex-col-reverse'
          } items-center -space-y-1.5`}
        >
          {Array.from({ length: visibleCount }).map((_, ci) => (
            <div
              key={ci}
              className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 transition-transform ${
                owner === 0
                  ? 'bg-gradient-to-br from-[#fffdf6] to-[#d9c7a1] border-[#a88a55] shadow-[0_3px_6px_rgba(0,0,0,0.5)]'
                  : 'bg-gradient-to-br from-[#3b2112] to-[#170c06] border-[#c4923a] shadow-[0_3px_6px_rgba(0,0,0,0.65)]'
              } ${isSelected && ci === visibleCount - 1 ? 'ring-2 ring-[#fff2c2] scale-110' : ''} ${
                isSource && ci === visibleCount - 1 && !isSelected ? 'ring-2 ring-[#e7c067]/80' : ''
              }`}
            />
          ))}
        </div>

        {count > 5 && (
          <span className="relative z-20 mt-1 text-[10px] font-bold px-1.5 rounded bg-black/75 text-[#f6dc93] font-mono-num">
            {count}
          </span>
        )}
      </button>
    );
  };

  const canBearOffNow = targetMovesForSelected.some((m) => m.to === -1);

  return (
    <div className="flex-1 flex flex-col gap-3 w-full max-w-5xl mx-auto px-2 sm:px-4 pb-3">
      {/* Players HUD */}
      <div className="flex items-center justify-between gap-2">
        {seats.map((seat) => {
          const active = state.turnSeat === seat.seatIndex && state.phase !== 'match_end';
          return (
            <div
              key={seat.seatIndex}
              className={`flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border ${
                active
                  ? 'bg-[#2a1a0e]/95 border-[#e7c067]/75'
                  : 'bg-[#132219]/85 border-[#d4a84b]/20'
              }`}
            >
              <AvatarBadge avatar={seat.avatar} size="sm" activeTurn={active} />
              <div>
                <div className="text-xs font-bold text-[#f5efe2] flex items-center gap-1.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full inline-block border ${
                      seat.seatIndex === 0
                        ? 'bg-[#f8f0dc] border-[#a88a55]'
                        : 'bg-[#2b170b] border-[#d4a84b]'
                    }`}
                  />
                  <span className="truncate max-w-[100px]">{seat.nickname}</span>
                </div>
                <div className="text-[11px] text-[#c7b89c] tabular-nums">
                  {t.bearOff}: <strong className="text-[#f0cf80]">{state.off[seat.seatIndex]}/15</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inlaid Walnut & Green Tawla Board */}
      <div dir="ltr" className="wood-panel rounded-3xl p-2.5 sm:p-4 flex flex-col gap-3">
        <div className="felt-surface rounded-2xl border border-[#d4a84b]/30 p-2 sm:p-3 flex flex-col gap-2">
          <div className="flex items-stretch gap-1.5 sm:gap-2">
            <div className="flex-1 flex gap-0.5 sm:gap-1">{topLeft.map((i) => renderPoint(i, true))}</div>
            <div className="w-8 sm:w-11 bg-[#25150b] rounded-lg border border-[#d4a84b]/25 flex flex-col items-center justify-center gap-1 py-2">
              {state.bar[1] > 0 && (
                <button
                  type="button"
                  onClick={handleBarClick}
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#241309] border-2 border-[#d4a84b] text-[10px] font-bold text-[#f6dc93] flex items-center justify-center ${
                    selectedFrom === 24 && state.turnSeat === 1 ? 'ring-2 ring-white scale-110' : ''
                  }`}
                >
                  {state.bar[1]}
                </button>
              )}
            </div>
            <div className="flex-1 flex gap-0.5 sm:gap-1">{topRight.map((i) => renderPoint(i, true))}</div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 py-1.5 bg-black/25 rounded-xl px-3">
            {state.dice.length > 0 && (
              <div className="flex items-center gap-2">
                {state.dice.map((d, idx) => {
                  const isUsed = state.diceUsed[idx] ?? false;
                  return (
                    <div
                      key={idx}
                      className={`w-9 h-9 rounded-lg domino-ivory flex items-center justify-center font-mono-num font-bold text-lg text-[#1f1308] ${
                        isUsed ? 'opacity-35 scale-90' : ''
                      }`}
                    >
                      {d}
                    </div>
                  );
                })}
              </div>
            )}

            {canInteract && state.phase === 'rolling' && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playDiceRoll();
                  onAction({ type: 'roll' });
                }}
                className="gold-btn px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2"
              >
                <Dices className="w-4 h-4" />
                <span>
                  {matchMode === 'local2p' && activeSeat
                    ? `${t.rollDice} (${activeSeat.nickname})`
                    : t.rollDice}
                </span>
              </button>
            )}

            {!canInteract && state.phase !== 'match_end' && (
              <span className="text-xs text-[#c7b89c] font-semibold">{t.waitingForTurn}</span>
            )}

            {canBearOffNow && (
              <button
                type="button"
                onClick={handleBearOffClick}
                className="gold-btn px-4 py-2 rounded-xl text-xs font-bold"
              >
                {t.bearOff}
              </button>
            )}
          </div>

          <div className="flex items-stretch gap-1.5 sm:gap-2">
            <div className="flex-1 flex gap-0.5 sm:gap-1">{bottomLeft.map((i) => renderPoint(i, false))}</div>
            <div className="w-8 sm:w-11 bg-[#25150b] rounded-lg border border-[#d4a84b]/25 flex flex-col items-center justify-center gap-1 py-2">
              {state.bar[0] > 0 && (
                <button
                  type="button"
                  onClick={handleBarClick}
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#f5ebd4] border-2 border-[#a88a55] text-[10px] font-bold text-[#1f1308] flex items-center justify-center ${
                    selectedFrom === 24 && state.turnSeat === 0 ? 'ring-2 ring-[#e7c067] scale-110' : ''
                  }`}
                >
                  {state.bar[0]}
                </button>
              )}
            </div>
            <div className="flex-1 flex gap-0.5 sm:gap-1">{bottomRight.map((i) => renderPoint(i, false))}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
