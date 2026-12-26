/** Memory game rules: two cards a turn; a pair scores a point and the team plays again. */
import { shuffle } from './shared.ts';
import { overlaps, type WordPair } from './vocabulary.ts';

export interface Card {
  pair: number;
  lang: 'en' | 'pt-BR';
  text: string;
}

export interface MemoryState {
  cards: Card[];
  /** Cards turned up in the current move (at most two). */
  open: number[];
  matched: number[];
  scores: number[];
  team: number;
}

export function createDeck(pairs: readonly WordPair[], count: number, random?: () => number): Card[] {
  // Two entries that mean the same would make a correct match count as a miss.
  const chosen: WordPair[] = [];
  // "banana" and "banana" would be two identical cards.
  const different = pairs.filter(({ en, pt }) => en.toLowerCase() !== pt.toLowerCase());
  for (const pair of shuffle(different, random)) {
    if (chosen.length === count) break;
    if (!chosen.some((other) => overlaps(other, pair))) chosen.push(pair);
  }
  return shuffle(
    chosen.flatMap(({ en, pt }, pair): Card[] => [
      { pair, lang: 'en', text: en },
      { pair, lang: 'pt-BR', text: pt },
    ]),
    random,
  );
}

export function newGame(cards: Card[], teams: number): MemoryState {
  return { cards, open: [], matched: [], scores: Array.from({ length: teams }, () => 0), team: 0 };
}

export function flip(state: MemoryState, index: number): MemoryState {
  const unavailable = state.open.length === 2 || state.open.includes(index) || state.matched.includes(index);
  return unavailable || !state.cards[index] ? state : { ...state, open: [...state.open, index] };
}

export function isMatch(state: MemoryState): boolean {
  const [first, second] = state.open;
  return state.open.length === 2 && state.cards[first].pair === state.cards[second].pair;
}

/** Closes a move with two cards: keeps the pair, or turns the cards down and passes the turn. */
export function settle(state: MemoryState): MemoryState {
  if (state.open.length !== 2) return state;
  if (!isMatch(state)) return { ...state, open: [], team: (state.team + 1) % state.scores.length };
  return {
    ...state,
    open: [],
    matched: [...state.matched, ...state.open],
    scores: state.scores.map((score, team) => (team === state.team ? score + 1 : score)),
  };
}

export const isOver = (state: MemoryState) => state.matched.length === state.cards.length;
