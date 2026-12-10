import { describe, expect, test } from 'vitest';
import {
  applyIntent,
  cellCenter,
  config,
  createGame,
  type GameEvent,
  type GameState,
  step,
} from './index';
import {
  field,
  flyToEnd,
  fullRow,
  makeState,
  occupied,
  row,
  shotInto,
} from './testing';

// Steps until a row has been added; returns the state after that step.
function stepUntilRowAdded(start: GameState): {
  state: GameState;
  events: GameEvent[];
} {
  let state = start;
  for (let i = 0; i < 100; i++) {
    const result = step(state, config.STEP);
    state = result.state;
    if (result.events.some((e) => e.type === 'rowAdded')) {
      return { state, events: result.events };
    }
  }
  throw new Error('no row was added');
}

// Rows 0 to DEATH_ROW - 1, all full: the next bubble below is in the death row.
function fullUpToDeathRow() {
  return Array.from({ length: config.DEATH_ROW }, () => fullRow());
}

describe('core', () => {
  test('GRID_06 a new row enters at the top when the timer runs out', () => {
    const start = makeState({
      rows: [fullRow(), row({ 3: 2, 7: 1 }), row({ 0: 0 })],
      parity: 0,
      rowTimer: 2.5 * config.STEP,
    });

    const { state, events } = stepUntilRowAdded(start);

    expect(events).toContainEqual({ type: 'rowAdded' });
    expect(state.parity).toBe(1);
    expect(state.rowsAdded).toBe(1);
    const top = state.rows[0] ?? [];
    expect(top).toHaveLength(config.COLS);
    for (const cell of top) {
      expect(cell).not.toBeNull();
      expect([0, 1, 2, 3, 4]).toContain(cell?.color);
    }
    start.rows.forEach((cells, r) => {
      cells.forEach((cell, c) => {
        if (!cell) return;
        expect(state.rows[r + 1]?.[c]).toEqual(cell);
        expect(cellCenter(state, r + 1, c).x).toBeCloseTo(
          cellCenter(start, r, c).x,
          9,
        );
      });
    });
    expect(occupied(state)).toHaveLength(config.COLS + occupied(start).length);
    expect(state.rowTimer).toBeGreaterThan(state.rowInterval - 2 * config.STEP);
    expect(state.rowTimer).toBeLessThanOrEqual(state.rowInterval);
    expect(state.phase).toBe('ready');
  });

  test('GRID_06_DuringFlight a row due in flight is added after the shot is resolved', () => {
    // The shot completes a group of three in the top row while the row is due.
    const start = shotInto(
      makeState({
        rows: field({ 0: { 4: 2, 5: 2, 8: 1 } }),
        parity: 0,
        rowTimer: config.STEP,
      }),
      0,
      6,
    );

    const { state, events, landingStep } = flyToEnd(start);

    const types = events.map((e) => e.type);
    expect(types.filter((t) => t === 'rowAdded')).toHaveLength(1);
    expect(types.indexOf('rowAdded')).toBeGreaterThan(types.indexOf('popped'));
    expect(types.indexOf('popped')).toBeGreaterThan(types.indexOf('landed'));
    expect(landingStep).toContainEqual({ type: 'rowAdded' });
    // The popped group is gone from what is now row 1; the rest moved down.
    expect(occupied(state).filter((key) => key.startsWith('1,'))).toEqual([
      '1,8',
    ]);
    expect(state.rows[0]?.every((cell) => cell !== null)).toBe(true);
    expect(state.rowsAdded).toBe(1);
    expect(state.phase).toBe('ready');
  });

  describe('GRID_07 the row interval shrinks to a lower limit', () => {
    test.each([
      { n: 1, interval: 19.5 },
      { n: 10, interval: 15 },
      { n: 24, interval: 8 },
      { n: 30, interval: 8 },
    ])('after $n added rows', ({ n, interval }) => {
      const before = n - 1;
      const start = makeState({
        rows: [fullRow()],
        rowsAdded: before,
        rowInterval: Math.max(8, 20 - 0.5 * before),
        rowTimer: 2.5 * config.STEP,
      });

      const { state } = stepUntilRowAdded(start);

      expect(state.rowsAdded).toBe(n);
      expect(state.rowInterval).toBeCloseTo(interval, 9);
      expect(state.rowTimer).toBeGreaterThan(interval - 2 * config.STEP);
      expect(state.rowTimer).toBeLessThanOrEqual(interval);
    });
  });

  test('GRID_08 the round ends when a bubble reaches the death row', () => {
    // By a landing: the shot stops below the full rows, in the death row.
    const landing = flyToEnd(
      shotInto(
        makeState({ rows: fullUpToDeathRow(), parity: 0, score: 120 }),
        config.DEATH_ROW,
        4,
      ),
    );
    expect(landing.events).toContainEqual({
      type: 'landed',
      row: config.DEATH_ROW,
      col: 4,
    });
    expect(landing.state.phase).toBe('over');
    expect(landing.events).toContainEqual({ type: 'gameOver', score: 120 });

    // A landing in the death row that pops its group does not end the round.
    // Parity 0: (13, 4) hangs on (12, 4) and (12, 5).
    const rows = fullUpToDeathRow();
    const lowest = fullRow();
    lowest[4] = { color: 2, kind: 'plain' };
    lowest[5] = { color: 2, kind: 'plain' };
    rows[config.DEATH_ROW - 1] = lowest;
    const popping = flyToEnd(
      shotInto(makeState({ rows, parity: 0 }), config.DEATH_ROW, 4),
    );
    expect(popping.events.some((e) => e.type === 'popped')).toBe(true);
    expect(popping.state.phase).toBe('ready');
    expect(popping.events.some((e) => e.type === 'gameOver')).toBe(false);

    // By an added row: the lowest full row moves into the death row.
    const added = stepUntilRowAdded(
      makeState({
        rows: fullUpToDeathRow(),
        score: 340,
        rowTimer: 2.5 * config.STEP,
      }),
    );
    expect(added.state.phase).toBe('over');
    expect(added.events).toContainEqual({ type: 'gameOver', score: 340 });

    // After the end, step and fire change nothing.
    const over = added.state;
    let later = over;
    for (let i = 0; i < 10; i++) {
      const result = step(later, config.STEP);
      expect(result.events).toEqual([]);
      later = result.state;
    }
    expect(later).toEqual(over);
    const fired = applyIntent(over, { type: 'fire' });
    expect(fired.events).toEqual([]);
    expect(fired.state).toEqual(over);
  });

  test('GRID_09 a new round starts with 5 full rows', () => {
    for (const seed of [1, 42, 2026]) {
      const state = createGame(seed);
      for (let r = 0; r < Math.max(state.rows.length, 5); r++) {
        const cells = state.rows[r] ?? [];
        if (r < 5) {
          expect(cells).toHaveLength(config.COLS);
          expect(cells.every((cell) => cell !== null)).toBe(true);
        } else {
          expect(cells.every((cell) => cell === null)).toBe(true);
        }
      }
      expect(state.phase).toBe('ready');
    }
  });
});
