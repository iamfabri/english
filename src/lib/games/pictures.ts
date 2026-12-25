/**
 * Emoji pictures for words that already come from the lessons, so that younger players can match
 * a picture to the English word without any translation. No image files are used.
 */
import { uniquePairs, type WordPair } from './vocabulary.ts';

const PICTURES: Record<string, string> = {
  house: '🏠', kitchen: '🍳', bedroom: '🛌', bathroom: '🛁', garden: '🌳', chair: '🪑', bed: '🛏️', sofa: '🛋️', window: '🪟', door: '🚪', lamp: '💡',
  bread: '🍞', cheese: '🧀', chicken: '🍗', egg: '🥚', fruit: '🍇', apple: '🍎', banana: '🍌', vegetables: '🥦', salad: '🥗', water: '💧', juice: '🧃', milk: '🥛', coffee: '☕', tea: '🍵',
  red: '🔴', black: '⚫', blue: '🔵', white: '⚪', green: '🟢', yellow: '🟡', brown: '🟤', orange: '🟠', purple: '🟣',
  shirt: '👔', 't-shirt': '👕', trousers: '👖', dress: '👗', shorts: '🩳', jacket: '🧥', shoes: '👞', trainers: '👟', socks: '🧦', cap: '🧢', hat: '🎩',
  mum: '👩', dad: '👨', brother: '👦', sister: '👧', grandmother: '👵', grandfather: '👴', glasses: '👓',
  'wake up': '⏰', 'have a shower': '🚿', 'have breakfast': '🥣', 'have lunch': '🍽️', 'go home': '🏡', 'do homework': '📚', 'have dinner': '🍲', 'go to bed': '😴',
  map: '🗺️', vehicle: '🚗', travel: '✈️', inventory: '🎒',
  zero: '0️⃣', one: '1️⃣', two: '2️⃣', three: '3️⃣', four: '4️⃣', five: '5️⃣', six: '6️⃣', seven: '7️⃣', eight: '8️⃣', nine: '9️⃣', ten: '🔟',
};

/** The words that have a picture, with the picture in place of the translation. */
export function picturePairs(pairs: readonly WordPair[]): WordPair[] {
  return uniquePairs(
    pairs.flatMap(({ en }) => {
      const picture = PICTURES[en.toLowerCase()];
      return picture ? [{ en, pt: picture }] : [];
    }),
  );
}

/** A theme needs at least this many pictures to be offered in picture mode. */
export const MIN_PICTURES = 6;
