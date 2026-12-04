import type {
  BotDifficulty,
  DominoMode,
  DominoRoundSummary,
  DominoTile,
  PlacedDominoTile,
  SanitizedDominoState,
} from '../../shared/types';

export interface DominoEngineState {
  gameId: 'dominoes';
  mode: DominoMode;
  playerCount: 2 | 4;
  targetScore: number;
  roundNumber: number;
  phase: 'playing' | 'round_end' | 'match_end';
  turnSeat: number;
  lastRoundWinnerSeat: number | null;
  board: PlacedDominoTile[];
  leftEnd: number | null;
  rightEnd: number | null;
  hands: DominoTile[][];
  boneyard: DominoTile[];
  scores: number[];
  teamScores: [number, number];
  consecutivePasses: number;
  lastActionText: string;
  lastPlayedTileId: string | null;
  roundSummary: DominoRoundSummary | null;
  winnerSeats: number[];
  winnerTeam: number | null;
}

function createFullDeck(): DominoTile[] {
  const deck: DominoTile[] = [];
  for (let a = 0; a <= 6; a++) {
    for (let b = a; b <= 6; b++) {
      deck.push({ id: `d_${a}_${b}`, a, b });
    }
  }
  return deck;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function tilePipSum(tile: DominoTile): number {
  return tile.a + tile.b;
}

export function handPipSum(hand: DominoTile[]): number {
  return hand.reduce((sum, t) => sum + t.a + t.b, 0);
}

export function canPlayTileOnSide(
  tile: DominoTile,
  side: 'left' | 'right',
  leftEnd: number | null,
  rightEnd: number | null,
): boolean {
  if (leftEnd === null || rightEnd === null) return true;
  const target = side === 'left' ? leftEnd : rightEnd;
  return tile.a === target || tile.b === target;
}

export function getPlayableMoves(
  hand: DominoTile[],
  leftEnd: number | null,
  rightEnd: number | null,
): Array<{ tile: DominoTile; side: 'left' | 'right' }> {
  if (leftEnd === null || rightEnd === null) {
    return hand.map((tile) => ({ tile, side: 'left' as const }));
  }
  const moves: Array<{ tile: DominoTile; side: 'left' | 'right' }> = [];
  for (const tile of hand) {
    if (tile.a === leftEnd || tile.b === leftEnd) {
      moves.push({ tile, side: 'left' });
    }
    if (tile.a === rightEnd || tile.b === rightEnd) {
      moves.push({ tile, side: 'right' });
    }
  }
  return moves;
}

function findFirstRoundStarter(hands: DominoTile[][]): number {
  for (let val = 6; val >= 0; val--) {
    for (let seat = 0; seat < hands.length; seat++) {
      if (hands[seat].some((t) => t.a === val && t.b === val)) {
        return seat;
      }
    }
  }
  let bestSeat = 0;
  let bestSum = -1;
  for (let seat = 0; seat < hands.length; seat++) {
    for (const t of hands[seat]) {
      if (t.a + t.b > bestSum) {
        bestSum = t.a + t.b;
        bestSeat = seat;
      }
    }
  }
  return bestSeat;
}

function dealDominoRound(
  mode: DominoMode,
  playerCount: 2 | 4,
  targetScore: number,
  roundNumber: number,
  scores: number[],
  teamScores: [number, number],
  starterSeat: number | null,
): DominoEngineState {
  const deck = shuffle(createFullDeck());
  const hands: DominoTile[][] = [];
  for (let s = 0; s < playerCount; s++) {
    hands.push(deck.slice(s * 7, s * 7 + 7));
  }
  const boneyard = deck.slice(playerCount * 7);
  const turnSeat = starterSeat !== null ? starterSeat : findFirstRoundStarter(hands);

  return {
    gameId: 'dominoes',
    mode,
    playerCount,
    targetScore,
    roundNumber,
    phase: 'playing',
    turnSeat,
    lastRoundWinnerSeat: null,
    board: [],
    leftEnd: null,
    rightEnd: null,
    hands,
    boneyard,
    scores: [...scores],
    teamScores: [...teamScores] as [number, number],
    consecutivePasses: 0,
    lastActionText: 'round_started',
    lastPlayedTileId: null,
    roundSummary: null,
    winnerSeats: [],
    winnerTeam: null,
  };
}

export function createDominoGame(mode: DominoMode, targetScore = 101): DominoEngineState {
  const playerCount: 2 | 4 = mode === '2p' ? 2 : 4;
  const scores = Array.from({ length: playerCount }, () => 0);
  return dealDominoRound(mode, playerCount, targetScore, 1, scores, [0, 0], null);
}

export function startNextDominoRound(state: DominoEngineState): DominoEngineState {
  if (state.phase !== 'round_end') return state;
  const starter = state.lastRoundWinnerSeat !== null ? state.lastRoundWinnerSeat : 0;
  return dealDominoRound(
    state.mode,
    state.playerCount,
    state.targetScore,
    state.roundNumber + 1,
    state.scores,
    state.teamScores,
    starter,
  );
}

function resolveRoundEnd(
  state: DominoEngineState,
  reason: 'domino' | 'blocked',
  dominoSeat: number | null,
): DominoEngineState {
  const remainingPipsBySeat = state.hands.map((h) => handPipSum(h));
  const nextScores = [...state.scores];
  const nextTeamScores: [number, number] = [...state.teamScores] as [number, number];
  let winnerSeat: number | null = null;
  let winnerTeam: number | null = null;
  let pointsAwarded = 0;
  let isDraw = false;

  if (reason === 'domino' && dominoSeat !== null) {
    winnerSeat = dominoSeat;
    if (state.mode === '4p_teams') {
      winnerTeam = dominoSeat % 2;
      const losingTeam = 1 - winnerTeam;
      pointsAwarded = remainingPipsBySeat.reduce((acc, pips, seat) => {
        return seat % 2 === losingTeam ? acc + pips : acc;
      }, 0);
      nextTeamScores[winnerTeam] += pointsAwarded;
      for (let s = 0; s < 4; s++) {
        nextScores[s] = nextTeamScores[s % 2];
      }
    } else {
      pointsAwarded = remainingPipsBySeat.reduce((acc, pips, seat) => {
        return seat !== dominoSeat ? acc + pips : acc;
      }, 0);
      nextScores[dominoSeat] += pointsAwarded;
    }
  } else {
    if (state.mode === '4p_teams') {
      const team0Pips = remainingPipsBySeat[0] + remainingPipsBySeat[2];
      const team1Pips = remainingPipsBySeat[1] + remainingPipsBySeat[3];
      if (team0Pips === team1Pips) {
        isDraw = true;
      } else {
        winnerTeam = team0Pips < team1Pips ? 0 : 1;
        winnerSeat = winnerTeam;
        pointsAwarded = winnerTeam === 0 ? team1Pips : team0Pips;
        nextTeamScores[winnerTeam] += pointsAwarded;
        for (let s = 0; s < 4; s++) {
          nextScores[s] = nextTeamScores[s % 2];
        }
      }
    } else {
      const minPips = Math.min(...remainingPipsBySeat);
      const tiedSeats = remainingPipsBySeat
        .map((p, idx) => ({ p, idx }))
        .filter((x) => x.p === minPips);
      if (tiedSeats.length > 1) {
        isDraw = true;
      } else {
        winnerSeat = tiedSeats[0].idx;
        pointsAwarded = remainingPipsBySeat.reduce((acc, pips, seat) => {
          return seat !== winnerSeat ? acc + pips : acc;
        }, 0);
        nextScores[winnerSeat] += pointsAwarded;
      }
    }
  }

  const summary: DominoRoundSummary = {
    roundNumber: state.roundNumber,
    winnerSeat,
    winnerTeam,
    reason,
    pointsAwarded,
    remainingPipsBySeat,
    isDraw,
  };

  let matchWon = false;
  let winnerSeats: number[] = [];
  let matchWinnerTeam: number | null = null;

  if (state.mode === '4p_teams') {
    if (nextTeamScores[0] >= state.targetScore || nextTeamScores[1] >= state.targetScore) {
      matchWon = true;
      matchWinnerTeam = nextTeamScores[0] >= nextTeamScores[1] ? 0 : 1;
      winnerSeats = matchWinnerTeam === 0 ? [0, 2] : [1, 3];
    }
  } else {
    for (let s = 0; s < state.playerCount; s++) {
      if (nextScores[s] >= state.targetScore) {
        matchWon = true;
        winnerSeats = [s];
        break;
      }
    }
  }

  return {
    ...state,
    scores: nextScores,
    teamScores: nextTeamScores,
    phase: matchWon ? 'match_end' : 'round_end',
    lastRoundWinnerSeat: winnerSeat,
    roundSummary: summary,
    winnerSeats,
    winnerTeam: matchWinnerTeam,
    lastActionText: isDraw ? 'round_draw' : reason === 'domino' ? 'domino_win' : 'blocked_win',
  };
}

export function applyDominoAction(
  state: DominoEngineState,
  seatIndex: number,
  action:
    | { type: 'play'; tileId: string; side: 'left' | 'right' }
    | { type: 'draw' }
    | { type: 'pass' }
    | { type: 'next_round' },
): { ok: boolean; state: DominoEngineState; error?: string } {
  if (action.type === 'next_round') {
    if (state.phase !== 'round_end') {
      return { ok: false, state, error: 'Not at round end' };
    }
    return { ok: true, state: startNextDominoRound(state) };
  }

  if (state.phase !== 'playing') {
    return { ok: false, state, error: 'Round is not active' };
  }
  if (seatIndex !== state.turnSeat) {
    return { ok: false, state, error: 'Not your turn' };
  }

  const hand = state.hands[seatIndex];

  if (action.type === 'play') {
    const idx = hand.findIndex((t) => t.id === action.tileId);
    if (idx === -1) return { ok: false, state, error: 'Tile not in hand' };
    const tile = hand[idx];
    const side = action.side;

    if (!canPlayTileOnSide(tile, side, state.leftEnd, state.rightEnd)) {
      return { ok: false, state, error: 'Illegal domino placement' };
    }

    const newHand = [...hand.slice(0, idx), ...hand.slice(idx + 1)];
    const newHands = state.hands.map((h, i) => (i === seatIndex ? newHand : h));

    let newBoard: PlacedDominoTile[];
    let newLeft = state.leftEnd;
    let newRight = state.rightEnd;

    if (state.board.length === 0 || state.leftEnd === null || state.rightEnd === null) {
      newBoard = [
        {
          id: tile.id,
          a: tile.a,
          b: tile.b,
          isDouble: tile.a === tile.b,
          playedBySeat: seatIndex,
        },
      ];
      newLeft = tile.a;
      newRight = tile.b;
    } else if (side === 'left') {
      const orientedA = tile.b === state.leftEnd ? tile.a : tile.b;
      const orientedB = tile.b === state.leftEnd ? tile.b : tile.a;
      newBoard = [
        {
          id: tile.id,
          a: orientedA,
          b: orientedB,
          isDouble: tile.a === tile.b,
          playedBySeat: seatIndex,
        },
        ...state.board,
      ];
      newLeft = orientedA;
    } else {
      const orientedA = tile.a === state.rightEnd ? tile.a : tile.b;
      const orientedB = tile.a === state.rightEnd ? tile.b : tile.a;
      newBoard = [
        ...state.board,
        {
          id: tile.id,
          a: orientedA,
          b: orientedB,
          isDouble: tile.a === tile.b,
          playedBySeat: seatIndex,
        },
      ];
      newRight = orientedB;
    }

    const nextState: DominoEngineState = {
      ...state,
      hands: newHands,
      board: newBoard,
      leftEnd: newLeft,
      rightEnd: newRight,
      consecutivePasses: 0,
      lastPlayedTileId: tile.id,
      lastActionText: `played_${tile.a}_${tile.b}`,
      turnSeat: (seatIndex + 1) % state.playerCount,
    };

    if (newHand.length === 0) {
      return { ok: true, state: resolveRoundEnd(nextState, 'domino', seatIndex) };
    }

    return { ok: true, state: nextState };
  }

  if (action.type === 'draw') {
    const playable = getPlayableMoves(hand, state.leftEnd, state.rightEnd);
    if (playable.length > 0) return { ok: false, state, error: 'You already have a playable tile' };
    if (state.boneyard.length === 0) return { ok: false, state, error: 'Boneyard is empty' };
    const drawn = state.boneyard[0];
    const newBoneyard = state.boneyard.slice(1);
    const newHands = state.hands.map((h, i) => (i === seatIndex ? [...h, drawn] : h));
    return {
      ok: true,
      state: {
        ...state,
        hands: newHands,
        boneyard: newBoneyard,
        lastActionText: 'drew_tile',
      },
    };
  }

  const playable = getPlayableMoves(hand, state.leftEnd, state.rightEnd);
  if (playable.length > 0) return { ok: false, state, error: 'You must play a valid tile' };
  if (state.boneyard.length > 0) return { ok: false, state, error: 'Must draw from boneyard first' };

  const newPasses = state.consecutivePasses + 1;
  const nextState: DominoEngineState = {
    ...state,
    consecutivePasses: newPasses,
    turnSeat: (seatIndex + 1) % state.playerCount,
    lastActionText: 'passed',
  };

  if (newPasses >= state.playerCount) {
    return { ok: true, state: resolveRoundEnd(nextState, 'blocked', null) };
  }

  return { ok: true, state: nextState };
}

export function sanitizeDominoForSeat(state: DominoEngineState, seatIndex: number): SanitizedDominoState {
  return {
    gameId: 'dominoes',
    mode: state.mode,
    targetScore: state.targetScore,
    roundNumber: state.roundNumber,
    phase: state.phase,
    turnSeat: state.turnSeat,
    board: state.board,
    leftEnd: state.leftEnd,
    rightEnd: state.rightEnd,
    boneyardCount: state.boneyard.length,
    scores: state.scores,
    teamScores: state.teamScores,
    mySeat: seatIndex,
    myHand: seatIndex >= 0 && seatIndex < state.hands.length ? state.hands[seatIndex] : [],
    handCounts: state.hands.map((h) => h.length),
    consecutivePasses: state.consecutivePasses,
    lastActionText: state.lastActionText,
    lastPlayedTileId: state.lastPlayedTileId,
    roundSummary: state.roundSummary,
    winnerSeats: state.winnerSeats,
    winnerTeam: state.winnerTeam,
  };
}

export function chooseDominoBotAction(
  state: DominoEngineState,
  seatIndex: number,
  difficulty: BotDifficulty,
):
  | { type: 'play'; tileId: string; side: 'left' | 'right' }
  | { type: 'draw' }
  | { type: 'pass' } {
  const hand = state.hands[seatIndex];
  const moves = getPlayableMoves(hand, state.leftEnd, state.rightEnd);

  if (moves.length === 0) {
    if (state.boneyard.length > 0) return { type: 'draw' };
    return { type: 'pass' };
  }

  if (difficulty === 'easy') {
    const pick = moves[Math.floor(Math.random() * moves.length)];
    return { type: 'play', tileId: pick.tile.id, side: pick.side };
  }

  if (difficulty === 'medium') {
    const sorted = [...moves].sort((m1, m2) => {
      const d1 = m1.tile.a === m1.tile.b ? 6 : 0;
      const d2 = m2.tile.a === m2.tile.b ? 6 : 0;
      return tilePipSum(m2.tile) + d2 - (tilePipSum(m1.tile) + d1);
    });
    return { type: 'play', tileId: sorted[0].tile.id, side: sorted[0].side };
  }

  // Maestro (Hard) AI: tracks suit counts in hand & board, protects flexible suits, locks opponents
  const suitCounts = [0, 0, 0, 0, 0, 0, 0];
  for (const t of hand) {
    suitCounts[t.a] += 1;
    if (t.b !== t.a) suitCounts[t.b] += 1;
  }
  const playedCounts = [0, 0, 0, 0, 0, 0, 0];
  for (const p of state.board) {
    playedCounts[p.a] += 1;
    if (p.b !== p.a) playedCounts[p.b] += 1;
  }

  let bestMove = moves[0];
  let bestScore = -Infinity;

  for (const move of moves) {
    const t = move.tile;
    let score = tilePipSum(t) * 1.5;
    if (t.a === t.b) score += 10; // Shed doubles early

    let newLeft = state.leftEnd;
    let newRight = state.rightEnd;
    if (state.leftEnd === null || state.rightEnd === null) {
      newLeft = t.a;
      newRight = t.b;
    } else if (move.side === 'left') {
      newLeft = t.b === state.leftEnd ? t.a : t.b;
    } else {
      newRight = t.a === state.rightEnd ? t.b : t.a;
    }

    const remLeft = newLeft !== null ? suitCounts[newLeft] - (t.a === newLeft || t.b === newLeft ? 1 : 0) : 0;
    const remRight = newRight !== null ? suitCounts[newRight] - (t.a === newRight || t.b === newRight ? 1 : 0) : 0;

    if (newLeft !== null) score += remLeft * 4.5;
    if (newRight !== null && newRight !== newLeft) score += remRight * 4.5;

    // Bonus for locking onto suits nearly exhausted on table
    if (newLeft !== null && playedCounts[newLeft] >= 4) score += 7;
    if (newRight !== null && playedCounts[newRight] >= 4) score += 7;

    // In 2P/4P, avoid leaving ourselves with 0 playable options on both ends if avoidable
    if (remLeft === 0 && remRight === 0 && hand.length > 1) score -= 9;

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return { type: 'play', tileId: bestMove.tile.id, side: bestMove.side };
}
