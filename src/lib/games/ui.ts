/** Browser helpers shared by the game pages. Nothing is stored or sent anywhere. */
import { clientLang, translator } from '../i18n';
import type { createSoundtrack } from './music';
import { uniquePairs, type Theme, type WordPair } from './vocabulary';

const pageThemes = (): Theme[] => JSON.parse(document.getElementById('game-themes')!.textContent!);

/** Every pair of every theme, including those that share a translation. */
export const everyPair = () => pageThemes().flatMap((theme) => theme.pairs);

export function pairsFor(themeId: string): WordPair[] {
  const themes = pageThemes();
  if (themeId === 'all') return uniquePairs(themes.flatMap((theme) => theme.pairs));
  return themes.find((theme) => theme.id === themeId)?.pairs ?? [];
}

/**
 * Shrinks the text until its longest word fits the box, so that no word is ever broken in two.
 * The box must have `overflow-wrap: normal`.
 */
export function fitText(element: HTMLElement, minimum = 9) {
  element.style.fontSize = '';
  let size = parseFloat(getComputedStyle(element).fontSize);
  while (element.scrollWidth > element.clientWidth && size > minimum) element.style.fontSize = `${(size -= 1)}px`;
}

/** Picks the text in the language of the page. */
const t = <T>(pt: T, en: T) => translator(clientLang())(pt, en);

export const teamName = (team: number) => `${t('Equipe', 'Team')} ${team + 1}`;

/** With one player there are no teams to name. */
export const playerName = (team: number, players: number) => (players === 1 ? t('Você', 'You') : teamName(team));

export function renderScores(list: HTMLElement, scores: readonly number[], current: number | null) {
  const before = [...list.querySelectorAll('strong')].map((points) => Number(points.textContent));
  list.replaceChildren(
    ...scores.map((score, team) => {
      const item = document.createElement('li');
      if (team === current) item.setAttribute('aria-current', 'true');
      const name = document.createElement('span');
      name.textContent = playerName(team, scores.length);
      const points = document.createElement('strong');
      points.textContent = String(score);
      // This class runs the animation of a new point.
      if (score > before[team]) points.className = 'scored';
      item.append(name, points);
      return item;
    }),
  );
}

export function finalResult(scores: readonly number[], best: readonly number[]): string {
  const points = scores[best[0]];
  const unit = points === 1 ? t('ponto', 'point') : t('pontos', 'points');
  if (best.length === 1) return `${teamName(best[0])} ${t('venceu com', 'wins with')} ${points} ${unit}.`;
  const names = best.map(teamName);
  const tied = `${names.slice(0, -1).join(', ')}${t(' e ', ' and ')}${names.at(-1)}`;
  return `${t('Empate entre', 'A draw between')} ${tied}, ${t('com', 'with')} ${points} ${unit}.`;
}

/**
 * The music on/off button. `running` says whether the game is in a moment that has music,
 * so that turning it back on resumes it.
 */
export function enableMusic(button: HTMLButtonElement, soundtrack: ReturnType<typeof createSoundtrack>, running: () => boolean, label = t(['Música: ligada', 'Música: desligada'], ['Music: on', 'Music: off'])) {
  button.addEventListener('click', () => {
    soundtrack.muted = !soundtrack.muted;
    button.textContent = label[soundtrack.muted ? 1 : 0];
    if (!soundtrack.muted && running()) soundtrack.start();
  });
}

/** The full screen button only appears where the browser supports it. */
export function enableFullscreen(button: HTMLButtonElement, target: HTMLElement) {
  if (!document.fullscreenEnabled) return;
  button.hidden = false;
  button.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else target.requestFullscreen();
  });
  document.addEventListener('fullscreenchange', () => {
    button.textContent = document.fullscreenElement ? t('Sair da tela cheia', 'Exit full screen') : t('Tela cheia', 'Full screen');
  });
}

/**
 * The button shows at once but acts only after a moment: a key or a tap already on its way must not
 * wipe the result on screen or start the next turn.
 */
export function holdBack(button: HTMLButtonElement, milliseconds = 1000) {
  button.disabled = true;
  window.setTimeout(() => {
    button.disabled = false;
    button.focus({ preventScroll: true });
  }, milliseconds);
}

/** A press with the mouse or a finger leaves the focus where it was, so Space keeps playing. */
export function keepFocus(...buttons: HTMLElement[]) {
  for (const button of buttons) button.addEventListener('mousedown', (event) => event.preventDefault());
}

/** A message with its English words marked, so a screen reader pronounces them as English on any page. */
export function writeStatus(element: HTMLElement, ...parts: (string | { en: string })[]) {
  element.replaceChildren(
    ...parts.map((part) => {
      if (typeof part === 'string') return part;
      const english = document.createElement('span');
      english.lang = 'en';
      english.textContent = part.en;
      return english;
    }),
  );
}
