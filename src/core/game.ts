import { config } from './config';
import { dealBubble, refreshHand } from './deal';
import { resolveLanding } from './resolve';
import { randomColor } from './rng';
import { addRow, reachedDeathRow } from './rows';
import { moveShot, nearestFreeCell, touches } from './shot';
import type { Cell, GameEvent, GameState, Intent } from './types';

export function createGame(seed: number): GameState {
  let rng = seed >>> 0;
  const rows: Cell[][] = [];
  for (let r = 0; r < config.START_ROWS; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < config.COLS; c++) {
      const d = randomColor(rng);
      rng = d.rng;
      row.push({ color: d.color, kind: 'plain' });
    }
    rows.push(row);
  }
  const base: GameState = {
    rows,
    parity: 0,
    phase: 'ready',
    aim: Math.PI / 2,
    current: { color: 0, kind: 'plain' },
    next: { color: 0, kind: 'plain' },
    shot: null,
    score: 0,
    rowTimer: config.ROW_INTERVAL_START,
    rowInterval: config.ROW_INTERVAL_START,
    rowsAdded: 0,
    rng,
  };
  const current = dealBubble(base);
  const next = dealBubble({ ...base, rng: current.rng });
  return { ...base, current: current.bubble, next: next.bubble, rng: next.rng };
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

function finishStep(
  state: GameState,
  events: GameEvent[],
): { state: GameState; events: GameEvent[] } {
  let current = state;
  if (current.rowTimer <= 0) {
    const added = addRow(current);
    current = added.state;
    events.push(...added.events);
  }
  current = refreshHand(current);
  if (reachedDeathRow(current)) {
    current = { ...current, phase: 'over', shot: null };
    events.push({ type: 'gameOver', score: current.score });
  }
  return { state: current, events };
}

export function step(
  state: GameState,
  dt: number,
): { state: GameState; events: GameEvent[] } {
  if (state.phase === 'over') return { state, events: [] };
  const timed = { ...state, rowTimer: state.rowTimer - dt };
  if (timed.phase !== 'flying' || !timed.shot) return finishStep(timed, []);
  const events: GameEvent[] = [];
  const moved = moveShot(timed.shot, dt);
  const shot = moved.shot;
  if (moved.bounced) events.push({ type: 'bounce', x: shot.x, y: shot.y });
  if (!touches(timed, shot)) return { state: { ...timed, shot }, events };

  const { row, col } = nearestFreeCell(timed, shot.x, shot.y);
  const rows = timed.rows.map((r) => r.slice());
  while (rows.length <= row) rows.push(new Array<Cell>(config.COLS).fill(null));
  const target = rows[row];
  if (target) target[col] = shot.bubble;
  events.push({ type: 'landed', row, col });
  const resolved = resolveLanding({ ...timed, rows }, row, col);
  events.push(...resolved.events);
  const d = dealBubble(resolved.state);
  return finishStep(
    {
      ...resolved.state,
      phase: 'ready',
      shot: null,
      current: timed.next,
      next: d.bubble,
      rng: d.rng,
    },
    events,
  );
}
