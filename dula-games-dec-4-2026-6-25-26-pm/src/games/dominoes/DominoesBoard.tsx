import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, Layers, RotateCcw } from 'lucide-react';
import type {
  DominoTile,
  Language,
  MatchMode,
  ReactionMessage,
  SanitizedDominoState,
  TableSeat,
} from '../../../shared/types';
import { CAFE_PHRASES } from '../../../shared/types';
import type { Translations } from '../../i18n/translations';
import { AvatarBadge } from '../../components/AvatarBadge';
import { soundEngine } from '../../utils/audio';
import { DominoTileView } from './DominoTileView';

interface DominoesBoardProps {
  state: SanitizedDominoState;
  seats: TableSeat[];
  matchMode: MatchMode;
  reactions: ReactionMessage[];
  lang: Language;
  t: Translations;
  hapticsEnabled: boolean;
  onAction: (action: Record<string, unknown>) => void;
}

export const DominoesBoard: React.FC<DominoesBoardProps> = ({
  state,
  seats,
  matchMode,
  reactions,
  lang,
  t,
  hapticsEnabled,
  onAction,
}) => {
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [slamShake, setSlamShake] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [handRevealedForSeat, setHandRevealedForSeat] = useState<number>(0);
  const prevBoardLenRef = useRef(state.board.length);
  const boardScrollRef = useRef<HTMLDivElement>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  const [dragState, setDragState] = useState<{
    tile: DominoTile;
    x: number;
    y: number;
    overSide: 'left' | 'right' | null;
  } | null>(null);
  const leftDropRef = useRef<HTMLButtonElement>(null);
  const rightDropRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => {
      clearInterval(id);
      if (dragCleanupRef.current) dragCleanupRef.current();
    };
  }, []);

  useEffect(() => {
    if (state.board.length > prevBoardLenRef.current) {
      const last = state.board.find((p) => p.id === state.lastPlayedTileId);
      const isDouble = Boolean(last?.isDouble);
      soundEngine.playDominoSlam(isDouble);
      if (hapticsEnabled && navigator.vibrate) {
        navigator.vibrate(isDouble ? [24, 20, 24] : 18);
      }
      setSlamShake(true);
      const timer = setTimeout(() => setSlamShake(false), 240);
      prevBoardLenRef.current = state.board.length;
      return () => clearTimeout(timer);
    }
    prevBoardLenRef.current = state.board.length;
  }, [state.board, state.lastPlayedTileId, hapticsEnabled]);

  useEffect(() => {
    if (state.turnSeat === state.mySeat && state.phase === 'playing') {
      soundEngine.playTurnChime();
    }
    setSelectedTileId(null);
  }, [state.turnSeat, state.mySeat, state.phase, state.board.length]);

  useEffect(() => {
    if (matchMode === 'local2p' && state.phase === 'playing') {
      setHandRevealedForSeat((prev) => (prev === state.turnSeat ? prev : -1));
    } else {
      setHandRevealedForSeat(state.mySeat);
    }
  }, [matchMode, state.turnSeat, state.mySeat, state.phase, state.roundNumber]);

  const isLocal2pHidden =
    matchMode === 'local2p' && state.phase === 'playing' && handRevealedForSeat !== state.turnSeat;

  const isMyTurn = state.phase === 'playing' && state.turnSeat === state.mySeat && !isLocal2pHidden;

  const canPlaySide = (tile: DominoTile, side: 'left' | 'right'): boolean => {
    if (state.leftEnd === null || state.rightEnd === null) return true;
    const end = side === 'left' ? state.leftEnd : state.rightEnd;
    return tile.a === end || tile.b === end;
  };

  const playableIds = useMemo(() => {
    const set = new Set<string>();
    if (!isMyTurn) return set;
    for (const tile of state.myHand) {
      if (canPlaySide(tile, 'left') || canPlaySide(tile, 'right')) {
        set.add(tile.id);
      }
    }
    return set;
  }, [isMyTurn, state.myHand, state.leftEnd, state.rightEnd]);

  const hasAnyPlayable = playableIds.size > 0;
  const selectedTile = state.myHand.find((tile) => tile.id === selectedTileId) || null;

  const canSelectedLeft = selectedTile ? canPlaySide(selectedTile, 'left') : false;
  const canSelectedRight = selectedTile ? canPlaySide(selectedTile, 'right') : false;

  const handleTileTap = (tile: DominoTile) => {
    if (!isMyTurn || !playableIds.has(tile.id)) return;
    if (state.board.length === 0) {
      onAction({ type: 'play', tileId: tile.id, side: 'left' });
      return;
    }
    const leftOk = canPlaySide(tile, 'left');
    const rightOk = canPlaySide(tile, 'right');

    if (leftOk && !rightOk) {
      onAction({ type: 'play', tileId: tile.id, side: 'left' });
      setSelectedTileId(null);
    } else if (rightOk && !leftOk) {
      onAction({ type: 'play', tileId: tile.id, side: 'right' });
      setSelectedTileId(null);
    } else {
      setSelectedTileId((prev) => (prev === tile.id ? null : tile.id));
    }
  };

  const startDrag = (tile: DominoTile, e: React.PointerEvent) => {
    if (!isMyTurn || !playableIds.has(tile.id)) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const startX = e.clientX;
    const startY = e.clientY;
    let dragging = false;

    const detectZone = (cx: number, cy: number): 'left' | 'right' | null => {
      const checkRect = (el: HTMLElement | null) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return cx >= r.left - 24 && cx <= r.right + 24 && cy >= r.top - 24 && cy <= r.bottom + 24;
      };
      if (canPlaySide(tile, 'left') && checkRect(leftDropRef.current)) return 'left';
      if (canPlaySide(tile, 'right') && checkRect(rightDropRef.current)) return 'right';
      return null;
    };

    const onMove = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (dist > 14) {
        dragging = true;
        setDragState({
          tile,
          x: ev.clientX,
          y: ev.clientY,
          overSide: detectZone(ev.clientX, ev.clientY),
        });
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      dragCleanupRef.current = null;
    };

    const onUp = (ev: PointerEvent) => {
      cleanup();
      if (dragging) {
        const zone = detectZone(ev.clientX, ev.clientY);
        setDragState(null);
        if (zone) {
          onAction({ type: 'play', tileId: tile.id, side: zone });
          setSelectedTileId(null);
        } else if (state.board.length === 0 && ev.clientY < window.innerHeight * 0.72) {
          onAction({ type: 'play', tileId: tile.id, side: 'left' });
        }
      }
    };

    if (dragCleanupRef.current) dragCleanupRef.current();
    dragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const opponents = useMemo(() => {
    const total = seats.length;
    const list: TableSeat[] = [];
    for (let offset = 1; offset < total; offset++) {
      const s = seats.find((seat) => seat.seatIndex === (state.mySeat + offset) % total);
      if (s) list.push(s);
    }
    return list;
  }, [seats, state.mySeat]);

  const mySeatObj = seats.find((s) => s.seatIndex === state.mySeat);

  const getLatestReactionForSeat = (seatIdx: number) => {
    const recent = reactions
      .filter((r) => r.seatIndex === seatIdx && now - r.timestamp < 4500)
      .slice(-1)[0];
    if (!recent) return null;
    const phrase = CAFE_PHRASES.find((p) => p.key === recent.phraseKey);
    return {
      emoji: recent.emoji || phrase?.emoji || '☕',
      text: phrase ? (lang === 'ar' ? phrase.ar : phrase.en) : '',
    };
  };

  const renderOpponentChip = (opp: TableSeat) => {
    const isTurn = state.phase === 'playing' && state.turnSeat === opp.seatIndex;
    const handCount = state.handCounts[opp.seatIndex] ?? 0;
    const score =
      state.mode === '4p_teams' ? state.teamScores[opp.team] : state.scores[opp.seatIndex] ?? 0;
    const rx = getLatestReactionForSeat(opp.seatIndex);

    return (
      <div
        key={opp.seatIndex}
        className={`relative flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border transition-colors ${
          isTurn
            ? 'bg-[#2a1a0e]/95 border-[#e7c067]/70 shadow-[0_0_16px_rgba(231,192,103,0.2)]'
            : 'bg-[#132219]/85 border-[#d4a84b]/20'
        }`}
      >
        <AvatarBadge
          avatar={opp.avatar}
          size="sm"
          activeTurn={isTurn}
          disconnected={!opp.connected}
        />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-[#f5efe2] truncate max-w-[92px]">
              {opp.nickname}
            </span>
            {state.mode === '4p_teams' && (
              <span className="text-[10px] text-[#e7c067]">
                {opp.team === 0 ? t.teamA : t.teamB}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#c7b89c] tabular-nums">
            <span>
              {handCount} {lang === 'ar' ? 'ورقة' : 'tiles'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#f0cf80] font-semibold">
              {score} {lang === 'ar' ? 'نقطة' : 'pts'}
            </span>
          </div>
        </div>

        {/* Floating Reaction Bubble */}
        {rx && (
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 z-30 px-2.5 py-1 rounded-xl bg-[#f6dc93] text-[#1f1307] text-xs font-bold shadow-lg whitespace-nowrap flex items-center gap-1">
            <span>{rx.emoji}</span>
            {rx.text && <span>{rx.text}</span>}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`flex-1 flex flex-col gap-2.5 w-full max-w-6xl mx-auto px-2 sm:px-4 pb-3 ${slamShake ? 'animate-slam' : ''}`}>
      {/* Top Opponents & Score Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {opponents.map(renderOpponentChip)}
        </div>

        <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-[#1a1109]/85 border border-[#d4a84b]/25 text-xs tabular-nums">
          <span>
            {t.round} <strong>{state.roundNumber}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {t.target}: <strong className="text-[#f0cf80]">{state.targetScore}</strong>
          </span>
          {state.boneyardCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1 text-[#e7c067]">
                <Layers className="w-3.5 h-3.5" />
                {t.boneyard}: <strong>{state.boneyardCount}</strong>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Main Walnut & Green Felt Domino Table */}
      <div className="relative flex-1 min-h-[250px] sm:min-h-[320px] wood-panel rounded-3xl p-2.5 sm:p-4 flex flex-col">
        <div
          dir="ltr"
          className="relative flex-1 felt-surface rounded-2xl border border-[#d4a84b]/20 flex flex-col justify-between overflow-hidden p-3"
        >
          {/* Turn Status Banner inside table */}
          <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="flex items-center justify-between gap-2 z-10">
            <div
              className={`text-xs sm:text-sm font-bold flex items-center gap-2 ${
                isMyTurn ? 'text-[#f6dc93]' : 'text-[#c7b89c]'
              }`}
            >
              <span>
                {matchMode === 'local2p' && mySeatObj
                  ? `${t.playerTurnNamed} ${mySeatObj.nickname}`
                  : isMyTurn
                    ? t.yourTurn
                    : t.waitingForTurn}
              </span>
            </div>

            {state.leftEnd !== null && state.rightEnd !== null && (
              <div className="text-xs text-[#dfd2b8] font-mono-num flex items-center gap-2 bg-black/30 px-2.5 py-1 rounded-lg">
                <span>L:{state.leftEnd}</span>
                <span>|</span>
                <span>R:{state.rightEnd}</span>
              </div>
            )}
          </div>

          {/* Center Domino Chain & Left/Right Drop Zones */}
          <div className="relative flex-1 flex items-center justify-center my-2">
            {state.board.length === 0 ? (
              <button
                type="button"
                onClick={() => {
                  if (selectedTile && isMyTurn) {
                    onAction({ type: 'play', tileId: selectedTile.id, side: 'left' });
                  }
                }}
                className={`px-6 py-8 rounded-2xl border-2 border-dashed transition-colors text-center ${
                  selectedTile && isMyTurn
                    ? 'border-[#f0cf80] bg-[#e7c067]/15 text-[#f6dc93] cursor-pointer'
                    : 'border-[#d4a84b]/30 text-[#d8ccb4]/75 cursor-default'
                }`}
              >
                <p className="text-sm font-semibold">{t.selectTileHint}</p>
              </button>
            ) : (
              <div className="w-full flex items-center gap-2">
                {/* Left End Drop Target */}
                <button
                  ref={leftDropRef}
                  type="button"
                  disabled={!selectedTile || !canSelectedLeft || !isMyTurn}
                  onClick={() => {
                    if (selectedTile && canSelectedLeft && isMyTurn) {
                      onAction({ type: 'play', tileId: selectedTile.id, side: 'left' });
                      setSelectedTileId(null);
                    }
                  }}
                  className={`shrink-0 w-12 h-16 rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-xs font-bold transition-all ${
                    (selectedTile && canSelectedLeft && isMyTurn) || dragState?.overSide === 'left'
                      ? 'border-[#f6dc93] bg-[#e7c067]/25 text-[#fff4d1] scale-105 cursor-pointer shadow-[0_0_18px_rgba(231,192,103,0.4)]'
                      : 'border-[#d4a84b]/20 text-[#d4a84b]/50 opacity-60 cursor-default'
                  }`}
                  title={t.playLeft}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="font-mono-num text-sm">{state.leftEnd}</span>
                </button>

                {/* Scrollable Centered Chain */}
                <div
                  ref={boardScrollRef}
                  className="flex-1 overflow-x-auto cafe-scroll py-3 px-2 flex items-center justify-start sm:justify-center gap-1"
                >
                  <div className="inline-flex items-center gap-1 mx-auto">
                    {state.board.map((placed) => (
                      <DominoTileView
                        key={placed.id}
                        a={placed.a}
                        b={placed.b}
                        orientation={placed.isDouble ? 'vertical' : 'horizontal'}
                        size="sm"
                        isNew={placed.id === state.lastPlayedTileId}
                      />
                    ))}
                  </div>
                </div>

                {/* Right End Drop Target */}
                <button
                  ref={rightDropRef}
                  type="button"
                  disabled={!selectedTile || !canSelectedRight || !isMyTurn}
                  onClick={() => {
                    if (selectedTile && canSelectedRight && isMyTurn) {
                      onAction({ type: 'play', tileId: selectedTile.id, side: 'right' });
                      setSelectedTileId(null);
                    }
                  }}
                  className={`shrink-0 w-12 h-16 rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-xs font-bold transition-all ${
                    (selectedTile && canSelectedRight && isMyTurn) || dragState?.overSide === 'right'
                      ? 'border-[#f6dc93] bg-[#e7c067]/25 text-[#fff4d1] scale-105 cursor-pointer shadow-[0_0_18px_rgba(231,192,103,0.4)]'
                      : 'border-[#d4a84b]/20 text-[#d4a84b]/50 opacity-60 cursor-default'
                  }`}
                  title={t.playRight}
                >
                  <ArrowRight className="w-4 h-4" />
                  <span className="font-mono-num text-sm">{state.rightEnd}</span>
                </button>
              </div>
            )}
          </div>

          {/* Left/Right Choice Pill-Free Helper Bar when a tile matches both ends */}
          {selectedTile && isMyTurn && state.board.length > 0 && (
            <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="flex items-center justify-center gap-3 z-10 pb-1">
              {canSelectedLeft && (
                <button
                  type="button"
                  onClick={() => {
                    onAction({ type: 'play', tileId: selectedTile.id, side: 'left' });
                    setSelectedTileId(null);
                  }}
                  className="gold-btn px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>
                    {t.playLeft} ({state.leftEnd})
                  </span>
                </button>
              )}
              {canSelectedRight && (
                <button
                  type="button"
                  onClick={() => {
                    onAction({ type: 'play', tileId: selectedTile.id, side: 'right' });
                    setSelectedTileId(null);
                  }}
                  className="gold-btn px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <span>
                    {t.playRight} ({state.rightEnd})
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Round Summary Overlay inside table */}
          {state.phase === 'round_end' && state.roundSummary && (
            <div
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
              className="absolute inset-0 z-20 bg-black/75 flex items-center justify-center p-4"
            >
              <div className="wood-panel rounded-2xl p-5 max-w-md w-full text-center space-y-4">
                <h3 className="font-display text-2xl font-bold text-[#f6dc93]">
                  {t.roundSummary} #{state.roundSummary.roundNumber}
                </h3>
                <p className="text-sm text-[#e5d9c3]">
                  {state.roundSummary.isDraw
                    ? t.roundDrawReason
                    : state.roundSummary.reason === 'domino'
                      ? t.dominoWinReason
                      : t.blockedWinReason}
                </p>

                <div className="space-y-1.5 bg-black/30 rounded-xl p-3 text-xs tabular-nums">
                  {seats.map((s) => (
                    <div key={s.seatIndex} className="flex items-center justify-between">
                      <span className="font-semibold text-[#f5efe2]">
                        {s.nickname}
                        {state.roundSummary?.winnerSeat === s.seatIndex && ' ★'}
                      </span>
                      <span className="text-[#c7b89c]">
                        {t.remainingPips}:{' '}
                        <strong className="text-[#f0cf80]">
                          {state.roundSummary?.remainingPipsBySeat[s.seatIndex] ?? 0}
                        </strong>
                      </span>
                    </div>
                  ))}
                </div>

                {!state.roundSummary.isDraw && (
                  <div className="text-sm font-bold text-[#e7c067]">
                    +{state.roundSummary.pointsAwarded} {t.points}
                  </div>
                )}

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

      {/* Bottom Player Rack: My Profile + Hand + Draw/Pass Action */}
      <div className="wood-panel rounded-2xl p-3 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {mySeatObj && (
              <AvatarBadge
                avatar={mySeatObj.avatar}
                size="sm"
                activeTurn={isMyTurn}
              />
            )}
            <div>
              <div className="text-xs font-bold text-[#f6dc93] flex items-center gap-2">
                <span>{mySeatObj?.nickname}</span>
                {state.mode === '4p_teams' && mySeatObj && (
                  <span className="text-[11px] text-[#d4a84b]">
                    {mySeatObj.team === 0 ? t.teamA : t.teamB}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-[#c7b89c] tabular-nums">
                {t.score}:{' '}
                <strong className="text-[#f0cf80]">
                  {state.mode === '4p_teams' && mySeatObj
                    ? state.teamScores[mySeatObj.team]
                    : state.scores[state.mySeat] ?? 0}
                </strong>{' '}
                / {state.targetScore}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isMyTurn && !hasAnyPlayable && state.boneyardCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTileDraw();
                  onAction({ type: 'draw' });
                }}
                className="gold-btn px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5"
              >
                <Layers className="w-4 h-4" />
                <span>
                  {t.drawTile} ({state.boneyardCount})
                </span>
              </button>
            )}
            {isMyTurn && !hasAnyPlayable && state.boneyardCount === 0 && (
              <button
                type="button"
                onClick={() => onAction({ type: 'pass' })}
                className="px-4 py-2.5 rounded-xl bg-amber-900/80 border border-[#e7c067]/50 text-[#f6dc93] text-xs sm:text-sm font-bold hover:bg-amber-800"
              >
                {t.passTurn}
              </button>
            )}
          </div>
        </div>

        {isLocal2pHidden ? (
          <div className="py-4 px-3 rounded-xl bg-[#101e15] border border-[#d4a84b]/30 text-center space-y-2.5">
            <p className="text-sm font-bold text-[#f6dc93]">
              {t.passDeviceTitle} {mySeatObj?.nickname}
            </p>
            <p className="text-xs text-[#cbbda4]">{t.passDeviceSub}</p>
            <button
              type="button"
              onClick={() => setHandRevealedForSeat(state.turnSeat)}
              className="gold-btn min-h-[42px] px-5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              <span>{t.revealHandBtn}</span>
            </button>
          </div>
        ) : (
          <div
            dir="ltr"
            className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto cafe-scroll py-2 px-1"
          >
            {state.myHand.map((tile) => {
              const isPlayable = playableIds.has(tile.id);
              return (
                <DominoTileView
                  key={tile.id}
                  a={tile.a}
                  b={tile.b}
                  orientation="vertical"
                  size="md"
                  playable={isPlayable}
                  selected={selectedTileId === tile.id}
                  onClick={() => handleTileTap(tile)}
                  onPointerDown={(e) => startDrag(tile, e)}
                  className={!isMyTurn || !isPlayable ? 'opacity-70' : ''}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Drag Ghost */}
      {dragState && (
        <div
          className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 scale-110"
          style={{ left: dragState.x, top: dragState.y }}
        >
          <DominoTileView a={dragState.tile.a} b={dragState.tile.b} orientation="vertical" size="md" selected />
        </div>
      )}
    </div>
  );
};
