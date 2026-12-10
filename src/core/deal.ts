import { randomColor } from './rng';
import type { Bubble, Color, GameState } from './types';

/** Colours that occur on the field, ascending. */
export function fieldColors(state: GameState): Color[] {
  const seen = new Set<Color>();
  for (const cells of state.rows) {
    for (const cell of cells) if (cell) seen.add(cell.color);
  }
  return [...seen].sort((a, b) => a - b);
}

/** Deals a colour from the field, or any of the five when the field is empty. */
export function dealBubble(state: GameState): { bubble: Bubble; rng: number } {
  const r = randomColor(state.rng);
  const colors = fieldColors(state);
  const color =
    colors.length > 0 ? (colors[r.color % colors.length] as Color) : r.color;
  return { bubble: { color, kind: 'plain' }, rng: r.rng };
}

/** Re-deals current and next when their colour is no longer on the field. */
export function refreshHand(state: GameState): GameState {
  const colors = fieldColors(state);
  if (colors.length === 0) return state;
  let current = state.current;
  let next = state.next;
  let rng = state.rng;
  if (!colors.includes(current.color)) {
    const d = dealBubble({ ...state, rng });
    current = d.bubble;
    rng = d.rng;
  }
  if (!colors.includes(next.color)) {
    const d = dealBubble({ ...state, rng });
    next = d.bubble;
    rng = d.rng;
  }
  if (current === state.current && next === state.next) return state;
  return { ...state, current, next, rng };
}
