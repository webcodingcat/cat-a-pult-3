import { expect, type Locator, type Page } from '@playwright/test';
import { applyIntent, config, createGame, step } from '../src/core';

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
function aimPoint(angle: number): { x: number; y: number } {
  const halfWidth = config.FIELD_WIDTH / 2 - 0.25;
  const cos = Math.abs(Math.cos(angle));
  const distance = Math.min(8, cos > 0 ? halfWidth / cos : 8);
  return {
    x: config.CANNON_X + distance * Math.cos(angle),
    y: config.CANNON_Y - distance * Math.sin(angle),
  };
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
  const touch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  if (!touch) {
    await page.mouse.move(target.x, target.y);
    await page.mouse.click(target.x, target.y);
    return;
  }
  const init = {
    pointerId: 7,
    pointerType: 'touch',
    isPrimary: true,
    clientX: target.x,
    clientY: target.y,
  };
  await canvas(page).dispatchEvent('pointerdown', { ...init, buttons: 1 });
  await canvas(page).dispatchEvent('pointermove', { ...init, buttons: 1 });
  await canvas(page).dispatchEvent('pointerup', { ...init, buttons: 0 });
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
