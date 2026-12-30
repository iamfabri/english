/** Turns the word tables of the vocabulary lessons into pairs for the games. */
export interface WordPair {
  en: string;
  /** What the word means: a Portuguese translation, or a short English definition. */
  pt: string;
  /** True when `pt` is an English definition. */
  definition?: boolean;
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

type Columns = [english: number, meaning: number, definition: boolean];

function wordColumns(header: string[]): Columns[] {
  return header.flatMap((name, index): Columns[] => {
    const next = header[index + 1];
    if ((name === 'Inglês' || name === 'Palavra') && next === 'Tradução') return [[index, index + 1, false]];
    if (name === 'Word' && next === 'Meaning') return [[index, index + 1, true]];
    if ((name === 'Número' && next === 'Inglês') || (name === 'Number' && next === 'English')) return [[index + 1, index, false]];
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
  // British and American words the lessons teach side by side.
  ['booking', 'reservation'],
  ['autumn', 'fall'],
  ['biscuit', 'cookie'],
  ['car park', 'parking lot'],
  ['chips', 'french fries'],
  ['chemist', 'drugstore'],
  ['city centre', 'downtown'],
  ['cupboard', 'cabinet'],
  ['wardrobe', 'closet'],
  ['film', 'movie'],
  ['flat', 'apartment'],
  ['football', 'soccer'],
  ['garden', 'yard'],
  ['grandfather', 'grandpa'],
  ['grandmother', 'grandma'],
  ['jumper', 'sweater'],
  ['maths', 'math'],
  ['mum', 'mom'],
  ['pavement', 'sidewalk'],
  ['petrol station', 'gas station'],
  ['primary school', 'elementary school'],
  ['queue', 'line'],
  ['rubber', 'eraser'],
  ['shop', 'store'],
  ['surname', 'last name'],
  ['sweets', 'candy'],
  ['timetable', 'schedule'],
  ['trainers', 'sneakers'],
  ['trousers', 'pants'],
  ['underground', 'subway'],
  ['cooker', 'stove'],
  ['holiday', 'vacation'],
  ['neighbour', 'neighbor'],
  ['colour', 'color'],
  ['favourite', 'favorite'],
  ['grey', 'gray'],
];

/** Pairs never offered as wrong answers for each other. */
const CLOSE = [
  ['daughter', 'child'],
  ['money', 'cash'],
  ['husband', 'partner'],
  ['wife', 'partner'],
  ['in', 'on'],
  ['trousers', 'jeans'],
  ['shoes', 'trainers'],
  ['kind', 'friendly'],
  ['waypoint', 'marker'],
  ['mop', 'wipe'],
];

const englishKey = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/[.!]$/, '');

/** The meanings of a pair: one for a definition, one per part for a translation. */
const meanings = ({ pt, definition }: WordPair) =>
  definition
    ? [pt.toLowerCase().replace(/[.,!?]/g, '').replace(/^(a|an|the) /, '').trim()]
    : pt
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
  const other = meanings(second);
  return meanings(first).some((meaning) => other.includes(meaning));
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
  let columns: Columns[] | null = null;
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
    for (const [englishAt, meaningAt, definition] of columns) {
      const english = cells[englishAt]?.match(ENGLISH_CELL)?.[1];
      const meaning = cells[meaningAt];
      if (!english || !meaning || meaning.includes('<')) continue;
      pairs.push(...splitAlternatives(english, meaning).map((pair) => ({ ...pair, ...(definition && { definition }), group: String(table) })));
    }
  }

  // Drops a final period but keeps "..." so that unfinished sentences can be filtered out.
  const clean = (text: string) => text.replace(/(?<!\.)\.$/, '').trim();
  return uniquePairs(
    pairs
      .map((pair) => ({ ...pair, en: clean(pair.en), pt: clean(pair.pt) }))
      .filter(({ en, pt }) => !/\.\.\.|…/.test(en) && en.split(' ').length <= MAX_WORDS && pt.length <= MAX_MEANING),
  );
}
