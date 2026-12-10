import { expect, type Locator, type Page } from '@playwright/test';
import { config } from '../src/core/config';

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
