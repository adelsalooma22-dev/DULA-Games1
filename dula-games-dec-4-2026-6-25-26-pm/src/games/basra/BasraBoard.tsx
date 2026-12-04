import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Layers, RotateCcw, Sparkles } from 'lucide-react';
import type { Language, MatchMode, PlayingCard, SanitizedBasraState, TableSeat } from '../../../shared/types';
import { previewBasraCapture } from '../../engine/basra';
import type { Translations } from '../../i18n/translations';
import { AvatarBadge } from '../../components/AvatarBadge';
import { soundEngine } from '../../utils/audio';

interface BasraBoardProps {
  state: SanitizedBasraState;
  seats: TableSeat[];
  matchMode: MatchMode;
  lang: Language;
  t: Translations;
  onAction: (action: Record<string, unknown>) => void;
}

const SUIT_META = {
  spades: { symbol: '♠', color: 'text-[#18120c]' },
  clubs: { symbol: '♣', color: 'text-[#18120c]' },
  hearts: { symbol: '♥', color: 'text-[#b5221a]' },
  diamonds: { symbol: '♦', color: 'text-[#b5221a]' },
};

const CardView: React.FC<{
  card?: PlayingCard;
  faceDown?: boolean;
  clickable?: boolean;
  highlighted?: boolean;
  onClick?: () => void;
  onHover?: (hovering: boolean) => void;
  size?: 'sm' | 'md';
}> = ({ card, faceDown = false, clickable = false, highlighted = false, onClick, onHover, size = 'md' }) => {
  const dims = size === 'sm' ? 'w-12 h-18' : 'w-16 h-24 sm:w-20 sm:h-28';

  if (faceDown || !card) {
    return (
      <div
        className={`${dims} rounded-xl domino-back border border-[#e7c067]/45 flex items-center justify-center shrink-0`}
      >
        <div className="w-7 h-11 rounded border border-[#e7c067]/35 flex items-center justify-center text-[#e7c067]/70 font-display text-xs">
          D
        </div>
      </div>
    );
  }

  const meta = SUIT_META[card.suit];
  const isKommy = card.rank === '7' && card.suit === 'diamonds';

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      disabled={!clickable}
      className={`${dims} rounded-xl bg-gradient-to-br from-[#fffdf7] to-[#efe4cc] border ${
        highlighted
          ? 'border-[#f6dc93] ring-3 ring-[#f6dc93] -translate-y-1.5 shadow-[0_0_18px_rgba(246,220,147,0.55)]'
          : isKommy
            ? 'border-[#d49f2f] ring-2 ring-[#f6dc93]'
            : 'border-[#c8b288]'
      } shadow-[0_6px_14px_rgba(0,0,0,0.45)] flex flex-col justify-between p-1.5 select-none shrink-0 transition-transform ${
        clickable
          ? 'cursor-pointer hover:-translate-y-2 active:scale-95 ring-1 ring-[#e7c067]/60'
          : 'cursor-default'
      }`}
    >
      <div className={`flex flex-col items-start leading-none font-bold text-xs sm:text-sm ${meta.color}`}>
        <span>{card.rank}</span>
        <span>{meta.symbol}</span>
      </div>
      <div className={`text-2xl sm:text-3xl self-center leading-none ${meta.color}`}>{meta.symbol}</div>
      <div className={`flex flex-col items-end leading-none font-bold text-xs sm:text-sm rotate-180 ${meta.color}`}>
        <span>{card.rank}</span>
      </div>
    </button>
  );
};

export const BasraBoard: React.FC<BasraBoardProps> = ({
  state,
  seats,
  matchMode,
  t,
  onAction,
}) => {
  const [hoveredCard, setHoveredCard] = useState<PlayingCard | null>(null);
  const [revealedSeat, setRevealedSeat] = useState<number>(0);

  useEffect(() => {
    if (state.lastCaptureInfo) {
      soundEngine.playCardSnap(state.lastCaptureInfo.wasBasra);
    }
  }, [state.lastCaptureInfo]);

  useEffect(() => {
    if (state.turnSeat === state.mySeat && state.phase === 'playing') {
      soundEngine.playTurnChime();
    }
    setHoveredCard(null);
  }, [state.turnSeat, state.mySeat, state.phase]);

  useEffect(() => {
    if (matchMode === 'local2p' && state.phase === 'playing') {
      setRevealedSeat((prev) => (prev === state.turnSeat ? prev : -1));
    } else {
      setRevealedSeat(state.mySeat);
    }
  }, [matchMode, state.turnSeat, state.mySeat, state.phase, state.roundNumber]);

  const isLocalHidden =
    matchMode === 'local2p' && state.phase === 'playing' && revealedSeat !== state.turnSeat;

  const oppSeat = seats.find((s) => s.seatIndex !== state.mySeat) || seats[1];
  const mySeatObj = seats.find((s) => s.seatIndex === state.mySeat) || seats[0];
  const isMyTurn = state.phase === 'playing' && state.turnSeat === state.mySeat && !isLocalHidden;

  const previewCaptureIds = useMemo(() => {
    if (!hoveredCard || !isMyTurn) return new Set<string>();
    const { captured } = previewBasraCapture(hoveredCard, state.tableCards);
    return new Set(captured.map((c) => c.id));
  }, [hoveredCard, isMyTurn, state.tableCards]);

  return (
    <div className="flex-1 flex flex-col gap-3 w-full max-w-4xl mx-auto px-2 sm:px-4 pb-3">
      {/* Opponent & Deck Bar */}
      <div className="flex items-center justify-between gap-2">
        {oppSeat && (
          <div
            className={`flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border ${
              state.turnSeat === oppSeat.seatIndex
                ? 'bg-[#2a1a0e]/95 border-[#e7c067]/75'
                : 'bg-[#132219]/85 border-[#d4a84b]/20'
            }`}
          >
            <AvatarBadge
              avatar={oppSeat.avatar}
              size="sm"
              activeTurn={state.turnSeat === oppSeat.seatIndex}
            />
            <div>
              <div className="text-xs font-bold text-[#f5efe2]">{oppSeat.nickname}</div>
              <div className="text-[11px] text-[#c7b89c] tabular-nums">
                {t.score}: <strong className="text-[#f0cf80]">{state.scores[oppSeat.seatIndex]}</strong>
                {' · '}
                {t.captured}: {state.capturedCounts[oppSeat.seatIndex]}
                {' · '}
                {t.basras}: {state.basraCounts[oppSeat.seatIndex]}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#1a1109]/85 border border-[#d4a84b]/25 text-xs tabular-nums">
          <Layers className="w-3.5 h-3.5 text-[#e7c067]" />
          <span>
            {t.deckLeft}: <strong className="text-[#f0cf80]">{state.deckCount}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {t.target}: <strong>{state.targetScore}</strong>
          </span>
        </div>
      </div>

      {/* Opponent Face-down Cards */}
      <div className="flex items-center justify-center gap-2">
        {Array.from({ length: state.handCounts[oppSeat?.seatIndex ?? 1] || 0 }).map((_, idx) => (
          <CardView key={idx} faceDown size="sm" />
        ))}
      </div>

      {/* Green Felt Table Cards */}
      <div className="relative flex-1 min-h-[220px] wood-panel rounded-3xl p-3 flex flex-col">
        <div className="relative flex-1 felt-surface rounded-2xl border border-[#d4a84b]/25 p-4 flex flex-col items-center justify-center gap-3">
          {state.lastCaptureInfo?.wasBasra && (
            <div className="px-4 py-1 rounded-xl bg-[#e7c067] text-[#1f1307] font-bold text-xs flex items-center gap-1.5 shadow-lg">
              <Sparkles className="w-4 h-4" />
              <span>{t.basraBonus}</span>
            </div>
          )}

          <div dir="ltr" className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {state.tableCards.length === 0 ? (
              <p className="text-xs text-[#c7b89c]/75 font-semibold">
                {isMyTurn ? t.yourTurn : t.waitingForTurn}
              </p>
            ) : (
              state.tableCards.map((card) => (
                <CardView
                  key={card.id}
                  card={card}
                  highlighted={previewCaptureIds.has(card.id)}
                />
              ))
            )}
          </div>

          {state.phase === 'round_end' && state.roundSummary && (
            <div className="absolute inset-0 z-20 bg-black/75 rounded-2xl flex items-center justify-center p-4">
              <div className="wood-panel rounded-2xl p-5 max-w-sm w-full text-center space-y-3">
                <h3 className="font-display text-2xl font-bold text-[#f6dc93]">
                  {t.roundSummary} #{state.roundSummary.roundNumber}
                </h3>
                <div className="space-y-1.5 bg-black/30 rounded-xl p-3 text-xs tabular-nums">
                  {seats.map((s) => (
                    <div key={s.seatIndex} className="flex items-center justify-between">
                      <span className="font-semibold">{s.nickname}</span>
                      <span className="text-[#f0cf80]">
                        {state.roundSummary?.capturedCounts[s.seatIndex]} · +
                        {state.roundSummary?.roundPoints[s.seatIndex]} {t.points}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onAction({ type: 'next_round' })}
                  className="gold-btn w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.nextRound}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Player Hand */}
      <div className="wood-panel rounded-2xl p-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {mySeatObj && (
              <AvatarBadge avatar={mySeatObj.avatar} size="sm" activeTurn={isMyTurn} />
            )}
            <div>
              <div className="text-xs font-bold text-[#f6dc93]">{mySeatObj?.nickname}</div>
              <div className="text-[11px] text-[#c7b89c] tabular-nums">
                {t.score}: <strong className="text-[#f0cf80]">{state.scores[state.mySeat]}</strong>
                {' · '}
                {t.captured}: {state.capturedCounts[state.mySeat]}
                {' · '}
                {t.basras}: {state.basraCounts[state.mySeat]}
              </div>
            </div>
          </div>
          <span className={`text-xs font-bold ${isMyTurn ? 'text-[#f6dc93]' : 'text-[#c7b89c]'}`}>
            {isMyTurn ? t.yourTurn : t.waitingForTurn}
          </span>
        </div>

        {isLocalHidden ? (
          <div className="py-4 px-3 rounded-xl bg-[#101e15] border border-[#d4a84b]/30 text-center space-y-2.5">
            <p className="text-sm font-bold text-[#f6dc93]">
              {t.passDeviceTitle} {mySeatObj?.nickname}
            </p>
            <p className="text-xs text-[#cbbda4]">{t.passDeviceSub}</p>
            <button
              type="button"
              onClick={() => setRevealedSeat(state.turnSeat)}
              className="gold-btn min-h-[42px] px-5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              <span>{t.revealHandBtn}</span>
            </button>
          </div>
        ) : (
          <div dir="ltr" className="flex items-center justify-center gap-2.5 sm:gap-3 py-1">
            {state.myHand.map((card) => (
              <CardView
                key={card.id}
                card={card}
                clickable={isMyTurn}
                onHover={(h) => setHoveredCard(h ? card : null)}
                onClick={() => isMyTurn && onAction({ type: 'play', cardId: card.id })}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
