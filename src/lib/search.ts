/** Lower case and without accents, so "gramatica" finds "Gramática". */
export const fold = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

const words = (text: string) => fold(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Little words that say nothing about the subject: "jogo da memória" is a search for "jogo memória". */
const SKIPPED = new Set(['de', 'da', 'do', 'das', 'dos', 'em', 'e', 'of', 'the']);

const BRITISH: Record<string, string> = {
  behavior: 'behaviour', center: 'centre', color: 'colour', favorite: 'favourite', flavor: 'flavour', gray: 'grey',
  humor: 'humour', neighbor: 'neighbour', program: 'programme', theater: 'theatre', traveling: 'travelling',
};

/** Plural endings in English and in Portuguese (written without accents), with the singular ending. */
const PLURALS: [string, string][] = [
  ['ais', 'al'], ['eis', 'el'], ['ois', 'ol'], ['oes', 'ao'], ['aes', 'ao'], ['ns', 'm'], ['ies', 'y'], ['es', ''], ['s', ''],
];

/**
 * The forms a word may share with another: itself, its possible singulars, the British spelling and,
 * for longer words, the stem without the final "a" or "o" (relativo, relativas).
 */
function forms(word: string): string[] {
  const found = new Set([word]);
  for (const [plural, singular] of PLURALS) {
    if (word.length > 3 && word.endsWith(plural)) found.add(word.slice(0, -plural.length) + singular);
  }
  for (const form of [...found]) {
    if (BRITISH[form]) found.add(BRITISH[form]);
    if (form.length > 5 && /[ao]$/.test(form)) found.add(form.slice(0, -1));
  }
  return [...found];
}

/** Whether what was typed starts a word of the entry, or is another form of it. */
function matcher(typed: string) {
  const wanted = new Set(forms(typed));
  // A single letter, such as the "s" of "'s", only matches a whole word.
  if (typed.length === 1) return (word: string) => word === typed;
  return (word: string) => word.startsWith(typed) || forms(word).some((form) => wanted.has(form));
}

/**
 * How well an entry matches what was typed: 0 when some word of the query is nowhere in the entry,
 * and higher when the words are in the title. `tags` name what the entry is ("jogo", "leitura") and
 * count more than any title match, so that searching for a kind of entry lists that kind first.
 */
export function score(query: string, title: string, rest: string, tags = ''): number {
  const typedWords = words(query);
  const meaningful = typedWords.filter((word) => !SKIPPED.has(word));
  const wanted = meaningful.length > 0 ? meaningful : typedWords;
  if (wanted.length === 0) return 0;
  const inTags = words(tags);
  const inTitle = words(title);
  const inRest = words(rest);
  let total = 0;
  for (const word of wanted) {
    const matches = matcher(word);
    if (inTags.some(matches)) total += 20;
    else if (inTitle.some(matches)) total += 10;
    else if (inRest.some(matches)) total += 1;
    else return 0;
  }
  const typed = typedWords.join(' ');
  const name = inTitle.join(' ');
  if (name === typed) total += 10;
  else if (name.includes(typed)) total += 5;
  return total;
}
