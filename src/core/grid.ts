import { config } from './config';
import type { GameState } from './types';

export function shift(state: GameState, row: number): 0 | 1 {
  return ((row + state.parity) % 2) as 0 | 1;
}

export function cellCenter(
  state: GameState,
  row: number,
  col: number,
): { x: number; y: number } {
  return {
    x: col + 0.5 + shift(state, row) * 0.5,
    y: 0.5 + row * config.ROW_HEIGHT,
  };
}

/** The up to six cells touching a cell, inside the columns and row >= 0. */
export function neighbours(
  state: GameState,
  row: number,
  col: number,
): { row: number; col: number }[] {
  const off = shift(state, row) === 1 ? 0 : -1;
  const all = [
    { row, col: col - 1 },
    { row, col: col + 1 },
    { row: row - 1, col: col + off },
    { row: row - 1, col: col + off + 1 },
    { row: row + 1, col: col + off },
    { row: row + 1, col: col + off + 1 },
  ];
  return all.filter((n) => n.row >= 0 && n.col >= 0 && n.col < config.COLS);
}
