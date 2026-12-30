/** Hot Seat rules: teams take turns; each word guessed before the time runs out is a point. */
import { plain, shuffle } from './shared.ts';
import { sharesMeaning, synonyms, type WordPair } from './vocabulary.ts';

export interface HotSeatState {
  deck: WordPair[];
  position: number;
  scores: number[];
  team: number;
  /** Points made in the current turn. */
  turnPoints: number;
}

/** Words and short expressions only. */
export function isGuessable({ en }: WordPair): boolean {
  const words = en.split(' ');
  if (/[?!,]/.test(en) || words.length > 3) return false;
  if (/^(i|you|he|she|it|we|they|my|yes|no)\b/i.test(en)) return false;
  return words.slice(1).every((word) => !/^\p{Lu}/u.test(word));
}

/** "Hello!" is played as "Hello". */
const bare = ({ en, pt, definition }: WordPair): WordPair => ({ en: en.replace(/!$/, ''), pt: pt.replace(/!$/, ''), ...(definition && { definition }) });

export const hotSeatWords = (pairs: readonly WordPair[]) => pairs.map(bare).filter(isGuessable);

export function newMatch(pairs: readonly WordPair[], teams: number, random?: () => number): HotSeatState {
  return { deck: shuffle(pairs, random), position: 0, scores: Array.from({ length: teams }, () => 0), team: 0, turnPoints: 0 };
}

export const currentWord = (state: HotSeatState) => state.deck[state.position];

/** No word repeats until the deck runs out; then it is shuffled again. */
function advance({ deck, position }: HotSeatState, random?: () => number): Pick<HotSeatState, 'deck' | 'position'> {
  if (position + 1 < deck.length) return { deck, position: position + 1 };
  const last = deck[position];
  let next = shuffle(deck, random);
  if (next.length > 1 && next[0] === last) next = [...next.slice(1), last];
  return { deck: next, position: 0 };
}

export function correct(state: HotSeatState, random?: () => number): HotSeatState {
  return {
    ...state,
    ...advance(state, random),
    scores: state.scores.map((score, team) => (team === state.team ? score + 1 : score)),
    turnPoints: state.turnPoints + 1,
  };
}

export const skip = (state: HotSeatState, random?: () => number): HotSeatState => ({ ...state, ...advance(state, random) });

/** Passes the turn. The word on screen is dropped, since the class has already seen it. */
export function nextTeam(state: HotSeatState, random?: () => number): HotSeatState {
  return { ...state, ...advance(state, random), team: (state.team + 1) % state.scores.length, turnPoints: 0 };
}

/** Solo play: the word as blanks, showing only its first letters. */
export function mask(word: string, shown: number): string {
  let letters = 0;
  return word
    .split(' ')
    .map((part) => [...part].map((character) => (!/[a-z]/i.test(character) || letters++ < shown ? character : '_')).join('\u00a0'))
    .join('   ');
}

/** Solo play: any word of the deck that fits the clue counts, such as "Bye" for "tchau". */
export function isTypedRight(pair: WordPair, typed: string, deck: readonly WordPair[]): boolean {
  const accepted = [pair.en, ...synonyms(pair.en), ...deck.filter((other) => sharesMeaning(pair, other)).map((other) => other.en)];
  return accepted.some((word) => plain(word) === plain(typed));
}

const unaccented = (text: string) => plain(text).normalize('NFD').replace(/\p{M}/gu, '');

const spaced = (text: string) => ` ${unaccented(text).split(/[\s,;/()]+/).join(' ')} `;

/** A meaning that spells out the word, accents aside ("sofá", "calça jeans"), would hand over the answer. */
export const hasClue = ({ en, pt }: WordPair) => !spaced(pt).includes(spaced(en));

export const secondsLeft = (endsAt: number, now: number) => Math.max(0, Math.ceil((endsAt - now) / 1000));
