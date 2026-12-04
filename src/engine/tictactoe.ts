import type { BotDifficulty, SanitizedTicTacToeState } from '../../shared/types';

export interface TicTacToeEngineState {
  gameId: 'tictactoe';
  phase: 'playing' | 'round_end' | 'match_end';
  roundNumber: number;
  targetWins: number;
  starterSeat: number;
  turnSeat: number;
  board: Array<number | null>;
  scores: [number, number];
  winLine: number[] | null;
  roundWinnerSeat: number | null;
  isRoundDraw: boolean;
  winnerSeats: number[];
}

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Array<number | null>): { winner: number | null; line: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return { winner: null, line: null };
}

export function createTicTacToeGame(targetWins = 2): TicTacToeEngineState {
  return {
    gameId: 'tictactoe',
    phase: 'playing',
    roundNumber: 1,
    targetWins,
    starterSeat: 0,
    turnSeat: 0,
    board: Array(9).fill(null),
    scores: [0, 0],
    winLine: null,
    roundWinnerSeat: null,
    isRoundDraw: false,
    winnerSeats: [],
  };
}

export function applyTicTacToeAction(
  state: TicTacToeEngineState,
  seatIndex: number,
  action: { type: 'place'; index: number } | { type: 'next_round' },
): { ok: boolean; state: TicTacToeEngineState; error?: string } {
  if (action.type === 'next_round') {
    if (state.phase !== 'round_end') return { ok: false, state, error: 'Round not ended' };
    const nextStarter = 1 - state.starterSeat;
    return {
      ok: true,
      state: {
        ...state,
        phase: 'playing',
        roundNumber: state.roundNumber + 1,
        starterSeat: nextStarter,
        turnSeat: nextStarter,
        board: Array(9).fill(null),
        winLine: null,
        roundWinnerSeat: null,
        isRoundDraw: false,
      },
    };
  }

  if (state.phase !== 'playing') return { ok: false, state, error: 'Game is not active' };
  if (seatIndex !== state.turnSeat) return { ok: false, state, error: 'Not your turn' };
  if (action.index < 0 || action.index > 8 || state.board[action.index] !== null) {
    return { ok: false, state, error: 'Invalid cell' };
  }

  const nextBoard = [...state.board];
  nextBoard[action.index] = seatIndex;

  const { winner, line } = checkWinner(nextBoard);
  const isFull = nextBoard.every((c) => c !== null);

  if (winner !== null) {
    const nextScores: [number, number] = [...state.scores] as [number, number];
    nextScores[winner] += 1;
    const matchOver = nextScores[winner] >= state.targetWins;
    return {
      ok: true,
      state: {
        ...state,
        board: nextBoard,
        scores: nextScores,
        winLine: line,
        roundWinnerSeat: winner,
        isRoundDraw: false,
        phase: matchOver ? 'match_end' : 'round_end',
        winnerSeats: matchOver ? [winner] : [],
      },
    };
  }

  if (isFull) {
    return {
      ok: true,
      state: {
        ...state,
        board: nextBoard,
        winLine: null,
        roundWinnerSeat: null,
        isRoundDraw: true,
        phase: 'round_end',
      },
    };
  }

  return {
    ok: true,
    state: {
      ...state,
      board: nextBoard,
      turnSeat: 1 - seatIndex,
    },
  };
}

export function sanitizeTicTacToeForSeat(
  state: TicTacToeEngineState,
  seatIndex: number,
): SanitizedTicTacToeState {
  return {
    gameId: 'tictactoe',
    phase: state.phase,
    roundNumber: state.roundNumber,
    targetWins: state.targetWins,
    turnSeat: state.turnSeat,
    board: state.board,
    scores: state.scores,
    winLine: state.winLine,
    roundWinnerSeat: state.roundWinnerSeat,
    isRoundDraw: state.isRoundDraw,
    mySeat: seatIndex,
    winnerSeats: state.winnerSeats,
  };
}

function minimax(board: Array<number | null>, depth: number, isMax: boolean, botSeat: number): number {
  const { winner } = checkWinner(board);
  if (winner === botSeat) return 10 - depth;
  if (winner !== null) return depth - 10;
  if (board.every((c) => c !== null)) return 0;

  const opp = 1 - botSeat;
  if (isMax) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = botSeat;
        best = Math.max(best, minimax(board, depth + 1, false, botSeat));
        board[i] = null;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = opp;
        best = Math.min(best, minimax(board, depth + 1, true, botSeat));
        board[i] = null;
      }
    }
    return best;
  }
}

export function chooseTicTacToeBotMove(
  state: TicTacToeEngineState,
  seatIndex: number,
  difficulty: BotDifficulty,
): { type: 'place'; index: number } {
  const empty = state.board.map((v, idx) => (v === null ? idx : -1)).filter((idx) => idx !== -1);
  if (difficulty === 'easy') return { type: 'place', index: empty[Math.floor(Math.random() * empty.length)] };
  if (difficulty === 'medium' && Math.random() < 0.35) {
    return { type: 'place', index: empty[Math.floor(Math.random() * empty.length)] };
  }

  let bestScore = -Infinity;
  let bestMove = empty[0];
  const boardCopy = [...state.board];
  for (const idx of empty) {
    boardCopy[idx] = seatIndex;
    const score = minimax(boardCopy, 0, false, seatIndex);
    boardCopy[idx] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMove = idx;
    }
  }
  return { type: 'place', index: bestMove };
}
