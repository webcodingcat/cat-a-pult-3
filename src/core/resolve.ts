import { config } from './config';
import { neighbours } from './grid';
import type { Bubble, GameEvent, GameState } from './types';

type Pos = { row: number; col: number };

export function popPoints(size: number): number {
  return config.POINTS_POP * size + config.POINTS_EXTRA * Math.max(0, size - 3);
}

export function fallPoints(count: number): number {
  return config.POINTS_FALL * count;
}

function bubbleAt(state: GameState, p: Pos): Bubble | null {
  return state.rows[p.row]?.[p.col] ?? null;
}

// Flood fill from the starts over occupied cells that pass `accept`.
function flood(
  state: GameState,
  starts: Pos[],
  accept: (b: Bubble) => boolean,
): Pos[] {
  const seen = new Set<string>();
  const found: Pos[] = [];
  const queue = [...starts];
  for (let p = queue.pop(); p; p = queue.pop()) {
    const key = `${p.row},${p.col}`;
    const bubble = bubbleAt(state, p);
    if (seen.has(key) || !bubble || !accept(bubble)) continue;
    seen.add(key);
    found.push(p);
    queue.push(...neighbours(state, p.row, p.col));
  }
  return found;
}

function withBubbles(state: GameState, cells: Pos[]) {
  return cells.map((p) => ({
    ...p,
    bubble: bubbleAt(state, p) as Bubble,
  }));
}

function remove(state: GameState, cells: Pos[]): GameState {
  const rows = state.rows.map((r) => r.slice());
  for (const p of cells) {
    const r = rows[p.row];
    if (r) r[p.col] = null;
  }
  return { ...state, rows };
}

export function resolveLanding(
  state: GameState,
  row: number,
  col: number,
): { state: GameState; events: GameEvent[] } {
  const landed = bubbleAt(state, { row, col });
  if (!landed) return { state, events: [] };
  const events: GameEvent[] = [];
  let next = state;

  const group = flood(state, [{ row, col }], (b) => b.color === landed.color);
  if (group.length >= 3) {
    const points = popPoints(group.length);
    events.push({ type: 'popped', cells: withBubbles(next, group), points });
    next = { ...remove(next, group), score: next.score + points };

    const top = (next.rows[0] ?? []).flatMap((b, c) =>
      b ? [{ row: 0, col: c }] : [],
    );
    const hanging = new Set(
      flood(next, top, () => true).map((p) => `${p.row},${p.col}`),
    );
    const fallen: Pos[] = [];
    next.rows.forEach((cells, r) => {
      cells.forEach((b, c) => {
        if (b && !hanging.has(`${r},${c}`)) fallen.push({ row: r, col: c });
      });
    });
    if (fallen.length > 0) {
      const points = fallPoints(fallen.length);
      events.push({ type: 'fell', cells: withBubbles(next, fallen), points });
      next = { ...remove(next, fallen), score: next.score + points };
    }
  }
  return { state: next, events };
}
