import { expect, type Locator, type Page } from '@playwright/test';
import {
  applyIntent,
  config,
  createGame,
  type GameState,
  step,
} from '../src/core';

const LABEL = /^Field: (\d+) bubbles/;

export function canvas(page: Page): Locator {
  return page.locator('canvas');
}

// Opens the game with a fixed seed under a paused test clock, after its
// first frame has been drawn. Advance game time with page.clock.runFor.
export async function openGame(page: Page, seed: number): Promise<void> {
  await page.clock.install();
  await page.goto(`./?seed=${seed}`);
  await expect(canvas(page)).toHaveAttribute('aria-label', LABEL, {
    timeout: 5_000,
  });
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(now + 1_000);
  await page.clock.runFor(100);
}

// Activates a button the way the player of the project does: a tap on
// phones, a click on desktops.
export async function press(page: Page, button: Locator): Promise<void> {
  const isTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  if (isTouch) await button.tap({ timeout: 5_000 });
  else await button.click({ timeout: 5_000 });
}

// Opens the game on the start view (openGame), presses Play and lets the
// first frame of the round run.
export async function openRound(page: Page, seed: number): Promise<void> {
  await openGame(page, seed);
  await press(page, page.getByRole('button', { name: 'Play', exact: true }));
  await page.clock.runFor(100);
  await expect(page.getByTestId('status')).toHaveText('Playing', {
    timeout: 5_000,
  });
}

// Number of bubbles on the field, read from the canvas label
// "Field: <n> bubbles, lowest row <r>".
export async function bubbleCount(page: Page): Promise<number> {
  const label = (await canvas(page).getAttribute('aria-label')) ?? '';
  const match = LABEL.exec(label);
  if (!match?.[1]) throw new Error(`unexpected canvas label: ${label}`);
  return Number(match[1]);
}

// Waits until the canvas label reports the given number of bubbles.
export async function expectBubbleCount(
  page: Page,
  count: number,
): Promise<void> {
  await expect(canvas(page)).toHaveAttribute(
    'aria-label',
    new RegExp(`^Field: ${count} bubbles`),
    { timeout: 5_000 },
  );
}

// Turns field coordinates (one bubble = 1) into page coordinates.
export async function fieldToPage(
  page: Page,
  x: number,
  y: number,
): Promise<{ x: number; y: number }> {
  const box = await canvas(page).boundingBox({ timeout: 5_000 });
  if (!box) throw new Error('canvas is not visible');
  return {
    x: box.x + (x / config.FIELD_WIDTH) * box.width,
    y: box.y + (y / config.FIELD_HEIGHT) * box.height,
  };
}

// Field point 8 units from the cannon in the direction of the angle, moved
// closer to the cannon where 8 units would leave the field at the side.
export function aimPoint(angle: number): { x: number; y: number } {
  const halfWidth = config.FIELD_WIDTH / 2 - 0.25;
  const cos = Math.abs(Math.cos(angle));
  const distance = Math.min(8, cos > 0 ? halfWidth / cos : 8);
  return {
    x: config.CANNON_X + distance * Math.cos(angle),
    y: config.CANNON_Y - distance * Math.sin(angle),
  };
}

// The canvas label of a field: "Field: <n> bubbles, lowest row <r>" with r
// counted from 1 at the top, "Field: 0 bubbles" when empty.
function labelOf(state: GameState): string {
  let count = 0;
  let lowest = -1;
  state.rows.forEach((row, index) => {
    for (const cell of row) {
      if (cell) {
        count++;
        lowest = index;
      }
    }
  });
  if (count === 0) return 'Field: 0 bubbles';
  return `Field: ${count} bubbles, lowest row ${lowest + 1}`;
}

// Simulates the core in Node: a new round with this seed, the given shots
// fired one after another, each flying until it has been resolved. Returns
// the canvas label the page shows afterwards (as long as no new row came
// in meanwhile).
export function expectedLabel(seed: number, angles: number[]): string {
  let state = createGame(seed);
  const maxSteps = Math.ceil(10 / config.STEP);
  for (const angle of angles) {
    state = applyIntent(state, { type: 'aim', angle }).state;
    state = applyIntent(state, { type: 'fire' }).state;
    for (let i = 0; i < maxSteps && state.phase === 'flying'; i++) {
      state = step(state, config.STEP).state;
    }
  }
  return labelOf(state);
}

// Simulates the core in Node along a time line: a new round with this
// seed, stepped like the page from the start of the round, each shot fired
// at its time in seconds of game time, until `end`. Rows come in on the
// row timer as on the page. Returns the canvas label at `end`, or null
// when a shot is due while the one before still flies.
export function expectedTimedLabel(
  seed: number,
  shots: { angle: number; at: number }[],
  end: number,
): string | null {
  let state = createGame(seed);
  let steps = 0;
  const runUntil = (time: number): void => {
    while (steps * config.STEP < time - 1e-9 && state.phase !== 'over') {
      state = step(state, config.STEP).state;
      steps++;
    }
  };
  for (const shot of shots) {
    runUntil(shot.at);
    if (state.phase !== 'ready') return null;
    state = applyIntent(state, { type: 'aim', angle: shot.angle }).state;
    state = applyIntent(state, { type: 'fire' }).state;
  }
  runUntil(end);
  return labelOf(state);
}

// Whether the first shot of a new round with this seed, fired at the
// angle, pops a group. Simulates the core in Node.
function firstShotPops(seed: number, angle: number): boolean {
  let state = applyIntent(createGame(seed), { type: 'aim', angle }).state;
  state = applyIntent(state, { type: 'fire' }).state;
  const maxSteps = Math.ceil(10 / config.STEP);
  for (let i = 0; i < maxSteps && state.phase === 'flying'; i++) {
    const result = step(state, config.STEP);
    if (result.events.some((e) => e.type === 'popped')) return true;
    state = result.state;
  }
  return false;
}

// Angle in radians whose first shot pops a group in a new round with this
// seed: the middle of the widest range of such angles, so that the angle
// the page derives from a clicked pixel still pops.
export function findPoppingAim(seed: number): number {
  const stepSize = Math.PI / 720;
  let best: { from: number; to: number } | null = null;
  let start: number | null = null;
  let previous = config.AIM_MIN;
  for (let a = config.AIM_MIN; a <= config.AIM_MAX + 1e-9; a += stepSize) {
    if (firstShotPops(seed, a)) {
      start ??= a;
    } else if (start !== null) {
      if (!best || previous - start > best.to - best.from) {
        best = { from: start, to: previous };
      }
      start = null;
    }
    previous = a;
  }
  if (start !== null && (!best || previous - start > best.to - best.from)) {
    best = { from: start, to: previous };
  }
  if (!best) throw new Error(`no first shot pops a group with seed ${seed}`);
  return (best.from + best.to) / 2;
}

// Aims at the angle and fires: a mouse click on desktops, a touch on
// phones (dispatched pointer events, as Playwright has no touch drag).
export async function fireAt(page: Page, angle: number): Promise<void> {
  const point = aimPoint(angle);
  const target = await fieldToPage(page, point.x, point.y);
  const isTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  if (!isTouch) {
    await page.mouse.move(target.x, target.y);
    await page.mouse.click(target.x, target.y);
    return;
  }
  await touch(page, 'pointerdown', angle);
  await touch(page, 'pointermove', angle);
  await touch(page, 'pointerup', angle);
}

// Dispatches one touch pointer event on the canvas at the point that aims
// at the angle (Playwright has no touch drag).
export async function touch(
  page: Page,
  type: 'pointerdown' | 'pointermove' | 'pointerup',
  angle: number,
): Promise<void> {
  const point = aimPoint(angle);
  const target = await fieldToPage(page, point.x, point.y);
  await canvas(page).dispatchEvent(
    type,
    {
      pointerId: 7,
      pointerType: 'touch',
      isPrimary: true,
      clientX: target.x,
      clientY: target.y,
      buttons: type === 'pointerup' ? 0 : 1,
    },
    { timeout: 5_000 },
  );
}

// The number shown in a HUD element.
export async function hudNumber(
  page: Page,
  testId: 'score' | 'best' | 'row-timer',
): Promise<number> {
  const text = (
    (await page.getByTestId(testId).textContent({ timeout: 5_000 })) ?? ''
  ).trim();
  if (!/^\d+$/.test(text)) throw new Error(`${testId} shows "${text}"`);
  return Number(text);
}

// Lets rows come in without shooting until the round ends (the rows reach
// the death line after about 162 s of game time).
export async function playToGameOver(page: Page): Promise<void> {
  await page.clock.runFor(200_000);
  await expect(page.getByTestId('status')).toHaveText('Game over', {
    timeout: 5_000,
  });
}
