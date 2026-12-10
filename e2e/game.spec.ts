import { expect, test } from '@playwright/test';
import { config } from '../src/core/config';
import {
  bubbleCount,
  expectBubbleCount,
  fieldToPage,
  openGame,
} from './helpers';

test.describe('game', () => {
  test.beforeEach(async ({ page }) => {
    await openGame(page, 1);
  });

  test('CTRL_01', async ({ page, isMobile }) => {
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
});
