export type GameId = 'dominoes' | 'tawla' | 'basra' | 'tictactoe' | 'connect4';

export type Language = 'ar' | 'en';

export type BotDifficulty = 'easy' | 'medium' | 'hard';

export type AvatarId = 'master' | 'queen' | 'shab' | 'effendi' | 'tea' | 'lantern';

export type MatchMode = 'bot' | 'local2p';

export interface UserProfile {
  id: string;
  nickname: string;
  avatar: AvatarId;
  xp: number;
  level: number;
  points: number;
  wins: number;
  losses: number;
  draws: number;
  gamesPlayed: number;
  createdAt: number;
}

export interface MatchHistoryItem {
  id: string;
  gameId: GameId;
  mode: MatchMode;
  players: Array<{
    id: string;
    nickname: string;
    avatar: AvatarId;
    score: number;
    isBot: boolean;
    team?: number;
  }>;
  winnerIds: string[];
  didWin: boolean;
  isDraw: boolean;
  pointsEarned: number;
  durationSec: number;
  createdAt: number;
}

export interface LeaderboardEntry {
  id: string;
  nickname: string;
  avatar: AvatarId;
  level: number;
  points: number;
  wins: number;
  gamesPlayed: number;
  isLegend?: boolean;
}

export type DominoMode = '2p' | '4p_solo' | '4p_teams';

export interface TableConfig {
  gameId: GameId;
  matchMode: MatchMode;
  maxPlayers: 2 | 4;
  dominoMode?: DominoMode;
  targetScore: number;
  turnSeconds: number;
  botDifficulty: BotDifficulty;
  player2Nickname?: string;
}

export interface TableSeat {
  seatIndex: number;
  userId: string;
  nickname: string;
  avatar: AvatarId;
  level: number;
  isBot: boolean;
  botDifficulty?: BotDifficulty;
  connected: boolean;
  team: number;
}

export interface ReactionMessage {
  id: string;
  seatIndex: number;
  nickname: string;
  phraseKey: string;
  emoji?: string;
  timestamp: number;
}

// ---------------- DOMINOES ----------------
export interface DominoTile {
  id: string;
  a: number;
  b: number;
}

export interface PlacedDominoTile {
  id: string;
  a: number;
  b: number;
  isDouble: boolean;
  playedBySeat: number;
}

export interface DominoRoundSummary {
  roundNumber: number;
  winnerSeat: number | null;
  winnerTeam: number | null;
  reason: 'domino' | 'blocked';
  pointsAwarded: number;
  remainingPipsBySeat: number[];
  isDraw: boolean;
}

export interface SanitizedDominoState {
  gameId: 'dominoes';
  mode: DominoMode;
  targetScore: number;
  roundNumber: number;
  phase: 'playing' | 'round_end' | 'match_end';
  turnSeat: number;
  board: PlacedDominoTile[];
  leftEnd: number | null;
  rightEnd: number | null;
  boneyardCount: number;
  scores: number[];
  teamScores: [number, number];
  mySeat: number;
  myHand: DominoTile[];
  handCounts: number[];
  consecutivePasses: number;
  lastActionText: string;
  lastPlayedTileId: string | null;
  roundSummary: DominoRoundSummary | null;
  winnerSeats: number[];
  winnerTeam: number | null;
}

// ---------------- TAWLA (BACKGAMMON) ----------------
export interface TawlaMove {
  from: number; // 0..23, or 24 for bar
  to: number;   // 0..23, or -1 for bear off
  die: number;
}

export interface SanitizedTawlaState {
  gameId: 'tawla';
  phase: 'rolling' | 'moving' | 'match_end';
  turnSeat: number; // 0 = ivory (moves 23->0), 1 = walnut (moves 0->23)
  points: number[]; // >0 seat 0, <0 seat 1
  bar: [number, number];
  off: [number, number];
  dice: number[];
  diceUsed: boolean[];
  remainingDice: number[];
  legalMoves: TawlaMove[];
  mySeat: number;
  lastMove: TawlaMove | null;
  winnerSeats: number[];
  winType?: 'normal' | 'mars';
}

// ---------------- BASRA ----------------
export type CardSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type CardRank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface PlayingCard {
  id: string;
  suit: CardSuit;
  rank: CardRank;
  value: number;
}

export interface BasraRoundSummary {
  roundNumber: number;
  capturedCounts: [number, number];
  basraCounts: [number, number];
  majoritySeat: number | null;
  roundPoints: [number, number];
}

export interface SanitizedBasraState {
  gameId: 'basra';
  phase: 'playing' | 'round_end' | 'match_end';
  roundNumber: number;
  targetScore: number;
  turnSeat: number;
  tableCards: PlayingCard[];
  deckCount: number;
  mySeat: number;
  myHand: PlayingCard[];
  handCounts: [number, number];
  capturedCounts: [number, number];
  basraCounts: [number, number];
  scores: [number, number];
  lastCaptureInfo: {
    seat: number;
    playedCard: PlayingCard;
    capturedCards: PlayingCard[];
    wasBasra: boolean;
  } | null;
  roundSummary: BasraRoundSummary | null;
  winnerSeats: number[];
}

// ---------------- TIC-TAC-TOE ----------------
export interface SanitizedTicTacToeState {
  gameId: 'tictactoe';
  phase: 'playing' | 'round_end' | 'match_end';
  roundNumber: number;
  targetWins: number;
  turnSeat: number;
  board: Array<number | null>;
  scores: [number, number];
  winLine: number[] | null;
  roundWinnerSeat: number | null;
  isRoundDraw: boolean;
  mySeat: number;
  winnerSeats: number[];
}

// ---------------- CONNECT FOUR ----------------
export interface SanitizedConnect4State {
  gameId: 'connect4';
  phase: 'playing' | 'match_end';
  turnSeat: number;
  grid: Array<Array<number | null>>;
  lastDrop: { row: number; col: number; seat: number } | null;
  winCells: Array<[number, number]> | null;
  isDraw: boolean;
  mySeat: number;
  winnerSeats: number[];
}

export type SanitizedGameState =
  | SanitizedDominoState
  | SanitizedTawlaState
  | SanitizedBasraState
  | SanitizedTicTacToeState
  | SanitizedConnect4State;

export const CAFE_PHRASES: Array<{ key: string; emoji: string; ar: string; en: string }> = [
  { key: 'ahlan', emoji: '☕', ar: 'أهلاً يا معلم', en: 'Welcome, Maestro!' },
  { key: 'shai', emoji: '🍵', ar: 'شاي بالنعناع', en: 'Mint tea on me!' },
  { key: 'ash', emoji: '👏', ar: 'عاش يا بطل', en: 'Well played!' },
  { key: 'play', emoji: '⏳', ar: 'إلعب بقى يا معلم', en: 'Your move, boss!' },
  { key: 'luck', emoji: '🎲', ar: 'حظك نار النهارده', en: 'Lucky today!' },
  { key: 'qaflet', emoji: '🔒', ar: 'القهوة قفلت!', en: 'Table is locked!' },
  { key: 'teslam', emoji: '🤝', ar: 'تسلم إيدك', en: 'Respect!' },
  { key: 'rematch', emoji: '🔥', ar: 'دور تاني؟', en: 'Another round?' },
];

export const REACTION_EMOJIS = ['☕', '🔥', '👏', '😂', '😮', '🎲', '👑', '🍵'];
