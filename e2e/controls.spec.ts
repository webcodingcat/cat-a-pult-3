import { expect, type Page, test } from '@playwright/test';
import { config } from '../src/core/config';
import {
  bubbleCount,
  canvas,
  expectedLabel,
  expectedTimedLabel,
  fireAt,
  hudNumber,
  openRound,
  press,
  touch,
} from './helpers';

const UP = Math.PI / 2;
const DEGREE = Math.PI / 180;

// Game time on the page for CTRL_02 (seconds from the start of the round):
// openRound runs 0.1 s, the first hold of ArrowLeft 1.5 s, each shot gets
// SHOT_WAIT to land, the hold of ArrowRight takes RIGHT_HOLD before its shot.
const SHOT_WAIT = 4;
const LEFT_HOLD = 1.5;
const RIGHT_HOLD = 2.5;
const LEFT_SHOTS = 2;

// When each shot of CTRL_02 is fired and when the test reads the label;
// `shift` moves the time line to allow for the frames of the page.
function limitsTimeline(
  angles: number[],
  shift: number,
): { shots: { angle: number; at: number }[]; end: number } {
  let time = 0.1 + LEFT_HOLD;
  const shots = angles.map((angle, index) => {
    if (index === angles.length - 1) time += RIGHT_HOLD;
    const shot = { angle, at: time + shift };
    time += SHOT_WAIT;
    return shot;
  });
  return { shots, end: time + shift };
}

function limitsLabel(seed: number, angles: number[], shift = 0): string | null {
  const { shots, end } = limitsTimeline(angles, shift);
  return expectedTimedLabel(seed, shots, end);
}

const LIMIT_SHOTS = [
  ...Array<number>(LEFT_SHOTS).fill(config.AIM_MAX),
  config.AIM_MIN,
];

// A seed for CTRL_02 whose final label does not depend on the frame timing
// and changes when a left-limit shot or the right-limit shot is replaced by
// a straight-up shot. The first left-limit shot is the exception: it bounces
// back to the middle and lands in the cell of a straight-up shot for every
// seed, so no label can tell it apart.
function seedForLimits(): number {
  for (let seed = 1; seed <= 1_000; seed++) {
    const label = limitsLabel(seed, LIMIT_SHOTS);
    if (!label) continue;
    if (
      limitsLabel(seed, LIMIT_SHOTS, -0.05) !== label ||
      limitsLabel(seed, LIMIT_SHOTS, 0.05) !== label
    ) {
      continue;
    }
    const replaced = LIMIT_SHOTS.slice(1).map((_, i) =>
      LIMIT_SHOTS.map((angle, j) => (j === i + 1 ? UP : angle)),
    );
    if (replaced.every((angles) => limitsLabel(seed, angles) !== label)) {
      return seed;
    }
  }
  throw new Error('no seed tells the aim limits from straight up');
}

// A finger put down at `from` and dragged to `to`: the field after a shot
// at `to` differs from shots at `from` and straight up, and stays the same
// within one degree around `to` (the page derives the angle from a pixel).
function dragForTouch(): { seed: number; from: number; to: number } {
  for (let seed = 1; seed <= 200; seed++) {
    for (let deg = 30; deg <= 150; deg += 5) {
      const to = deg * DEGREE;
      const label = expectedLabel(seed, [to]);
      if (
        expectedLabel(seed, [to - DEGREE]) !== label ||
        expectedLabel(seed, [to + DEGREE]) !== label ||
        expectedLabel(seed, [UP]) === label
      ) {
        continue;
      }
      for (const fromDeg of [160, 20]) {
        const from = fromDeg * DEGREE;
        if (expectedLabel(seed, [from]) !== label) return { seed, from, to };
      }
    }
  }
  throw new Error('no seed and angle suit the touch drag');
}

async function expectStatus(page: Page, status: string): Promise<void> {
  await expect(page.getByTestId('status')).toHaveText(status, {
    timeout: 5_000,
  });
}

// With a shot in flight, `pause` stops the round for 5 s of game time and
// `resume` lets the shot land and the timer run on.
async function pauseShotInFlight(
  page: Page,
  pause: () => Promise<void>,
  resume: () => Promise<void>,
): Promise<void> {
  const before = await bubbleCount(page);
  await fireAt(page, UP);
  await page.clock.runFor(100);
  await pause();
  await expectStatus(page, 'Paused');
  const timer = await hudNumber(page, 'row-timer');
  const count = await bubbleCount(page);
  expect(count).toBe(before);
  await page.clock.runFor(5_000);
  expect(await hudNumber(page, 'row-timer')).toBe(timer);
  expect(await bubbleCount(page)).toBe(count);
  await resume();
  await expectStatus(page, 'Playing');
  await page.clock.runFor(3_000);
  await expect
    .poll(() => bubbleCount(page), { timeout: 5_000 })
    .not.toBe(before);
  await expect
    .poll(() => hudNumber(page, 'row-timer'), { timeout: 5_000 })
    .toBeLessThan(timer);
}

// Sets document.visibilityState as a hidden or shown tab would and
// dispatches visibilitychange (no test browser really hides a page).
async function setVisibility(
  page: Page,
  state: 'hidden' | 'visible',
): Promise<void> {
  await page.evaluate((value) => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => value,
    });
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => value === 'hidden',
    });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);
}

test.describe('controls', () => {
  test('CTRL_02', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the arrow keys are tested on the desktop projects');
    const seed = seedForLimits();
    await openRound(page, seed);
    await test.step('ArrowLeft to the left limit, Space', async () => {
      await page.keyboard.down('ArrowLeft');
      await page.clock.runFor(LEFT_HOLD * 1_000);
      await page.keyboard.up('ArrowLeft');
      for (let i = 0; i < LEFT_SHOTS; i++) {
        await page.keyboard.press('Space');
        await page.clock.runFor(SHOT_WAIT * 1_000);
      }
    });
    await test.step('ArrowRight to the right limit, Space', async () => {
      await page.keyboard.down('ArrowRight');
      await page.clock.runFor(RIGHT_HOLD * 1_000);
      await page.keyboard.up('ArrowRight');
      await page.keyboard.press('Space');
      await page.clock.runFor(SHOT_WAIT * 1_000);
    });
    await expect(canvas(page)).toHaveAttribute(
      'aria-label',
      limitsLabel(seed, LIMIT_SHOTS) ?? '',
      { timeout: 5_000 },
    );
  });

  test('CTRL_03', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch dragging is tested on the phone projects');
    const { seed, from, to } = dragForTouch();
    await openRound(page, seed);
    const before = await bubbleCount(page);
    await touch(page, 'pointerdown', from);
    await touch(page, 'pointermove', to);
    await page.clock.runFor(2_000);
    expect(await bubbleCount(page)).toBe(before);
    await touch(page, 'pointerup', to);
    await page.clock.runFor(3_000);
    await expect(canvas(page)).toHaveAttribute(
      'aria-label',
      expectedLabel(seed, [to]),
      { timeout: 5_000 },
    );
  });

  test('CTRL_04', async ({ page, isMobile }) => {
    await openRound(page, 1);
    if (!isMobile) {
      await test.step('P key', async () => {
        const key = () => page.keyboard.press('p');
        await pauseShotInFlight(page, key, key);
      });
    }
    await test.step('Pause and Resume buttons', async () => {
      await pauseShotInFlight(
        page,
        () => press(page, page.getByRole('button', { name: 'Pause' })),
        () => press(page, page.getByRole('button', { name: 'Resume' })),
      );
    });
  });

  test('CTRL_05', async ({ page }) => {
    await openRound(page, 1);
    await setVisibility(page, 'hidden');
    await expectStatus(page, 'Paused');
    const timer = await hudNumber(page, 'row-timer');
    await page.clock.runFor(5_000);
    expect(await hudNumber(page, 'row-timer')).toBe(timer);
    await setVisibility(page, 'visible');
    await page.clock.runFor(1_000);
    await expectStatus(page, 'Paused');
    expect(await hudNumber(page, 'row-timer')).toBe(timer);
    await press(page, page.getByRole('button', { name: 'Resume' }));
    await expectStatus(page, 'Playing');
    await page.clock.runFor(2_000);
    await expect
      .poll(() => hudNumber(page, 'row-timer'), { timeout: 5_000 })
      .toBeLessThan(timer);
  });
});
