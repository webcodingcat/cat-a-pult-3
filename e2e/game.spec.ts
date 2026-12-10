import { expect, type Page, test } from '@playwright/test';
import { config } from '../src/core/config';
import {
  bubbleCount,
  expectBubbleCount,
  fieldToPage,
  findPoppingAim,
  fireAt,
  hudNumber,
  openGame,
  openRound,
  playToGameOver,
  press,
} from './helpers';

const COLOR_NAME = /^(pink|cyan|green|amber|violet)$/;

// Fires the first shot of the round (seed 1) so that it pops a group, and
// waits until the score has risen.
async function popFirstShot(page: Page): Promise<number> {
  const before = await hudNumber(page, 'score');
  await fireAt(page, findPoppingAim(1));
  await page.clock.runFor(3_000);
  await expect
    .poll(() => hudNumber(page, 'score'), { timeout: 5_000 })
    .toBeGreaterThan(before);
  return hudNumber(page, 'score');
}

// A new round runs: status Playing, score 0 and the 50 start bubbles.
async function expectNewRound(page: Page): Promise<void> {
  await page.clock.runFor(100);
  await expect(page.getByTestId('status')).toHaveText('Playing', {
    timeout: 5_000,
  });
  await expect(page.getByTestId('score')).toHaveText('0', { timeout: 5_000 });
  await expectBubbleCount(page, 50);
}

test.describe('game', () => {
  test.beforeEach(async ({ page }) => {
    await openGame(page, 1);
  });

  test('CTRL_01', async ({ page, isMobile }) => {
    await openRound(page, 1);
    test.skip(isMobile, 'mouse control is tested on the desktop projects');
    const before = await bubbleCount(page);
    const target = await fieldToPage(
      page,
      config.CANNON_X,
      config.CANNON_Y - 5,
    );
    await page.mouse.move(target.x, target.y);
    await page.mouse.click(target.x, target.y);
    await page.clock.runFor(3_000);
    await expectBubbleCount(page, before + 1);
  });

  test('DEPLOY_01', async ({ page }) => {
    await openRound(page, 1);
    await expect(page).toHaveTitle('Cat-a-pult');
    expect(new URL(page.url()).pathname).toBe('/cat-a-pult-3/');
    const sources = await page
      .locator('script[src]')
      .evaluateAll((scripts) =>
        scripts.map((s) => new URL((s as HTMLScriptElement).src).pathname),
      );
    expect(sources.length).toBeGreaterThan(0);
    for (const src of sources) expect(src).toMatch(/^\/cat-a-pult-3\/assets\//);
    await expectBubbleCount(page, 50);
  });

  test('UI_01', async ({ page }) => {
    await openRound(page, 1);
    for (const id of ['score', 'best', 'row-timer', 'next']) {
      await expect(page.getByTestId(id)).toBeVisible({ timeout: 5_000 });
    }
    await expect(page.getByTestId('next')).toHaveAttribute(
      'aria-label',
      COLOR_NAME,
      { timeout: 5_000 },
    );
    const timer = await hudNumber(page, 'row-timer');
    await page.clock.runFor(3_000);
    await expect(page.getByTestId('row-timer')).toHaveText(String(timer - 3), {
      timeout: 5_000,
    });
    expect(await hudNumber(page, 'score')).toBe(0);
    await popFirstShot(page);
  });

  test('CTRL_06', async ({ page, isMobile }) => {
    await openRound(page, 1);
    const playAgain = page.getByRole('button', { name: 'Play again' });
    if (isMobile) {
      await test.step('tap on Play again', async () => {
        await playToGameOver(page);
        await playAgain.tap({ timeout: 5_000 });
        await expectNewRound(page);
      });
      return;
    }
    await test.step('click on Play again', async () => {
      await playToGameOver(page);
      await playAgain.click({ timeout: 5_000 });
      await expectNewRound(page);
    });
    await test.step('Enter', async () => {
      await playToGameOver(page);
      await page.keyboard.press('Enter');
      await expectNewRound(page);
    });
  });

  test('SCORE_02', async ({ page }) => {
    await openRound(page, 1);
    await popFirstShot(page);
    await playToGameOver(page);
    const score = await hudNumber(page, 'score');
    expect(score).toBeGreaterThan(0);
    await expect(page.getByTestId('best')).toHaveText(String(score), {
      timeout: 5_000,
    });
    await page.reload();
    await page.clock.runFor(100);
    await expect(page.getByTestId('status')).toHaveText('Ready', {
      timeout: 5_000,
    });
    await expect(page.getByTestId('score')).toHaveText('0', { timeout: 5_000 });
    await expect(page.getByTestId('best')).toHaveText(String(score), {
      timeout: 5_000,
    });
  });

  test('UI_04', async ({ page }) => {
    await expect(page.getByTestId('status')).toHaveText('Ready', {
      timeout: 5_000,
    });
    await press(page, page.getByRole('button', { name: 'Play', exact: true }));
    await page.clock.runFor(100);
    await expect(page.getByTestId('status')).toHaveText('Playing', {
      timeout: 5_000,
    });
    await popFirstShot(page);
    await playToGameOver(page);
    await press(page, page.getByRole('button', { name: 'Play again' }));
    await expectNewRound(page);
  });
});
