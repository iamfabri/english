/**
 * Turns the word tables of the vocabulary lessons into pairs for the games, so there is no
 * second word list to keep up to date. A table counts when its header has "Inglês" (or
 * "Palavra") followed by "Tradução", or "Número" followed by "Inglês".
 */
export interface WordPair {
  en: string;
  pt: string;
  /** The word table it came from: words of one table are of the same kind. */
  group?: string;
}

export interface Theme {
  id: string;
  title: string;
  pairs: WordPair[];
}

const ENGLISH_CELL = /^<i lang="en">([^<]+)<\/i>$/;

/** Longer entries are sentences, which do not work as cards. */
const MAX_WORDS = 4;
const MAX_MEANING = 40;

function wordColumns(header: string[]): [english: number, meaning: number][] {
  return header.flatMap((name, index): [number, number][] => {
    const next = header[index + 1];
    if ((name === 'Inglês' || name === 'Palavra') && next === 'Tradução') return [[index, index + 1]];
    if (name === 'Número' && next === 'Inglês') return [[index + 1, index]];
    return [];
  });
}

/**
 * "mum / dad" becomes two pairs. Rows whose sides do not line up, such as
 * "long / short hair", are left out instead of guessed.
 */
function splitAlternatives(english: string, meaning: string): WordPair[] {
  const en = english.split(' / ');
  if (en.length === 1) return [{ en: english, pt: meaning }];
  const pt = meaning.split(' / ');
  const sameShape = new Set(en.map((part) => part.split(' ').length)).size === 1;
  return pt.length === en.length && sameShape ? en.map((part, index) => ({ en: part, pt: pt[index] })) : [];
}

/** Different entries that translate each other: either one is a right answer. */
const EQUIVALENT = [
  ['hello', 'hi'],
  ['goodbye', 'bye'],
  ["i'm fine, thanks", "i'm good, thanks"],
  ['my name is ana', "i'm ana"],
  ['mission', 'quest'],
  ['son', 'child'],
];

/** Close enough that offering one as the wrong answer for the other would be unfair. */
const CLOSE = [
  ['daughter', 'child'],
  ['husband', 'partner'],
  ['wife', 'partner'],
  ['in', 'on'],
  ['trousers', 'jeans'],
  ['shoes', 'trainers'],
  ['kind', 'friendly'],
  ['waypoint', 'marker'],
];

const englishKey = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/[.!]$/, '');

/** "Adeus, tchau" and "filho ou criança" carry two meanings each. */
const meanings = (text: string) =>
  text
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/,| ou /)
    .map((part) => part.replace(/[.!?]/g, '').trim())
    .filter(Boolean);

/** The other entries that answer the same prompt as this one. */
export function synonyms(english: string): string[] {
  const key = englishKey(english);
  return EQUIVALENT.flatMap(([a, b]) => (a === key ? [b] : b === key ? [a] : []));
}

/** True when one of the two could pass for the answer to the other, so they must not compete. */
export function overlaps(first: WordPair, second: WordPair): boolean {
  const [a, b] = [englishKey(first.en), englishKey(second.en)];
  if (a === b) return true;
  if ([...EQUIVALENT, ...CLOSE].some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return true;
  return sharesMeaning(first, second);
}

/** True when the two translations have a meaning in common. */
export function sharesMeaning(first: WordPair, second: WordPair): boolean {
  const other = meanings(second.pt);
  return meanings(first.pt).some((meaning) => other.includes(meaning));
}

/** Keeps the first pair of each English word and of each meaning, so no card has two matches. */
export function uniquePairs(pairs: readonly WordPair[]): WordPair[] {
  const english = new Set<string>();
  const meanings = new Set<string>();
  return pairs.filter(({ en, pt }) => {
    const enKey = en.toLowerCase();
    const ptKey = pt.toLowerCase();
    if (english.has(enKey) || meanings.has(ptKey)) return false;
    english.add(enKey);
    meanings.add(ptKey);
    return true;
  });
}

export function extractPairs(markdown: string): WordPair[] {
  const pairs: WordPair[] = [];
  let columns: [number, number][] | null = null;
  let table = 0;

  for (const line of markdown.split(/\r?\n/)) {
    if (!line.startsWith('|')) {
      columns = null;
      continue;
    }
    const cells = line.slice(1, line.lastIndexOf('|')).split('|').map((cell) => cell.trim());
    if (columns === null) {
      columns = wordColumns(cells);
      table += 1;
      continue;
    }
    for (const [englishAt, meaningAt] of columns) {
      const english = cells[englishAt]?.match(ENGLISH_CELL)?.[1];
      const meaning = cells[meaningAt];
      if (!english || !meaning || meaning.includes('<')) continue;
      pairs.push(...splitAlternatives(english, meaning).map((pair) => ({ ...pair, group: String(table) })));
    }
  }

  // Drops a final period but keeps "..." so that unfinished sentences can be filtered out.
  const clean = (text: string) => text.replace(/(?<!\.)\.$/, '').trim();
  return uniquePairs(
    pairs
      .map(({ en, pt, group }) => ({ en: clean(en), pt: clean(pt), group }))
      .filter(({ en, pt }) => !/\.\.\.|…/.test(en) && en.split(' ').length <= MAX_WORDS && pt.length <= MAX_MEANING),
  );
}
