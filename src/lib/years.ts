/** "2026" in the first year, "2026–2027" afterwards. */
export function copyrightYears(first: number, current: number): string {
  return current > first ? `${first}–${current}` : String(first);
}
