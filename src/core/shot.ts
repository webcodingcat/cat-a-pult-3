import { config } from './config';
import { cellCenter } from './grid';
import type { GameState, Shot } from './types';

/** Moves the shot by dt and mirrors it at the side walls. */
export function moveShot(
  shot: Shot,
  dt: number,
): { shot: Shot; bounced: boolean } {
  let x = shot.x + shot.vx * dt;
  let vx = shot.vx;
  let bounced = false;
  if (x < config.WALL_LEFT) {
    x = 2 * config.WALL_LEFT - x;
    vx = -vx;
    bounced = true;
  } else if (x > config.WALL_RIGHT) {
    x = 2 * config.WALL_RIGHT - x;
    vx = -vx;
    bounced = true;
  }
  return { shot: { ...shot, x, y: shot.y + shot.vy * dt, vx }, bounced };
}

/** True when the shot touches a bubble (centres closer than 1) or the top edge. */
export function touches(state: GameState, shot: Shot): boolean {
  if (shot.y <= 0.5) return true;
  for (let r = 0; r < state.rows.length; r++) {
    const cells = state.rows[r] ?? [];
    for (let c = 0; c < cells.length; c++) {
      if (!cells[c]) continue;
      const p = cellCenter(state, r, c);
      if (Math.hypot(p.x - shot.x, p.y - shot.y) < 1) return true;
    }
  }
  return false;
}

/** The free cell nearest to the stop point, within 2 rows of it. */
export function nearestFreeCell(
  state: GameState,
  x: number,
  y: number,
): { row: number; col: number } {
  const near = Math.max(0, Math.round((y - 0.5) / config.ROW_HEIGHT));
  let best = { row: near, col: 0 };
  let bestDist = Number.POSITIVE_INFINITY;
  for (let row = Math.max(0, near - 2); row <= near + 2; row++) {
    for (let col = 0; col < config.COLS; col++) {
      if (state.rows[row]?.[col]) continue;
      const p = cellCenter(state, row, col);
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = { row, col };
      }
    }
  }
  return best;
}
