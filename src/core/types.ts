export type Color = 0 | 1 | 2 | 3 | 4;
export type BubbleKind = 'plain';
export interface Bubble {
  color: Color;
  kind: BubbleKind;
}
export type Cell = Bubble | null;
export type Phase = 'ready' | 'flying' | 'over';

export interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bubble: Bubble;
}

export interface GameState {
  /** rows[0] is the top row; every row has COLS cells. */
  rows: Cell[][];
  /** shift(row) = (row + parity) % 2 */
  parity: 0 | 1;
  phase: Phase;
  /** radians */
  aim: number;
  current: Bubble;
  next: Bubble;
  shot: Shot | null;
  score: number;
  rowTimer: number;
  rowInterval: number;
  rowsAdded: number;
  /** state of the seeded generator (uint32) */
  rng: number;
}

export type Intent = { type: 'aim'; angle: number } | { type: 'fire' };

export type GameEvent =
  | { type: 'shot' }
  | { type: 'bounce'; x: number; y: number }
  | { type: 'landed'; row: number; col: number }
  | {
      type: 'popped';
      cells: { row: number; col: number; bubble: Bubble }[];
      points: number;
    }
  | {
      type: 'fell';
      cells: { row: number; col: number; bubble: Bubble }[];
      points: number;
    }
  | { type: 'rowAdded' }
  | { type: 'gameOver'; score: number };
