import { config } from './config';
import { randomColor } from './rng';
import type { Cell, GameEvent, GameState } from './types';

/** Adds a full row at the top; every bubble moves down and keeps its x. */
export function addRow(state: GameState): {
  state: GameState;
  events: GameEvent[];
} {
  let rng = state.rng;
  const top: Cell[] = [];
  for (let c = 0; c < config.COLS; c++) {
    const r = randomColor(rng);
    rng = r.rng;
    top.push({ color: r.color, kind: 'plain' });
  }
  const rowsAdded = state.rowsAdded + 1;
  const rowInterval = Math.max(
    config.ROW_INTERVAL_MIN,
    config.ROW_INTERVAL_START - rowsAdded * config.ROW_INTERVAL_STEP,
  );
  return {
    state: {
      ...state,
      rows: [top, ...state.rows],
      parity: state.parity === 0 ? 1 : 0,
      rowsAdded,
      rowInterval,
      rowTimer: rowInterval,
      rng,
    },
    events: [{ type: 'rowAdded' }],
  };
}

/** True when any bubble is in the death row or below. */
export function reachedDeathRow(state: GameState): boolean {
  return state.rows.some(
    (cells, r) => r >= config.DEATH_ROW && cells.some((cell) => cell !== null),
  );
}
