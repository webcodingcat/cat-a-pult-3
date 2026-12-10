import { describe, expect, test } from 'vitest';
import type { Color, GameEvent } from './index';
import { field, flyToEnd, makeState, occupied, shotInto } from './testing';

// Parity 0: row 0 is not shifted. Every shot here is a colour-2 bubble that
// rises at x 6.5 into the free cell (0, 6), next to (0, 5) and (0, 7).
const LANDING = { row: 0, col: 6 };

// Other colours beside the landing cell; they hang on the top row.
const OTHERS: Record<number, Color> = { 7: 1, 8: 1 };

type Layout = Record<number, Record<number, Color>>;

function shoot(cells: Layout, score = 0) {
  const start = makeState({ rows: field(cells), parity: 0, score });
  return flyToEnd(shotInto(start, LANDING.row, LANDING.col));
}

function cellsOf(
  events: GameEvent[],
  type: 'popped' | 'fell',
): string[] | undefined {
  const event = events.find((e) => e.type === type);
  if (!event || (event.type !== 'popped' && event.type !== 'fell')) return;
  return event.cells.map((c) => `${c.row},${c.col}`).sort();
}

function pointsOf(events: GameEvent[], type: 'popped' | 'fell'): number[] {
  return events.flatMap((e) =>
    (e.type === 'popped' || e.type === 'fell') && e.type === type
      ? [e.points]
      : [],
  );
}

describe('core', () => {
  describe('GRID_04 a group of three or more of one colour pops', () => {
    test.each<{ name: string; cells: Layout; popped?: string[] }>([
      {
        name: '2 stays',
        cells: { 0: { 5: 2, ...OTHERS } },
        popped: undefined,
      },
      {
        name: '3 pops',
        cells: { 0: { 4: 2, 5: 2, ...OTHERS } },
        popped: ['0,4', '0,5', '0,6'],
      },
      {
        // (2, 3) and (2, 4) touch the shot only through the chain above them.
        name: '5 in a chain pop',
        cells: {
          0: { 5: 2, ...OTHERS },
          1: { 4: 2 },
          2: { 3: 2, 4: 2 },
        },
        popped: ['0,5', '0,6', '1,4', '2,3', '2,4'],
      },
    ])('$name', ({ cells, popped }) => {
      const { state, events } = shoot(cells);

      expect(events).toContainEqual({ type: 'landed', ...LANDING });
      expect(cellsOf(events, 'popped')).toEqual(popped);
      const before = occupied(
        makeState({ rows: field({ ...cells, 0: { ...cells[0], 6: 2 } }) }),
      );
      const expected = before.filter((key) => !popped?.includes(key)).sort();
      expect(occupied(state).sort()).toEqual(expected);
      expect(state.rows[0]?.[7]).toEqual({ color: 1, kind: 'plain' });
      expect(state.rows[0]?.[8]).toEqual({ color: 1, kind: 'plain' });
      expect(state.phase).toBe('ready');
    });
  });

  test('GRID_05 bubbles without a path to the top row fall', () => {
    // The group (0, 3) to (0, 6) pops. (1, 4) and (2, 4) hang only on it and
    // fall; (1, 2) also touches it but hangs on (0, 1) through (1, 1).
    const { state, events } = shoot({
      0: { 1: 3, 3: 2, 4: 2, 5: 2 },
      1: { 1: 0, 2: 1, 4: 1 },
      2: { 4: 0 },
    });

    expect(cellsOf(events, 'popped')).toEqual(['0,3', '0,4', '0,5', '0,6']);
    expect(cellsOf(events, 'fell')).toEqual(['1,4', '2,4']);
    const fell = events.find((e) => e.type === 'fell');
    expect(fell?.type === 'fell' && fell.cells).toContainEqual({
      row: 1,
      col: 4,
      bubble: { color: 1, kind: 'plain' },
    });
    expect(occupied(state).sort()).toEqual(['0,1', '1,1', '1,2']);
    expect(state.phase).toBe('ready');
  });

  test('SCORE_01 popped and fallen bubbles add points to the score', () => {
    const three = shoot({ 0: { 4: 2, 5: 2 } }, 100);
    expect(pointsOf(three.events, 'popped')).toEqual([30]);
    expect(pointsOf(three.events, 'fell')).toEqual([]);
    expect(three.state.score).toBe(130);

    const five = shoot({ 0: { 5: 2 }, 1: { 4: 2 }, 2: { 3: 2, 4: 2 } }, 100);
    expect(pointsOf(five.events, 'popped')).toEqual([70]);
    expect(five.state.score).toBe(170);

    // A group of 3 with two bubbles hanging only on it.
    const falling = shoot({ 0: { 4: 2, 5: 2 }, 1: { 4: 1 }, 2: { 4: 0 } }, 100);
    expect(pointsOf(falling.events, 'popped')).toEqual([30]);
    expect(pointsOf(falling.events, 'fell')).toEqual([40]);
    expect(falling.state.score).toBe(170);
  });
});
