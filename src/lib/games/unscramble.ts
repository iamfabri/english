/** Unscramble rules: teams take turns rebuilding a word; each word completed is a point. */
import { shuffle } from './shared.ts';
import type { WordPair } from './vocabulary.ts';

export interface UnscrambleState {
  deck: WordPair[];
  position: number;
  scores: number[];
  team: number;
  /** The letters of the current word, out of order. */
  tiles: string[];
  /** Indexes of the tiles already placed, in the order they were placed. */
  picked: number[];
  solved: boolean;
}

/** One or two words, 3 to 12 letters. Spaces, hyphens and apostrophes are shown, not scrambled. */
export function isSpellable({ en }: WordPair): boolean {
  if (!/^[a-z][a-z' -]*[a-z]$/i.test(en) || en.split(' ').length > 2) return false;
  const count = lettersOf(en).length;
  return count >= 3 && count <= 12;
}

export const lettersOf = (text: string): string[] => text.toLowerCase().match(/[a-z]/g) ?? [];

/** Shuffles the letters, never leaving them in the right order when another order exists. */
export function scramble(text: string, random?: () => number): string[] {
  const letters = lettersOf(text);
  const tiles = shuffle(letters, random);
  if (tiles.join('') !== letters.join('')) return tiles;
  const other = tiles.findIndex((letter) => letter !== tiles[0]);
  if (other > 0) [tiles[0], tiles[other]] = [tiles[other], tiles[0]];
  return tiles;
}

export const currentWord = (state: UnscrambleState) => state.deck[state.position % state.deck.length];

export const answer = (state: UnscrambleState) => state.picked.map((tile) => state.tiles[tile]).join('');

export const isFull = (state: UnscrambleState) => state.picked.length === state.tiles.length;

export function newMatch(pairs: readonly WordPair[], teams: number, random?: () => number): UnscrambleState {
  const deck = shuffle(pairs, random);
  return {
    deck,
    position: 0,
    scores: Array.from({ length: teams }, () => 0),
    team: 0,
    tiles: scramble(deck[0].en, random),
    picked: [],
    solved: false,
  };
}

/** Places a tile. Completing the right word scores for the team in turn. */
export function pick(state: UnscrambleState, tile: number): UnscrambleState {
  if (state.solved || tile < 0 || tile >= state.tiles.length || state.picked.includes(tile)) return state;
  const next = { ...state, picked: [...state.picked, tile] };
  if (answer(next) !== lettersOf(currentWord(state).en).join('')) return next;
  return { ...next, solved: true, scores: next.scores.map((score, team) => (team === next.team ? score + 1 : score)) };
}

export const undo = (state: UnscrambleState): UnscrambleState =>
  state.solved ? state : { ...state, picked: state.picked.slice(0, -1) };

/** Keeps the correct beginning and adds one letter. The last letter is always left to the team. */
export function hint(state: UnscrambleState): UnscrambleState {
  if (state.solved) return state;
  const target = lettersOf(currentWord(state).en);
  let right = 0;
  while (right < state.picked.length && state.tiles[state.picked[right]] === target[right]) right += 1;
  const picked = state.picked.slice(0, right);
  if (picked.length >= target.length - 1) return { ...state, picked };
  const tile = state.tiles.findIndex((letter, index) => letter === target[picked.length] && !picked.includes(index));
  return { ...state, picked: [...picked, tile] };
}

/** The same word goes to the next team. */
export function passTurn(state: UnscrambleState): UnscrambleState {
  if (state.solved) return state;
  return { ...state, team: (state.team + 1) % state.scores.length, picked: [] };
}

/** A new word for the next team. */
export function nextWord(state: UnscrambleState, random?: () => number): UnscrambleState {
  const moved = { ...state, position: state.position + 1 };
  return {
    ...moved,
    team: (state.team + 1) % state.scores.length,
    tiles: scramble(currentWord(moved).en, random),
    picked: [],
    solved: false,
  };
}
