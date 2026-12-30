/** Chalk Dash rules: three lanes of words with one right answer, and an eraser to jump over now and then. */
import { hasClue, hotSeatWords } from './hot-seat.ts';
import { shuffle } from './shared.ts';
import { overlaps, type WordPair } from './vocabulary.ts';

export const LANES = 3;
export const LIVES = 3;
export const ERASER_POINTS = 5;
/** Seconds the hero stays in the air. */
export const JUMP_SECONDS = 0.8;

/** Seconds a word takes to reach the hero: at the start, at the fastest, and gained per right word. */
export const PACES = {
  calm: { start: 7, fastest: 3.6, step: 0.12 },
  normal: { start: 5.5, fastest: 2.5, step: 0.15 },
  fast: { start: 4.2, fastest: 1.8, step: 0.16 },
} as const;
export type Pace = keyof typeof PACES;

export type Wave = { kind: 'words'; pair: WordPair; words: string[]; answer: number } | { kind: 'eraser' };

export interface Run {
  pairs: WordPair[];
  deck: WordPair[];
  wave: Wave;
  lane: number;
  lives: number;
  score: number;
  streak: number;
  bestStreak: number;
  /** Right words so far; the speed grows with it. */
  caught: number;
  /** Word waves left before the next eraser. */
  untilEraser: number;
  missed: WordPair[];
}

export const runnerWords = (pairs: readonly WordPair[]) => hotSeatWords(pairs).filter(hasClue);

export const travelSeconds = (pace: Pace, caught: number) => Math.max(PACES[pace].fastest, PACES[pace].start - caught * PACES[pace].step);

/** Every third right word in a row raises the multiplier, up to four times. */
export const multiplier = (streak: number) => Math.min(4, 1 + Math.floor(Math.max(0, streak - 1) / 3));

const eraserGap = (random: () => number) => 3 + Math.floor(random() * 3);

/** The wrong words come from the same table when possible. */
export function wordWave(pair: WordPair, pairs: readonly WordPair[], random: () => number = Math.random): Wave {
  const rank = (other: WordPair) => (pair.group && other.group === pair.group ? 0 : 1);
  const wrong: string[] = [];
  for (const other of shuffle(pairs, random).sort((a, b) => rank(a) - rank(b))) {
    if (wrong.length === LANES - 1) break;
    if (!overlaps(pair, other) && !wrong.includes(other.en)) wrong.push(other.en);
  }
  const words = shuffle([pair.en, ...wrong], random);
  return { kind: 'words', pair, words, answer: words.indexOf(pair.en) };
}

/** No prompt repeats until every word was asked. */
function draw(pairs: WordPair[], deck: WordPair[], last: WordPair | undefined, random: () => number) {
  let rest = deck;
  if (!rest.length) {
    rest = shuffle(pairs, random);
    if (rest.length > 1 && rest[0] === last) rest = [...rest.slice(1), rest[0]];
  }
  return { wave: wordWave(rest[0], pairs, random), deck: rest.slice(1) };
}

export function newRun(pairs: readonly WordPair[], random: () => number = Math.random): Run {
  const words = [...pairs];
  return {
    pairs: words,
    ...draw(words, [], undefined, random),
    lane: 1,
    lives: LIVES,
    score: 0,
    streak: 0,
    bestStreak: 0,
    caught: 0,
    untilEraser: eraserGap(random),
    missed: [],
  };
}

export const moveTo = (run: Run, lane: number): Run => {
  const next = Math.min(LANES - 1, Math.max(0, lane));
  return next === run.lane ? run : { ...run, lane: next };
};

/**
 * The wave reaches the hero. A word wave is won by being in the right lane, an eraser by being in
 * the air. Returns the run already holding the next wave.
 */
export function arrive(run: Run, jumping: boolean, random: () => number = Math.random): { run: Run; good: boolean; points: number } {
  const { wave } = run;
  const good = wave.kind === 'eraser' ? jumping : run.lane === wave.answer;
  const streak = !good ? 0 : wave.kind === 'words' ? run.streak + 1 : run.streak;
  const points = !good ? 0 : wave.kind === 'eraser' ? ERASER_POINTS : 10 * multiplier(streak);
  const next: Run = {
    ...run,
    lives: good ? run.lives : run.lives - 1,
    score: run.score + points,
    streak,
    bestStreak: Math.max(run.bestStreak, streak),
    caught: run.caught + (good && wave.kind === 'words' ? 1 : 0),
    untilEraser: wave.kind === 'eraser' ? eraserGap(random) : run.untilEraser - 1,
    missed: !good && wave.kind === 'words' && !run.missed.includes(wave.pair) ? [...run.missed, wave.pair] : run.missed,
  };
  if (next.lives <= 0) return { run: next, good, points };
  if (wave.kind === 'words' && next.untilEraser <= 0) return { run: { ...next, wave: { kind: 'eraser' } }, good, points };
  const last = wave.kind === 'words' ? wave.pair : undefined;
  return { run: { ...next, ...draw(next.pairs, next.deck, last, random) }, good, points };
}
