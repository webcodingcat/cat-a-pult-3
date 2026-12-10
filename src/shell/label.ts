import type { GameState } from '../core';

/** Canvas label: "Field: <n> bubbles, lowest row <r>" (r counts from 1 at the top). */
export function fieldLabel(state: GameState): string {
  let count = 0;
  let lowest = 0;
  state.rows.forEach((row, r) => {
    const n = row.filter((cell) => cell !== null).length;
    count += n;
    if (n > 0) lowest = r + 1;
  });
  if (count === 0) return 'Field: 0 bubbles';
  return `Field: ${count} bubbles, lowest row ${lowest}`;
}
