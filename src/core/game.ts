import { config } from './config';
import { resolveLanding } from './resolve';
import { randomColor } from './rng';
import { moveShot, nearestFreeCell, touches } from './shot';
import type { Bubble, Cell, GameEvent, GameState, Intent } from './types';

function deal(rng: number): { bubble: Bubble; rng: number } {
  const r = randomColor(rng);
  return { bubble: { color: r.color, kind: 'plain' }, rng: r.rng };
}

export function createGame(seed: number): GameState {
  let rng = seed >>> 0;
  const rows: Cell[][] = [];
  for (let r = 0; r < config.START_ROWS; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < config.COLS; c++) {
      const d = deal(rng);
      rng = d.rng;
      row.push(d.bubble);
    }
    rows.push(row);
  }
  const current = deal(rng);
  const next = deal(current.rng);
  return {
    rows,
    parity: 0,
    phase: 'ready',
    aim: Math.PI / 2,
    current: current.bubble,
    next: next.bubble,
    shot: null,
    score: 0,
    rowTimer: config.ROW_INTERVAL_START,
    rowInterval: config.ROW_INTERVAL_START,
    rowsAdded: 0,
    rng: next.rng,
  };
}

export function applyIntent(
  state: GameState,
  intent: Intent,
): { state: GameState; events: GameEvent[] } {
  if (intent.type === 'aim') {
    const aim = Math.min(
      config.AIM_MAX,
      Math.max(config.AIM_MIN, intent.angle),
    );
    return { state: { ...state, aim }, events: [] };
  }
  if (state.phase !== 'ready') return { state, events: [] };
  return {
    state: {
      ...state,
      phase: 'flying',
      shot: {
        x: config.CANNON_X,
        y: config.CANNON_Y,
        vx: config.SHOT_SPEED * Math.cos(state.aim),
        vy: -config.SHOT_SPEED * Math.sin(state.aim),
        bubble: state.current,
      },
    },
    events: [{ type: 'shot' }],
  };
}

export function step(
  state: GameState,
  dt: number,
): { state: GameState; events: GameEvent[] } {
  if (state.phase !== 'flying' || !state.shot) return { state, events: [] };
  const events: GameEvent[] = [];
  const moved = moveShot(state.shot, dt);
  const shot = moved.shot;
  if (moved.bounced) events.push({ type: 'bounce', x: shot.x, y: shot.y });
  if (!touches(state, shot)) return { state: { ...state, shot }, events };

  const { row, col } = nearestFreeCell(state, shot.x, shot.y);
  const rows = state.rows.map((r) => r.slice());
  while (rows.length <= row) rows.push(new Array<Cell>(config.COLS).fill(null));
  const target = rows[row];
  if (target) target[col] = shot.bubble;
  events.push({ type: 'landed', row, col });
  const resolved = resolveLanding({ ...state, rows }, row, col);
  events.push(...resolved.events);
  const d = deal(state.rng);
  return {
    state: {
      ...resolved.state,
      phase: 'ready',
      shot: null,
      current: state.next,
      next: d.bubble,
      rng: d.rng,
    },
    events,
  };
}
