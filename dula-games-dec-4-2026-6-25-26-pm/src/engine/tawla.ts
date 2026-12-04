import type { BotDifficulty, SanitizedTawlaState, TawlaMove } from '../../shared/types';

export interface TawlaEngineState {
  gameId: 'tawla';
  phase: 'rolling' | 'moving' | 'match_end';
  turnSeat: number;
  points: number[];
  bar: [number, number];
  off: [number, number];
  dice: number[];
  diceUsed: boolean[];
  remainingDice: number[];
  lastMove: TawlaMove | null;
  winnerSeats: number[];
  winType?: 'normal' | 'mars';
}

function initialPoints(): number[] {
  const pts = Array(24).fill(0);
  pts[23] = 2;
  pts[12] = 5;
  pts[7] = 3;
  pts[5] = 5;
  pts[0] = -2;
  pts[11] = -5;
  pts[16] = -3;
  pts[18] = -5;
  return pts;
}

export function createTawlaGame(): TawlaEngineState {
  return {
    gameId: 'tawla',
    phase: 'rolling',
    turnSeat: 0,
    points: initialPoints(),
    bar: [0, 0],
    off: [0, 0],
    dice: [],
    diceUsed: [],
    remainingDice: [],
    lastMove: null,
    winnerSeats: [],
  };
}

function cloneBoard(state: { points: number[]; bar: [number, number]; off: [number, number] }) {
  return {
    points: [...state.points],
    bar: [...state.bar] as [number, number],
    off: [...state.off] as [number, number],
  };
}

function isPointOpen(points: number[], pointIdx: number, seat: number): boolean {
  if (pointIdx < 0 || pointIdx > 23) return false;
  const val = points[pointIdx];
  return seat === 0 ? val >= -1 : val <= 1;
}

function allInHomeBoard(points: number[], bar: [number, number], seat: number): boolean {
  if (bar[seat] > 0) return false;
  if (seat === 0) {
    for (let i = 6; i < 24; i++) if (points[i] > 0) return false;
    return true;
  }
  for (let i = 0; i < 18; i++) if (points[i] < 0) return false;
  return true;
}

function hasCheckerHigherThan(points: number[], pointIdx: number, seat: number): boolean {
  if (seat === 0) {
    for (let i = pointIdx + 1; i <= 5; i++) if (points[i] > 0) return true;
    return false;
  }
  for (let i = 18; i < pointIdx; i++) if (points[i] < 0) return true;
  return false;
}

function getSingleDieMoves(points: number[], bar: [number, number], seat: number, die: number): TawlaMove[] {
  const moves: TawlaMove[] = [];
  if (bar[seat] > 0) {
    const entryIdx = seat === 0 ? 24 - die : die - 1;
    if (isPointOpen(points, entryIdx, seat)) moves.push({ from: 24, to: entryIdx, die });
    return moves;
  }

  const canBearOff = allInHomeBoard(points, bar, seat);
  for (let i = 0; i < 24; i++) {
    const count = points[i];
    if (seat === 0 && count <= 0) continue;
    if (seat === 1 && count >= 0) continue;

    const target = seat === 0 ? i - die : i + die;
    if (target >= 0 && target <= 23) {
      if (isPointOpen(points, target, seat)) moves.push({ from: i, to: target, die });
    } else if (canBearOff) {
      const exactBear = seat === 0 ? target === -1 : target === 24;
      if (exactBear || !hasCheckerHigherThan(points, i, seat)) {
        moves.push({ from: i, to: -1, die });
      }
    }
  }
  return moves;
}

function simulateSingleMove(
  board: { points: number[]; bar: [number, number]; off: [number, number] },
  seat: number,
  move: TawlaMove,
) {
  const next = cloneBoard(board);
  const opp = 1 - seat;
  if (move.from === 24) next.bar[seat] -= 1;
  else next.points[move.from] += seat === 0 ? -1 : 1;

  if (move.to === -1) {
    next.off[seat] += 1;
  } else {
    const destVal = next.points[move.to];
    if (seat === 0 && destVal === -1) {
      next.points[move.to] = 1;
      next.bar[opp] += 1;
    } else if (seat === 1 && destVal === 1) {
      next.points[move.to] = -1;
      next.bar[opp] += 1;
    } else {
      next.points[move.to] += seat === 0 ? 1 : -1;
    }
  }
  return next;
}

function maxDiceUsable(
  board: { points: number[]; bar: [number, number]; off: [number, number] },
  seat: number,
  remainingDice: number[],
): number {
  if (remainingDice.length === 0) return 0;
  let best = 0;
  const seenDice = new Set<number>();
  for (let i = 0; i < remainingDice.length; i++) {
    const die = remainingDice[i];
    if (seenDice.has(die)) continue;
    seenDice.add(die);
    const moves = getSingleDieMoves(board.points, board.bar, seat, die);
    for (const m of moves) {
      const nextBoard = simulateSingleMove(board, seat, m);
      const rest = [...remainingDice.slice(0, i), ...remainingDice.slice(i + 1)];
      const used = 1 + maxDiceUsable(nextBoard, seat, rest);
      if (used > best) best = used;
      if (best === remainingDice.length) return best;
    }
  }
  return best;
}

export function getLegalTawlaMoves(state: TawlaEngineState): TawlaMove[] {
  if (state.phase !== 'moving' || state.remainingDice.length === 0) return [];
  const seat = state.turnSeat;
  const board = { points: state.points, bar: state.bar, off: state.off };
  const targetMax = maxDiceUsable(board, seat, state.remainingDice);
  if (targetMax === 0) return [];

  const candidateMoves: Array<{ move: TawlaMove }> = [];
  const seenMoves = new Set<string>();

  for (let i = 0; i < state.remainingDice.length; i++) {
    const die = state.remainingDice[i];
    const moves = getSingleDieMoves(board.points, board.bar, seat, die);
    for (const m of moves) {
      const key = `${m.from}_${m.to}_${m.die}`;
      if (seenMoves.has(key)) continue;
      seenMoves.add(key);
      const nextBoard = simulateSingleMove(board, seat, m);
      const rest = [...state.remainingDice.slice(0, i), ...state.remainingDice.slice(i + 1)];
      const total = 1 + maxDiceUsable(nextBoard, seat, rest);
      if (total === targetMax) {
        candidateMoves.push({ move: m });
      }
    }
  }

  if (targetMax === 1 && state.remainingDice.length === 2 && state.remainingDice[0] !== state.remainingDice[1]) {
    const maxDie = Math.max(...state.remainingDice);
    if (candidateMoves.some((c) => c.move.die === maxDie)) {
      return candidateMoves.filter((c) => c.move.die === maxDie).map((c) => c.move);
    }
  }

  return candidateMoves.map((c) => c.move);
}

export function applyTawlaAction(
  state: TawlaEngineState,
  seatIndex: number,
  action: { type: 'roll' } | { type: 'move'; from: number; to: number; die: number },
): { ok: boolean; state: TawlaEngineState; error?: string; passedNoMoves?: boolean } {
  if (state.phase === 'match_end') return { ok: false, state, error: 'Match ended' };
  if (seatIndex !== state.turnSeat) return { ok: false, state, error: 'Not your turn' };

  if (action.type === 'roll') {
    if (state.phase !== 'rolling') return { ok: false, state, error: 'Already rolled' };
    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = 1 + Math.floor(Math.random() * 6);
    const isDouble = d1 === d2;
    const dice = isDouble ? [d1, d1, d1, d1] : [d1, d2];
    const diceUsed = dice.map(() => false);
    const remainingDice = [...dice];

    const rolledState: TawlaEngineState = {
      ...state,
      phase: 'moving',
      dice,
      diceUsed,
      remainingDice,
    };

    const legal = getLegalTawlaMoves(rolledState);
    if (legal.length === 0) {
      return {
        ok: true,
        passedNoMoves: true,
        state: {
          ...rolledState,
          phase: 'rolling',
          turnSeat: 1 - seatIndex,
          diceUsed: dice.map(() => true),
          remainingDice: [],
        },
      };
    }

    return { ok: true, state: rolledState };
  }

  if (state.phase !== 'moving') return { ok: false, state, error: 'Roll dice first' };
  const legal = getLegalTawlaMoves(state);
  const matched = legal.find((m) => m.from === action.from && m.to === action.to && m.die === action.die);
  if (!matched) return { ok: false, state, error: 'Illegal Tawla move' };

  const nextBoard = simulateSingleMove(
    { points: state.points, bar: state.bar, off: state.off },
    seatIndex,
    matched,
  );

  const dieIdx = state.remainingDice.indexOf(matched.die);
  const nextRemaining = [
    ...state.remainingDice.slice(0, dieIdx),
    ...state.remainingDice.slice(dieIdx + 1),
  ];

  // Mark one matching unused die in diceUsed
  const nextDiceUsed = [...state.diceUsed];
  const slotIdx = state.dice.findIndex((val, i) => val === matched.die && !nextDiceUsed[i]);
  if (slotIdx !== -1) nextDiceUsed[slotIdx] = true;

  if (nextBoard.off[seatIndex] >= 15) {
    const opp = 1 - seatIndex;
    const winType = nextBoard.off[opp] === 0 ? 'mars' : 'normal';
    return {
      ok: true,
      state: {
        ...state,
        points: nextBoard.points,
        bar: nextBoard.bar,
        off: nextBoard.off,
        diceUsed: nextDiceUsed,
        remainingDice: [],
        lastMove: matched,
        phase: 'match_end',
        winnerSeats: [seatIndex],
        winType,
      },
    };
  }

  const nextState: TawlaEngineState = {
    ...state,
    points: nextBoard.points,
    bar: nextBoard.bar,
    off: nextBoard.off,
    diceUsed: nextDiceUsed,
    remainingDice: nextRemaining,
    lastMove: matched,
  };

  if (nextRemaining.length === 0 || getLegalTawlaMoves(nextState).length === 0) {
    return {
      ok: true,
      state: {
        ...nextState,
        phase: 'rolling',
        turnSeat: 1 - seatIndex,
        remainingDice: [],
      },
    };
  }

  return { ok: true, state: nextState };
}

export function sanitizeTawlaForSeat(state: TawlaEngineState, seatIndex: number): SanitizedTawlaState {
  return {
    gameId: 'tawla',
    phase: state.phase,
    turnSeat: state.turnSeat,
    points: state.points,
    bar: state.bar,
    off: state.off,
    dice: state.dice,
    diceUsed: state.diceUsed,
    remainingDice: state.remainingDice,
    legalMoves: seatIndex === state.turnSeat ? getLegalTawlaMoves(state) : [],
    mySeat: seatIndex,
    lastMove: state.lastMove,
    winnerSeats: state.winnerSeats,
    winType: state.winType,
  };
}

function hasOpponentBehind(points: number[], bar: [number, number], pointIdx: number, seat: number): boolean {
  const opp = 1 - seat;
  if (bar[opp] > 0) {
    if (seat === 0 && pointIdx >= 18) return true;
    if (seat === 1 && pointIdx <= 5) return true;
  }
  if (seat === 0) {
    for (let i = Math.max(0, pointIdx - 6); i < pointIdx; i++) {
      if (points[i] < 0) return true;
    }
  } else {
    for (let i = pointIdx + 1; i <= Math.min(23, pointIdx + 6); i++) {
      if (points[i] > 0) return true;
    }
  }
  return false;
}

export function chooseTawlaBotAction(
  state: TawlaEngineState,
  seatIndex: number,
  difficulty: BotDifficulty,
): { type: 'roll' } | { type: 'move'; from: number; to: number; die: number } {
  if (state.phase === 'rolling') return { type: 'roll' };
  const legal = getLegalTawlaMoves(state);
  if (difficulty === 'easy' || legal.length === 1) {
    const pick = legal[Math.floor(Math.random() * legal.length)];
    return { type: 'move', ...pick };
  }

  let bestMove = legal[0];
  let bestScore = -Infinity;
  const opp = 1 - seatIndex;

  for (const m of legal) {
    const b = simulateSingleMove({ points: state.points, bar: state.bar, off: state.off }, seatIndex, m);
    let score = 0;

    score += (b.off[seatIndex] - state.off[seatIndex]) * 42;
    score += (b.bar[opp] - state.bar[opp]) * (difficulty === 'hard' ? 32 : 18);

    let consecutiveMade = 0;
    for (let i = 0; i < 24; i++) {
      const cnt = seatIndex === 0 ? b.points[i] : -b.points[i];
      if (cnt >= 2) {
        consecutiveMade += 1;
        score += 6 + (consecutiveMade >= 2 ? 4 : 0);
        const inHome = seatIndex === 0 ? i <= 5 : i >= 18;
        if (inHome) score += 6;
        // Golden 5-point
        if ((seatIndex === 0 && i === 4) || (seatIndex === 1 && i === 19)) score += 6;
      } else {
        consecutiveMade = 0;
        if (cnt === 1) {
          const threatened = difficulty === 'hard' ? hasOpponentBehind(b.points, b.bar, i, seatIndex) : true;
          score -= threatened ? (difficulty === 'hard' ? 11 : 5) : 1.5;
        }
      }
      if (cnt > 0) {
        const dist = seatIndex === 0 ? i + 1 : 24 - i;
        score -= dist * 0.25;
      }
    }

    if (difficulty === 'medium') score += Math.random() * 4;
    if (score > bestScore) {
      bestScore = score;
      bestMove = m;
    }
  }

  return { type: 'move', ...bestMove };
}
