/** Solo practice: a short round of mixed questions. A missed question comes back once, at the end. */
import { plain, shuffle } from './shared.ts';
import { hasClue } from './hot-seat.ts';
import { isSpellable } from './unscramble.ts';
import { overlaps, synonyms, type WordPair } from './vocabulary.ts';

export type Kind = 'meaning' | 'english' | 'listen' | 'write';

export interface Question {
  kind: Kind;
  pair: WordPair;
  /** Empty when the answer is typed. */
  options: string[];
}

export interface PracticeState {
  queue: Question[];
  total: number;
  done: number;
  /** Questions answered right on the first try. */
  right: number;
  missed: WordPair[];
}

const OPTIONS = 3;

/** What an entry looks like, so that the wrong options do not give the answer away. */
function shape({ en, pt }: WordPair): 'number' | 'question' | 'sentence' | 'word' {
  if (/^\d+$/.test(pt)) return 'number';
  if (en.endsWith('?')) return 'question';
  return /^(i|he|she|it|we|they|you|my|yes|no)\b/i.test(en) || en.includes(',') ? 'sentence' : 'word';
}

/**
 * Words from the same table come first, then words of the same shape, then any other.
 * Entries that could also be right are never offered.
 */
function distractors(pair: WordPair, pairs: readonly WordPair[], random?: () => number): WordPair[] {
  const rank = (other: WordPair) => (shape(other) !== shape(pair) ? 2 : pair.group && other.group === pair.group ? 0 : 1);
  const ranked = shuffle(pairs.filter((other) => !overlaps(pair, other)), random).sort((a, b) => rank(a) - rank(b));
  // Two lessons can share a word or a translation, so the wrong options must also differ from each other.
  const chosen: WordPair[] = [];
  for (const other of ranked) {
    if (chosen.length < OPTIONS - 1 && !chosen.some((picked) => overlaps(picked, other))) chosen.push(other);
  }
  return chosen;
}

/**
 * Builds up to `count` questions, one per word, alternating the kinds. `listen` needs a voice on the
 * device; without it those questions ask for the English word in writing instead.
 */
export function buildQuestions(pairs: readonly WordPair[], count: number, canListen: boolean, random?: () => number): Question[] {
  const kinds: Kind[] = canListen ? ['meaning', 'english', 'listen', 'write'] : ['meaning', 'english', 'write'];
  // A word spelt the same in both languages would be its own answer as a written clue.
  const usable = canListen ? pairs : pairs.filter(hasClue);
  return shuffle(usable, random)
    .slice(0, count)
    .map((pair, index): Question => {
      let kind = kinds[index % kinds.length];
      if (!hasClue(pair)) kind = 'listen';
      else if (kind === 'write' && !isSpellable(pair)) kind = canListen ? 'listen' : 'english';
      if (kind === 'write') return { kind, pair, options: [] };
      const side = kind === 'meaning' ? 'pt' : 'en';
      const others = distractors(pair, pairs, random).map((other) => other[side]);
      return { kind, pair, options: shuffle([pair[side], ...others], random) };
    });
}

export const expected = ({ kind, pair }: Question) => (kind === 'meaning' ? pair.pt : pair.en);

/** A typed answer may also be another word for the same thing, such as "Bye" for "Goodbye". */
export function isRight(question: Question, answer: string): boolean {
  const also = question.kind === 'write' ? synonyms(question.pair.en) : [];
  return [expected(question), ...also].some((accepted) => plain(accepted) === plain(answer));
}

export const newRound = (questions: Question[]): PracticeState => ({ queue: questions, total: questions.length, done: 0, right: 0, missed: [] });

export const current = (state: PracticeState): Question | undefined => state.queue[0];

export function respond(state: PracticeState, answer: string): PracticeState {
  const question = current(state);
  if (!question) return state;
  const rest = state.queue.slice(1);
  const secondTry = state.missed.includes(question.pair);
  if (isRight(question, answer)) {
    return { ...state, queue: rest, done: state.done + 1, right: state.right + (secondTry ? 0 : 1) };
  }
  if (secondTry) return { ...state, queue: rest, done: state.done + 1 };
  return { ...state, queue: [...rest, question], missed: [...state.missed, question.pair] };
}
