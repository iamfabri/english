/** Pronunciations (/ʃ/), endings (-ing) and words with a single letter before or after the hyphen (T-shirt). */
const unbroken =
  /((?<![^\s(“"])\/(?!\s)[^/\n]{1,30}?(?<!\s)\/|(?<![^\s(“"/])-\p{L}+|(?<![\p{L}\p{N}_-])\p{L}-\p{L}+(?![\p{L}-])|(?<![\p{L}-])\p{L}+-\p{L}(?![\p{L}-]))/u;

/** Keeps those pieces on one line, in every text of the element except inside `skip`. */
export function keepTogether(root: Element, skip?: string) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  for (const node of texts) {
    if (skip && node.parentElement!.closest(skip)) continue;
    const parts = node.data.split(unbroken);
    if (parts.length === 1) continue;
    node.replaceWith(
      ...parts.map((part, index) => {
        if (index % 2 === 0) return part;
        const span = document.createElement('span');
        // In a narrow table a long pronunciation may still wrap, but never right after its opening slash.
        span.className = part.length <= 8 ? 'keep short' : 'keep';
        span.textContent = part.replace(/^\/(?=[ˈˌ])/, '/\u2060');
        return span;
      }),
    );
  }
}
