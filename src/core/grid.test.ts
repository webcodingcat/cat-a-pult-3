import { describe, expect, test } from 'vitest';
import { cellCenter, type GameState } from './index';

// A round with only the field fields cellCenter can depend on chosen.
function stateWithParity(parity: 0 | 1): GameState {
  return {
    rows: [],
    parity,
    phase: 'ready',
    aim: Math.PI / 2,
    current: { color: 0, kind: 'plain' },
    next: { color: 1, kind: 'plain' },
    shot: null,
    score: 0,
    rowTimer: 20,
    rowInterval: 20,
    rowsAdded: 0,
    rng: 1,
  };
}

const ROW_HEIGHT = Math.sqrt(3) / 2;
const LAST_COL = 9;

// With parity p, a row r is shifted by half a bubble when (r + p) is odd.
const cases = [0, 1].flatMap((parity) =>
  [0, 1, 2, 3].flatMap((row) =>
    [0, LAST_COL].map((col) => ({
      parity: parity as 0 | 1,
      row,
      col,
      shifted: (row + parity) % 2 === 1,
    })),
  ),
);

describe('core', () => {
  describe('GRID_01 rows are shifted by half a bubble', () => {
    test.each(cases)(
      'parity $parity, row $row, col $col',
      ({ parity, row, col, shifted }) => {
        const state = stateWithParity(parity);
        const centre = cellCenter(state, row, col);
        expect(centre.x).toBeCloseTo(col + 0.5 + (shifted ? 0.5 : 0), 9);
        expect(centre.y).toBeCloseTo(0.5 + row * ROW_HEIGHT, 9);
        if (row > 0) {
          const above = cellCenter(state, row - 1, col);
          expect(centre.y - above.y).toBeCloseTo(ROW_HEIGHT, 9);
          expect(Math.abs(centre.x - above.x)).toBeCloseTo(0.5, 9);
        }
      },
    );
  });
});
