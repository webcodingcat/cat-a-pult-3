// Helpers shared by the core tests: states built by hand and shots that
// land in a chosen cell.
import { expect } from 'vitest';
import {
  type Bubble,
  type Cell,
  type Color,
  cellCenter,
  config,
  type GameEvent,
  type GameState,
  step,
} from './index';

/** The colour-2 bubble the hand-built rounds shoot. */
export const SHOT_BUBBLE: Bubble = { color: 2, kind: 'plain' };

// A round with the chosen fields set by hand; the rest are plain start values.
export function makeState(fields: Partial<GameState>): GameState {
  return {
    rows: [],
    parity: 0,
    phase: 'ready',
    aim: Math.PI / 2,
    current: SHOT_BUBBLE,
    next: { color: 3, kind: 'plain' },
    shot: null,
    score: 0,
    rowTimer: 20,
    rowInterval: 20,
    rowsAdded: 0,
    rng: 12345,
    ...fields,
  };
}

// A row with bubbles in the given columns (column -> colour).
export function row(cells: Record<number, Color>): Cell[] {
  return Array.from({ length: config.COLS }, (_, col) => {
    const color = cells[col];
    return color === undefined ? null : { color, kind: 'plain' as const };
  });
}

// A full row of alternating colours that never match the shot's colour.
export function fullRow(): Cell[] {
  return row(
    Object.fromEntries(
      Array.from({ length: config.COLS }, (_, col) => [col, col % 2 ? 3 : 4]),
    ),
  );
}

// Rows built from a sparse map: row -> column -> colour.
export function field(cells: Record<number, Record<number, Color>>): Cell[][] {
  const last = Math.max(-1, ...Object.keys(cells).map(Number));
  return Array.from({ length: last + 1 }, (_, r) => row(cells[r] ?? {}));
}

// The state with a shot rising straight up under the centre of (row, col),
// starting at the height of the cannon. The path below the cell must be free.
export function shotInto(
  state: GameState,
  targetRow: number,
  targetCol: number,
  bubble: Bubble = SHOT_BUBBLE,
): GameState {
  const { x } = cellCenter(state, targetRow, targetCol);
  return {
    ...state,
    phase: 'flying',
    shot: { x, y: config.CANNON_Y, vx: 0, vy: -config.SHOT_SPEED, bubble },
  };
}

// Steps until the shot has landed and been resolved. Returns the final
// state, all events, and the events of the step in which the shot landed.
export function flyToEnd(start: GameState): {
  state: GameState;
  events: GameEvent[];
  landingStep: GameEvent[];
} {
  let state = start;
  const events: GameEvent[] = [];
  let landingStep: GameEvent[] = [];
  for (let i = 0; i < 2000 && state.phase === 'flying'; i++) {
    const result = step(state, config.STEP);
    state = result.state;
    events.push(...result.events);
    landingStep = result.events;
  }
  expect(state.phase).not.toBe('flying');
  return { state, events, landingStep };
}

// The occupied cells of a state, as "row,col" keys.
export function occupied(state: GameState): string[] {
  return state.rows.flatMap((cells, r) =>
    cells.flatMap((cell, c) => (cell ? [`${r},${c}`] : [])),
  );
}
