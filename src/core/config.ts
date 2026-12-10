const COLS = 10;
const FIELD_WIDTH = COLS + 0.5;

/** Game parameters (SPEC.md "Game parameters"). Lengths in bubble diameters. */
export const config = {
  COLS,
  DEATH_ROW: 13,
  START_ROWS: 5,
  FIELD_WIDTH,
  FIELD_HEIGHT: 16,
  ROW_HEIGHT: Math.sqrt(3) / 2,
  WALL_LEFT: 0.5,
  WALL_RIGHT: FIELD_WIDTH - 0.5,
  CANNON_X: FIELD_WIDTH / 2,
  CANNON_Y: 15,
  AIM_MIN: (10 * Math.PI) / 180,
  AIM_MAX: (170 * Math.PI) / 180,
  TURN_RATE: Math.PI / 2,
  SHOT_SPEED: 18,
  STEP: 1 / 120,
  ROW_INTERVAL_START: 20,
  ROW_INTERVAL_STEP: 0.5,
  ROW_INTERVAL_MIN: 8,
  POINTS_POP: 10,
  POINTS_EXTRA: 10,
  POINTS_FALL: 20,
} as const;
