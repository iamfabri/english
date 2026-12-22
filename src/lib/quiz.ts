export type Result = 'correct' | 'incorrect' | 'empty';

/** Ignores case, extra spaces, final punctuation and curly apostrophes. */
export function normalizeAnswer(value: string): string {
  return value
    .replace(/[\u2018\u2019\u00b4`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?]+$/, '')
    .trim()
    .toLowerCase();
}

export function grade(given: string, accepted: readonly string[]): Result {
  const answer = normalizeAnswer(given);
  if (answer === '') return 'empty';
  return accepted.some((option) => normalizeAnswer(option) === answer) ? 'correct' : 'incorrect';
}
