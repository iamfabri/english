/** Browser helpers shared by the game pages. Nothing is stored or sent anywhere. */
import type { createSoundtrack } from './music';
import { uniquePairs, type Theme, type WordPair } from './vocabulary';

export function pairsFor(themeId: string): WordPair[] {
  const themes: Theme[] = JSON.parse(document.getElementById('game-themes')!.textContent!);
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

export const teamName = (team: number) => `Equipe ${team + 1}`;

/** With one player there are no teams to name. */
export const playerName = (team: number, players: number) => (players === 1 ? 'Você' : teamName(team));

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
      // A new point jumps, so nobody misses it.
      if (score > before[team]) points.className = 'scored';
      item.append(name, points);
      return item;
    }),
  );
}

export function finalResult(scores: readonly number[], best: readonly number[]): string {
  const points = scores[best[0]];
  const unit = points === 1 ? 'ponto' : 'pontos';
  if (best.length === 1) return `${teamName(best[0])} venceu com ${points} ${unit}.`;
  return `Empate entre ${best.map(teamName).join(' e ')}, com ${points} ${unit}.`;
}

/**
 * The music on/off button. `running` says whether the game is in a moment that has music,
 * so that turning it back on resumes it.
 */
export function enableMusic(button: HTMLButtonElement, soundtrack: ReturnType<typeof createSoundtrack>, running: () => boolean, label = ['Música: ligada', 'Música: desligada']) {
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
    button.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia';
  });
}
