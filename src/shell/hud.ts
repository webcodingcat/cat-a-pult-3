import type { GameState } from '../core';
import { palette } from '../render/palette';

const COLOR_NAMES = ['pink', 'cyan', 'green', 'amber', 'violet'] as const;
const DANGER_SECONDS = 3;

function set(el: HTMLElement, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}

/** HUD row and next-bubble element; looks them up by id in the page. */
export function createHud(best: number) {
  const get = (id: string) => {
    const el = document.getElementById(id);
    if (!el) throw new Error(`missing #${id}`);
    return el;
  };
  const score = get('score');
  const bestEl = get('best');
  const timer = get('row-timer');
  const next = get('next');
  const status = get('status');
  const startBest = get('start-best');
  set(bestEl, String(best));
  set(startBest, String(best));
  set(status, 'Ready');

  return {
    setStatus(text: string): void {
      set(status, text);
    },
    setBest(value: number): void {
      set(bestEl, String(value));
      set(startBest, String(value));
    },
    update(state: GameState): void {
      set(score, String(state.score));
      const seconds = Math.max(0, Math.ceil(state.rowTimer));
      set(timer, String(seconds));
      timer.classList.toggle('danger', seconds <= DANGER_SECONDS);
      const color = state.next.color;
      next.setAttribute('aria-label', COLOR_NAMES[color]);
      next.style.backgroundColor = palette.bubbles[color];
      next.style.color = palette.bubbles[color];
    },
  };
}
