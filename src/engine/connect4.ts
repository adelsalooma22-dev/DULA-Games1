import type { BotDifficulty, SanitizedConnect4State } from '../../shared/types';

export interface Connect4EngineState {
  gameId: 'connect4';
  phase: 'playing' | 'match_end';
  turnSeat: number;
  grid: Array<Array<number | null>>;
  lastDrop: { row: number; col: number; seat: number } | null;
  winCells: Array<[number, number]> | null;
  isDraw: boolean;
  winnerSeats: number[];
}

const ROWS = 6;
const COLS = 7;

export function createConnect4Game(): Connect4EngineState {
  return {
    gameId: 'connect4',
    phase: 'playing',
    turnSeat: 0,
    grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    lastDrop: null,
    winCells: null,
    isDraw: false,
    winnerSeats: [],
  };
}

function findWinCells(grid: Array<Array<number | null>>, seat: number): Array<[number, number]> | null {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r][c] !== seat) continue;
      for (const [dr, dc] of dirs) {
        const cells: Array<[number, number]> = [[r, c]];
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k;
          const nc = c + dc * k;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || grid[nr][nc] !== seat) break;
          cells.push([nr, nc]);
        }
        if (cells.length === 4) return cells;
      }
    }
  }
  return null;
}

export function applyConnect4Action(
  state: Connect4EngineState,
  seatIndex: number,
  action: { type: 'drop'; col: number },
): { ok: boolean; state: Connect4EngineState; error?: string } {
  if (state.phase !== 'playing') return { ok: false, state, error: 'Match ended' };
  if (seatIndex !== state.turnSeat) return { ok: false, state, error: 'Not your turn' };
  const col = action.col;
  if (col < 0 || col >= COLS || !Number.isInteger(col)) return { ok: false, state, error: 'Invalid column' };

  let targetRow = -1;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (state.grid[r][col] === null) {
      targetRow = r;
      break;
    }
  }
  if (targetRow === -1) return { ok: false, state, error: 'Column is full' };

  const newGrid = state.grid.map((row) => [...row]);
  newGrid[targetRow][col] = seatIndex;

  const winCells = findWinCells(newGrid, seatIndex);
  const isFull = newGrid[0].every((cell) => cell !== null);

  if (winCells) {
    return {
      ok: true,
      state: {
        ...state,
        grid: newGrid,
        lastDrop: { row: targetRow, col, seat: seatIndex },
        winCells,
        phase: 'match_end',
        winnerSeats: [seatIndex],
      },
    };
  }

  if (isFull) {
    return {
      ok: true,
      state: {
        ...state,
        grid: newGrid,
        lastDrop: { row: targetRow, col, seat: seatIndex },
        isDraw: true,
        phase: 'match_end',
        winnerSeats: [],
      },
    };
  }

  return {
    ok: true,
    state: {
      ...state,
      grid: newGrid,
      lastDrop: { row: targetRow, col, seat: seatIndex },
      turnSeat: 1 - seatIndex,
    },
  };
}

export function sanitizeConnect4ForSeat(state: Connect4EngineState, seatIndex: number): SanitizedConnect4State {
  return {
    gameId: 'connect4',
    phase: state.phase,
    turnSeat: state.turnSeat,
    grid: state.grid,
    lastDrop: state.lastDrop,
    winCells: state.winCells,
    isDraw: state.isDraw,
    mySeat: seatIndex,
    winnerSeats: state.winnerSeats,
  };
}

function getValidCols(grid: Array<Array<number | null>>): number[] {
  const cols: number[] = [];
  for (const c of [3, 2, 4, 1, 5, 0, 6]) {
    if (grid[0][c] === null) cols.push(c);
  }
  return cols;
}

function dropRow(grid: Array<Array<number | null>>, col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (grid[r][col] === null) return r;
  }
  return -1;
}

function scoreWindow(window: Array<number | null>, botSeat: number): number {
  const opp = 1 - botSeat;
  let botCount = 0;
  let oppCount = 0;
  let empty = 0;
  for (const v of window) {
    if (v === botSeat) botCount++;
    else if (v === opp) oppCount++;
    else empty++;
  }
  if (botCount === 4) return 10000;
  if (oppCount === 4) return -10000;
  if (botCount === 3 && empty === 1) return 22;
  if (botCount === 2 && empty === 2) return 5;
  if (oppCount === 3 && empty === 1) return -28;
  if (oppCount === 2 && empty === 2) return -4;
  return 0;
}

function evaluateGrid(grid: Array<Array<number | null>>, botSeat: number): number {
  let score = 0;
  for (let r = 0; r < ROWS; r++) if (grid[r][3] === botSeat) score += 5;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      score += scoreWindow([grid[r][c], grid[r][c + 1], grid[r][c + 2], grid[r][c + 3]], botSeat);
    }
  }
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      score += scoreWindow([grid[r][c], grid[r + 1][c], grid[r + 2][c], grid[r + 3][c]], botSeat);
    }
  }
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      score += scoreWindow([grid[r][c], grid[r + 1][c + 1], grid[r + 2][c + 2], grid[r + 3][c + 3]], botSeat);
      score += scoreWindow([grid[r + 3][c], grid[r + 2][c + 1], grid[r + 1][c + 2], grid[r][c + 3]], botSeat);
    }
  }
  return score;
}

function alphaBeta(
  grid: Array<Array<number | null>>,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  botSeat: number,
): { col: number; score: number } {
  const validCols = getValidCols(grid);
  const opp = 1 - botSeat;
  if (findWinCells(grid, botSeat)) return { col: -1, score: 100000 + depth };
  if (findWinCells(grid, opp)) return { col: -1, score: -100000 - depth };
  if (validCols.length === 0) return { col: -1, score: 0 };
  if (depth === 0) return { col: -1, score: evaluateGrid(grid, botSeat) };

  if (maximizing) {
    let bestScore = -Infinity;
    let bestCol = validCols[0];
    for (const col of validCols) {
      const r = dropRow(grid, col);
      grid[r][col] = botSeat;
      const res = alphaBeta(grid, depth - 1, alpha, beta, false, botSeat);
      grid[r][col] = null;
      if (res.score > bestScore) {
        bestScore = res.score;
        bestCol = col;
      }
      alpha = Math.max(alpha, bestScore);
      if (alpha >= beta) break;
    }
    return { col: bestCol, score: bestScore };
  } else {
    let bestScore = Infinity;
    let bestCol = validCols[0];
    for (const col of validCols) {
      const r = dropRow(grid, col);
      grid[r][col] = opp;
      const res = alphaBeta(grid, depth - 1, alpha, beta, true, botSeat);
      grid[r][col] = null;
      if (res.score < bestScore) {
        bestScore = res.score;
        bestCol = col;
      }
      beta = Math.min(beta, bestScore);
      if (alpha >= beta) break;
    }
    return { col: bestCol, score: bestScore };
  }
}

export function chooseConnect4BotMove(
  state: Connect4EngineState,
  seatIndex: number,
  difficulty: BotDifficulty,
): { type: 'drop'; col: number } {
  const valid = getValidCols(state.grid);
  if (difficulty === 'easy') {
    return { type: 'drop', col: valid[Math.floor(Math.random() * valid.length)] };
  }
  const depth = difficulty === 'medium' ? 2 : 5;
  const copy = state.grid.map((r) => [...r]);
  const res = alphaBeta(copy, depth, -Infinity, Infinity, true, seatIndex);
  return { type: 'drop', col: res.col >= 0 ? res.col : valid[0] };
}
