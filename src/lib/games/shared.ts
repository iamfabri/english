/** Returns a shuffled copy (Fisher-Yates). `random` is replaceable for tests. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

/** Case, spacing, the kind of apostrophe and a final full stop are not mistakes in a typed answer. */
export const plain = (text: string) => text.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/[.!]$/, '');

/** Indexes of the teams with the highest score; more than one means a tie. */
export function winners(scores: readonly number[]): number[] {
  const best = Math.max(...scores);
  return scores.flatMap((score, team) => (score === best ? [team] : []));
}
