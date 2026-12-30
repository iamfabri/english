/** Word Workshop rules: make as many English words as possible from one set of letters. */
import { shuffle } from './shared.ts';
import type { WordPair } from './vocabulary.ts';

export interface Level {
  letters: number;
  /** Shortest word that counts. */
  shortest: number;
  seconds: number;
  /** Points that make the round a win. */
  goal: number;
}

export const LEVELS = {
  easy: { letters: 7, shortest: 3, seconds: 150, goal: 20 },
  medium: { letters: 8, shortest: 3, seconds: 120, goal: 35 },
  hard: { letters: 9, shortest: 4, seconds: 120, goal: 45 },
} satisfies Record<string, Level>;
export type LevelId = keyof typeof LEVELS;

/** Words whose letters make many others, used when the theme offers none of the right size. */
export const SEEDS: Record<number, string[]> = {
  7: ['teacher', 'painter', 'monster', 'planets', 'student', 'weather', 'sweater', 'present', 'picture', 'blanket', 'cartoon', 'holiday', 'another', 'dearest', 'parents', 'trainer', 'kitchen', 'bedroom'],
  8: ['elephant', 'sandwich', 'children', 'daughter', 'computer', 'birthday', 'triangle', 'mountain', 'painters', 'starfish', 'umbrella', 'dinosaur', 'keyboard', 'hospital', 'calendar', 'bathroom'],
  9: ['breakfast', 'chocolate', 'classroom', 'adventure', 'butterfly', 'furniture', 'wonderful', 'streaming', 'important', 'beautiful', 'vegetable', 'crocodile', 'newspaper', 'orchestra', 'signature'],
};

/** A theme set must allow at least this many words. */
const MIN_SOLUTIONS = 30;
const SECRET_BONUS = 10;
const ALL_LETTERS_BONUS = 5;
const VALUES = [0, 0, 0, 1, 2, 4, 6, 9, 12, 16];
/** Extra letters that complete a theme word, roughly as frequent as in English. */
const FILLERS = 'eeeeaaarrriiiooottttnnnsssllcuddpmhg';

export interface Round {
  letters: string[];
  /** A theme word hidden in the letters, worth extra points. */
  secret: WordPair | null;
  shortest: number;
  found: string[];
  score: number;
}

export type Verdict = 'right' | 'short' | 'repeated' | 'letters' | 'unknown';

export function canSpell(word: string, letters: readonly string[]): boolean {
  const free = [...letters];
  return [...word].every((character) => {
    const at = free.indexOf(character);
    if (at < 0) return false;
    free.splice(at, 1);
    return true;
  });
}

/** Every single word written in the lesson tables. Names inside a sentence are left out. */
export function lessonWords(pairs: readonly WordPair[]): string[] {
  return pairs.flatMap(({ en }) =>
    en
      .split(/\s+/)
      .filter((word, index) => index === 0 || word[0] === word[0].toLowerCase())
      .map((word) => word.replace(/[.,!?]+$/, '').toLowerCase())
      .filter((word) => /^[a-z]{2,}$/.test(word)),
  );
}

export const solutions = (letters: readonly string[], dictionary: ReadonlySet<string>, shortest: number) =>
  [...dictionary].filter((word) => word.length >= shortest && canSpell(word, letters));

/** Theme words that can be the hidden one: a single word, a little shorter than the set at most. */
export const secretCandidates = (pairs: readonly WordPair[], level: Level) =>
  pairs.filter(({ en, pt }) => /^[a-z]+$/.test(en) && en.length >= level.letters - 2 && en.length <= level.letters && en !== pt.toLowerCase());

const mixed = (word: string, random?: () => number) => {
  const letters = shuffle([...word], random);
  // The word itself must not be readable straight from the tiles.
  return letters.join('') === word ? letters.reverse() : letters;
};

export function newRound(level: Level, pairs: readonly WordPair[], dictionary: ReadonlySet<string>, random: () => number = Math.random): Round {
  const empty = { shortest: level.shortest, found: [], score: 0 };
  for (const secret of shuffle(secretCandidates(pairs, level), random).slice(0, 8)) {
    let word = secret.en;
    while (word.length < level.letters) word += FILLERS[Math.floor(random() * FILLERS.length)];
    if (solutions([...word], dictionary, level.shortest).length < MIN_SOLUTIONS) continue;
    return { ...empty, letters: mixed(word, random), secret };
  }
  const seeds = SEEDS[level.letters];
  return { ...empty, letters: mixed(seeds[Math.floor(random() * seeds.length)], random), secret: null };
}

export function wordPoints(word: string, round: Pick<Round, 'letters' | 'secret'>): number {
  const all = word.length === round.letters.length ? ALL_LETTERS_BONUS : 0;
  return VALUES[word.length] + all + (word === round.secret?.en ? SECRET_BONUS : 0);
}

export function submit(round: Round, typed: string, dictionary: ReadonlySet<string>): { round: Round; verdict: Verdict; points: number } {
  const word = typed.trim().toLowerCase();
  const refuse = (verdict: Verdict) => ({ round, verdict, points: 0 });
  if (word.length < round.shortest) return refuse('short');
  if (round.found.includes(word)) return refuse('repeated');
  if (!canSpell(word, round.letters)) return refuse('letters');
  if (!dictionary.has(word)) return refuse('unknown');
  const points = wordPoints(word, round);
  return { round: { ...round, found: [word, ...round.found], score: round.score + points }, verdict: 'right', points };
}

/** The longest words that were still there to be found. */
export const leftOut = (round: Round, dictionary: ReadonlySet<string>, count: number) =>
  solutions(round.letters, dictionary, round.shortest)
    .filter((word) => !round.found.includes(word))
    .sort((a, b) => b.length - a.length || a.localeCompare(b))
    .slice(0, count);
