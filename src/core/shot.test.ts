import { describe, expect, test } from 'vitest';
import {
  applyIntent,
  type Bubble,
  type Cell,
  type Color,
  config,
  type GameEvent,
  type GameState,
  type Shot,
  step,
} from './index';

const DEG = Math.PI / 180;
const SHOT_BUBBLE: Bubble = { color: 2, kind: 'plain' };

// A round with the chosen fields set by hand; the rest are plain start values.
function makeState(fields: Partial<GameState>): GameState {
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
function row(cells: Record<number, Color>): Cell[] {
  return Array.from({ length: config.COLS }, (_, col) => {
    const color = cells[col];
    return color === undefined ? null : { color, kind: 'plain' as const };
  });
}

// A full row of alternating colours that never match the shot's colour.
function fullRow(): Cell[] {
  return row(
    Object.fromEntries(
      Array.from({ length: config.COLS }, (_, col) => [col, col % 2 ? 3 : 4]),
    ),
  );
}

function flying(
  fields: Partial<GameState>,
  shot: Omit<Shot, 'bubble'>,
): GameState {
  return makeState({
    ...fields,
    phase: 'flying',
    shot: { ...shot, bubble: SHOT_BUBBLE },
  });
}

// Steps until the shot has landed; returns the final state and all events.
function flyUntilLanded(start: GameState): {
  state: GameState;
  events: GameEvent[];
} {
  let state = start;
  const events: GameEvent[] = [];
  for (let i = 0; i < 2000 && state.phase === 'flying'; i++) {
    const result = step(state, config.STEP);
    state = result.state;
    events.push(...result.events);
  }
  expect(state.phase).toBe('ready');
  return { state, events };
}

describe('core', () => {
  describe('GRID_02 shot flies straight at the aimed angle', () => {
    const steps = 10;
    test.each([
      { name: '30 degrees', angle: 30 * DEG, aim: 30 * DEG },
      { name: '90 degrees', angle: 90 * DEG, aim: 90 * DEG },
      { name: '150 degrees', angle: 150 * DEG, aim: 150 * DEG },
      {
        name: 'below 10 degrees is clamped',
        angle: 2 * DEG,
        aim: config.AIM_MIN,
      },
      {
        name: 'above 170 degrees is clamped',
        angle: 178 * DEG,
        aim: config.AIM_MAX,
      },
    ])('$name', ({ angle, aim }) => {
      const aimed = applyIntent(makeState({}), { type: 'aim', angle }).state;
      expect(aimed.aim).toBeCloseTo(aim, 9);

      const fired = applyIntent(aimed, { type: 'fire' });
      expect(fired.events).toContainEqual({ type: 'shot' });
      expect(fired.state.phase).toBe('flying');
      const shot = fired.state.shot;
      expect(shot).not.toBeNull();
      expect(shot?.x).toBeCloseTo(config.CANNON_X, 9);
      expect(shot?.y).toBeCloseTo(config.CANNON_Y, 9);
      expect(shot?.vx).toBeCloseTo(config.SHOT_SPEED * Math.cos(aim), 9);
      expect(shot?.vy).toBeCloseTo(-config.SHOT_SPEED * Math.sin(aim), 9);
      expect(config.SHOT_SPEED).toBe(18);

      let state = fired.state;
      for (let i = 0; i < steps; i++) state = step(state, config.STEP).state;
      const t = steps * config.STEP;
      expect(state.shot?.x).toBeCloseTo(
        config.CANNON_X + 18 * Math.cos(aim) * t,
        6,
      );
      expect(state.shot?.y).toBeCloseTo(
        config.CANNON_Y - 18 * Math.sin(aim) * t,
        6,
      );
    });
  });

  describe('GRID_02 shot bounces off the side walls', () => {
    test.each([
      { name: 'left wall', x: 1.5, y: 8, vx: -15, vy: -9, walls: ['left'] },
      { name: 'right wall', x: 9, y: 8, vx: 15, vy: -9, walls: ['right'] },
      {
        name: 'two bounces in one flight',
        x: 5.25,
        y: 14,
        vx: -17,
        vy: -6,
        walls: ['left', 'right'],
      },
    ])('$name', ({ x, y, vx, vy, walls }) => {
      let state = flying({}, { x, y, vx, vy });
      const seen: string[] = [];
      for (let i = 0; i < 2000 && seen.length < walls.length; i++) {
        const before = state.shot;
        const result = step(state, config.STEP);
        state = result.state;
        const after = state.shot;
        expect(after).not.toBeNull();
        if (!before || !after) return;
        expect(after.x).toBeGreaterThanOrEqual(config.WALL_LEFT);
        expect(after.x).toBeLessThanOrEqual(config.WALL_RIGHT);
        const bounces = result.events.filter((e) => e.type === 'bounce');
        if (bounces.length > 0) {
          expect(after.vx).toBeCloseTo(-before.vx, 9);
          seen.push(before.vx < 0 ? 'left' : 'right');
        } else {
          expect(after.vx).toBeCloseTo(before.vx, 9);
        }
        expect(after.vy).toBeCloseTo(before.vy, 9);
      }
      expect(seen).toEqual(walls);
    });
  });

  describe('GRID_03 shot snaps next to the bubble it touches', () => {
    // Parity 0: odd rows are shifted by half a bubble.
    test.each([
      {
        // (1, 4) sits at x 5.0; the shot rises at x 5.25 and stops below it.
        name: 'straight up under a bubble',
        rows: () => [fullRow(), row({ 4: 1 }), row({})],
        shot: { x: 5.25, y: 8, vx: 0, vy: -18 },
        hit: { row: 1, col: 4 },
        cell: { row: 2, col: 5 },
      },
      {
        // Row 3 is shifted: (3, 2) sits at x 3.0; the shot comes from the right.
        name: 'from the side onto a shifted row',
        rows: () => [
          fullRow(),
          fullRow(),
          row({ 0: 4, 1: 3, 2: 4, 3: 3 }),
          row({ 0: 1, 1: 0, 2: 1 }),
        ],
        shot: { x: 8, y: 3.3, vx: -18, vy: 0 },
        hit: { row: 3, col: 2 },
        cell: { row: 3, col: 3 },
      },
      {
        // Only row 0 exists; the shot lands in row 1, beyond rows.length.
        name: 'below the lowest row',
        rows: () => [fullRow()],
        shot: { x: 5.25, y: 6, vx: 0, vy: -18 },
        hit: { row: 0, col: 5 },
        cell: { row: 1, col: 4 },
      },
    ])('$name', ({ rows, shot, hit, cell }) => {
      const start = flying({ rows: rows(), parity: 0 }, shot);
      expect(start.rows[cell.row]?.[cell.col] ?? null).toBeNull();
      const hitBubble = start.rows[hit.row]?.[hit.col];

      const { state, events } = flyUntilLanded(start);

      expect(events).toContainEqual({
        type: 'landed',
        row: cell.row,
        col: cell.col,
      });
      expect(state.rows[cell.row]?.[cell.col]).toEqual(SHOT_BUBBLE);
      expect(state.rows[hit.row]?.[hit.col]).toEqual(hitBubble);
      expect(state.shot).toBeNull();
      expect(state.phase).toBe('ready');
      for (const r of state.rows) expect(r).toHaveLength(config.COLS);
    });
  });

  test('GRID_03 shot snaps to the top edge', () => {
    // Parity 1: row 0 is shifted, cells at x 1.0, 2.0, 3.0, 4.0, ...
    // The shot rises at x 3.2 on an empty field; column 2 (x 3.0) is nearest.
    const start = flying(
      { rows: [], parity: 1 },
      { x: 3.2, y: 6, vx: 0, vy: -18 },
    );

    const { state, events } = flyUntilLanded(start);

    expect(events).toContainEqual({ type: 'landed', row: 0, col: 2 });
    expect(state.rows[0]?.[2]).toEqual(SHOT_BUBBLE);
    expect(state.rows[0]?.filter((c) => c !== null)).toHaveLength(1);
    expect(state.phase).toBe('ready');
  });
});
