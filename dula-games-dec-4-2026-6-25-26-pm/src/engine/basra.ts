import type {
  BasraRoundSummary,
  BotDifficulty,
  CardRank,
  CardSuit,
  PlayingCard,
  SanitizedBasraState,
} from '../../shared/types';

export interface BasraEngineState {
  gameId: 'basra';
  phase: 'playing' | 'round_end' | 'match_end';
  roundNumber: number;
  targetScore: number;
  starterSeat: number;
  turnSeat: number;
  deck: PlayingCard[];
  tableCards: PlayingCard[];
  hands: [PlayingCard[], PlayingCard[]];
  capturedCounts: [number, number];
  basraCounts: [number, number];
  scores: [number, number];
  lastCaptureSeat: number | null;
  lastCaptureInfo: {
    seat: number;
    playedCard: PlayingCard;
    capturedCards: PlayingCard[];
    wasBasra: boolean;
  } | null;
  roundSummary: BasraRoundSummary | null;
  winnerSeats: number[];
}

const SUITS: CardSuit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
const RANKS: Array<{ rank: CardRank; value: number }> = [
  { rank: 'A', value: 1 },
  { rank: '2', value: 2 },
  { rank: '3', value: 3 },
  { rank: '4', value: 4 },
  { rank: '5', value: 5 },
  { rank: '6', value: 6 },
  { rank: '7', value: 7 },
  { rank: '8', value: 8 },
  { rank: '9', value: 9 },
  { rank: '10', value: 10 },
  { rank: 'J', value: 11 },
  { rank: 'Q', value: 12 },
  { rank: 'K', value: 13 },
];

function createDeck(): PlayingCard[] {
  const deck: PlayingCard[] = [];
  for (const suit of SUITS) {
    for (const r of RANKS) {
      deck.push({ id: `${r.rank}_${suit}`, suit, rank: r.rank, value: r.value });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

function dealBasraRound(
  roundNumber: number,
  targetScore: number,
  starterSeat: number,
  scores: [number, number],
): BasraEngineState {
  const deck = createDeck();
  const tableCards: PlayingCard[] = [];
  let idx = 0;
  while (tableCards.length < 4 && idx < deck.length) {
    if (deck[idx].rank !== 'J') {
      tableCards.push(deck.splice(idx, 1)[0]);
    } else {
      idx++;
    }
  }

  const hand0 = deck.splice(0, 4);
  const hand1 = deck.splice(0, 4);

  return {
    gameId: 'basra',
    phase: 'playing',
    roundNumber,
    targetScore,
    starterSeat,
    turnSeat: starterSeat,
    deck,
    tableCards,
    hands: [hand0, hand1],
    capturedCounts: [0, 0],
    basraCounts: [0, 0],
    scores: [...scores] as [number, number],
    lastCaptureSeat: null,
    lastCaptureInfo: null,
    roundSummary: null,
    winnerSeats: [],
  };
}

export function createBasraGame(targetScore = 100): BasraEngineState {
  return dealBasraRound(1, targetScore, 0, [0, 0]);
}

function findBestNumberCaptures(tableCards: PlayingCard[], targetValue: number): PlayingCard[] {
  const exactMatches = tableCards.filter((c) => c.value === targetValue);
  const sumCandidates = tableCards.filter((c) => c.value < targetValue && c.value <= 10);

  let bestSubsetCombo: PlayingCard[] = [];

  function search(remaining: PlayingCard[], currentTaken: PlayingCard[]) {
    if (currentTaken.length > bestSubsetCombo.length) {
      bestSubsetCombo = [...currentTaken];
    }
    if (remaining.length < 2) return;

    const n = remaining.length;
    const validSubsets: number[][] = [];

    function findSubsets(start: number, sum: number, indices: number[]) {
      if (sum === targetValue && indices.length >= 2) {
        validSubsets.push([...indices]);
        return;
      }
      if (sum >= targetValue) return;
      for (let i = start; i < n; i++) {
        findSubsets(i + 1, sum + remaining[i].value, [...indices, i]);
      }
    }

    findSubsets(0, 0, []);
    if (validSubsets.length === 0) return;

    for (const sub of validSubsets) {
      const subSet = new Set(sub);
      const picked = sub.map((i) => remaining[i]);
      const rest = remaining.filter((_, i) => !subSet.has(i));
      search(rest, [...currentTaken, ...picked]);
    }
  }

  if (targetValue <= 10) search(sumCandidates, []);
  return [...exactMatches, ...bestSubsetCombo];
}

export function previewBasraCapture(
  card: PlayingCard,
  tableCards: PlayingCard[],
): { captured: PlayingCard[]; wasBasra: boolean } {
  if (tableCards.length === 0) return { captured: [], wasBasra: false };
  if (card.rank === 'J') return { captured: [...tableCards], wasBasra: false };

  if (card.rank === '7' && card.suit === 'diamonds') {
    const sum = tableCards.reduce((s, c) => s + c.value, 0);
    const wasBasra = tableCards.length === 1 || sum <= 10;
    return { captured: [...tableCards], wasBasra };
  }

  const captured = findBestNumberCaptures(tableCards, card.value);
  const wasBasra = captured.length > 0 && captured.length === tableCards.length;
  return { captured, wasBasra };
}

export function applyBasraAction(
  state: BasraEngineState,
  seatIndex: number,
  action: { type: 'play'; cardId: string } | { type: 'next_round' },
): { ok: boolean; state: BasraEngineState; error?: string } {
  if (action.type === 'next_round') {
    if (state.phase !== 'round_end') return { ok: false, state, error: 'Not at round end' };
    return {
      ok: true,
      state: dealBasraRound(state.roundNumber + 1, state.targetScore, 1 - state.starterSeat, state.scores),
    };
  }

  if (state.phase !== 'playing') return { ok: false, state, error: 'Round not active' };
  if (seatIndex !== state.turnSeat) return { ok: false, state, error: 'Not your turn' };

  const hand = state.hands[seatIndex];
  const cardIdx = hand.findIndex((c) => c.id === action.cardId);
  if (cardIdx === -1) return { ok: false, state, error: 'Card not in hand' };

  const playedCard = hand[cardIdx];
  const newHand = [...hand.slice(0, cardIdx), ...hand.slice(cardIdx + 1)];
  const newHands: [PlayingCard[], PlayingCard[]] =
    seatIndex === 0 ? [newHand, state.hands[1]] : [state.hands[0], newHand];

  const { captured, wasBasra } = previewBasraCapture(playedCard, state.tableCards);
  const capturedSet = new Set(captured.map((c) => c.id));

  let newTable: PlayingCard[];
  const newCapturedCounts: [number, number] = [...state.capturedCounts] as [number, number];
  const newBasraCounts: [number, number] = [...state.basraCounts] as [number, number];
  let newLastCaptureSeat = state.lastCaptureSeat;

  if (captured.length > 0) {
    newTable = state.tableCards.filter((c) => !capturedSet.has(c.id));
    newCapturedCounts[seatIndex] += captured.length + 1;
    if (wasBasra) newBasraCounts[seatIndex] += 1;
    newLastCaptureSeat = seatIndex;
  } else {
    newTable = [...state.tableCards, playedCard];
  }

  const newDeck = [...state.deck];
  const nextTurn = 1 - seatIndex;

  if (newHands[0].length === 0 && newHands[1].length === 0) {
    if (newDeck.length > 0) {
      newHands[0] = newDeck.splice(0, 4);
      newHands[1] = newDeck.splice(0, 4);
    } else {
      if (newTable.length > 0 && newLastCaptureSeat !== null) {
        newCapturedCounts[newLastCaptureSeat] += newTable.length;
        newTable = [];
      }

      let majoritySeat: number | null = null;
      const roundPoints: [number, number] = [newBasraCounts[0] * 10, newBasraCounts[1] * 10];
      if (newCapturedCounts[0] > newCapturedCounts[1]) {
        majoritySeat = 0;
        roundPoints[0] += 30;
      } else if (newCapturedCounts[1] > newCapturedCounts[0]) {
        majoritySeat = 1;
        roundPoints[1] += 30;
      }

      const newScores: [number, number] = [
        state.scores[0] + roundPoints[0],
        state.scores[1] + roundPoints[1],
      ];

      const matchOver =
        (newScores[0] >= state.targetScore || newScores[1] >= state.targetScore) &&
        newScores[0] !== newScores[1];
      const winnerSeats = matchOver ? [newScores[0] > newScores[1] ? 0 : 1] : [];

      return {
        ok: true,
        state: {
          ...state,
          phase: matchOver ? 'match_end' : 'round_end',
          deck: [],
          tableCards: [],
          hands: [[], []],
          capturedCounts: newCapturedCounts,
          basraCounts: newBasraCounts,
          scores: newScores,
          lastCaptureSeat: newLastCaptureSeat,
          lastCaptureInfo: { seat: seatIndex, playedCard, capturedCards: captured, wasBasra },
          roundSummary: {
            roundNumber: state.roundNumber,
            capturedCounts: newCapturedCounts,
            basraCounts: newBasraCounts,
            majoritySeat,
            roundPoints,
          },
          winnerSeats,
        },
      };
    }
  }

  return {
    ok: true,
    state: {
      ...state,
      turnSeat: nextTurn,
      deck: newDeck,
      tableCards: newTable,
      hands: newHands,
      capturedCounts: newCapturedCounts,
      basraCounts: newBasraCounts,
      lastCaptureSeat: newLastCaptureSeat,
      lastCaptureInfo: { seat: seatIndex, playedCard, capturedCards: captured, wasBasra },
    },
  };
}

export function sanitizeBasraForSeat(state: BasraEngineState, seatIndex: number): SanitizedBasraState {
  return {
    gameId: 'basra',
    phase: state.phase,
    roundNumber: state.roundNumber,
    targetScore: state.targetScore,
    turnSeat: state.turnSeat,
    tableCards: state.tableCards,
    deckCount: state.deck.length,
    mySeat: seatIndex,
    myHand: seatIndex >= 0 && seatIndex < 2 ? state.hands[seatIndex] : [],
    handCounts: [state.hands[0].length, state.hands[1].length],
    capturedCounts: state.capturedCounts,
    basraCounts: state.basraCounts,
    scores: state.scores,
    lastCaptureInfo: state.lastCaptureInfo,
    roundSummary: state.roundSummary,
    winnerSeats: state.winnerSeats,
  };
}

export function chooseBasraBotMove(
  state: BasraEngineState,
  seatIndex: number,
  difficulty: BotDifficulty,
): { type: 'play'; cardId: string } {
  const hand = state.hands[seatIndex];
  if (difficulty === 'easy') {
    const pick = hand[Math.floor(Math.random() * hand.length)];
    return { type: 'play', cardId: pick.id };
  }

  let bestCard = hand[0];
  let bestScore = -Infinity;

  for (const card of hand) {
    const { captured, wasBasra } = previewBasraCapture(card, state.tableCards);
    let score = 0;

    if (wasBasra) score += 110;
    score += captured.length * 11;

    if (card.rank === 'J') {
      if (state.tableCards.length === 0) score -= 55;
      else if (state.tableCards.length >= 3) score += 22;
      else score -= 6;
    }

    if (difficulty === 'hard' && captured.length === 0) {
      if (state.tableCards.length === 0 && card.value <= 10) score -= 12;
      if (card.value >= 12) score += 5;
      // Avoid creating an easy sum <= 10 on the table
      const tableSum = state.tableCards.reduce((s, c) => s + c.value, 0) + card.value;
      if (tableSum <= 10 && state.tableCards.length > 0) score -= 9;
    }

    if (score > bestScore) {
      bestScore = score;
      bestCard = card;
    }
  }

  return { type: 'play', cardId: bestCard.id };
}
