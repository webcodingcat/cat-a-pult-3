import { expect, type Locator, type Page, test } from '@playwright/test';
import { config } from '../src/core/config';
import { canvas, openGame, openRound, press } from './helpers';

type Box = { x: number; y: number; width: number; height: number };

// The game column: the innermost element holding both the HUD and the
// canvas.
async function columnBox(page: Page): Promise<Box> {
  return page.evaluate(() => {
    const field = document.querySelector('canvas');
    const score = document.querySelector('[data-testid="score"]');
    let node = field?.parentElement ?? null;
    while (node && score && !node.contains(score)) node = node.parentElement;
    if (!node) throw new Error('no element holds both HUD and canvas');
    const r = node.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
}

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox({ timeout: 5_000 });
  if (!box) throw new Error('element is not visible');
  return box;
}

// The innermost visible element holding the button and a Help button: the
// content of the overlay the button belongs to.
function overlayOf(page: Page, button: Locator): Locator {
  return page
    .locator('*')
    .filter({ visible: true })
    .filter({ has: button })
    .filter({ has: page.getByRole('button', { name: 'Help', exact: true }) })
    .last();
}

async function expectStatus(page: Page, status: string): Promise<void> {
  await expect(page.getByTestId('status')).toHaveText(status, {
    timeout: 5_000,
  });
}

test.describe('screen', () => {
  test('UI_03', async ({ page, isMobile }) => {
    await openRound(page, 1);
    const viewport = page.viewportSize();
    if (!viewport) throw new Error('no viewport size');
    const column = await columnBox(page);
    const field = await boxOf(canvas(page));
    expect(Math.abs(column.height - (column.width * 16) / 9)).toBeLessThan(2);
    expect(
      Math.abs(
        field.height - (field.width * config.FIELD_HEIGHT) / config.FIELD_WIDTH,
      ),
    ).toBeLessThan(2);
    if (isMobile) {
      const hud = [
        page.getByTestId('score'),
        page.getByTestId('best'),
        page.getByTestId('row-timer'),
        page.getByRole('button', { name: 'Pause', exact: true }),
        page.getByRole('button', { name: 'Help', exact: true }),
        canvas(page),
      ];
      for (const item of hud) {
        const box = await boxOf(item);
        expect(box.x).toBeGreaterThanOrEqual(-1);
        expect(box.y).toBeGreaterThanOrEqual(-1);
        expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 1);
        expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 1);
      }
      const fullWidth = Math.abs(column.width - viewport.width) <= 1;
      const fullHeight = Math.abs(column.height - viewport.height) <= 1;
      expect(fullWidth || fullHeight).toBe(true);
    } else {
      const left = column.x;
      const right = viewport.width - (column.x + column.width);
      expect(Math.abs(left - right)).toBeLessThanOrEqual(1);
      expect(column.width).toBeLessThanOrEqual(480.5);
    }
  });

  test('UI_02', async ({ page }) => {
    await openGame(page, 1);
    const play = page.getByRole('button', { name: 'Play', exact: true });
    const resume = page.getByRole('button', { name: 'Resume', exact: true });
    const close = page.getByRole('button', { name: 'Close', exact: true });

    await test.step('Help on the start view', async () => {
      const start = overlayOf(page, play);
      await press(
        page,
        start.getByRole('button', { name: 'Help', exact: true }),
      );
      await expect(close).toBeVisible({ timeout: 5_000 });
      const help = page
        .locator('*')
        .filter({ visible: true })
        .filter({ has: close })
        .last();
      for (const topic of [
        /mouse|click/i,
        /arrow/i,
        /space/i,
        /touch|finger|drag/i,
        /pop/i,
      ]) {
        await expect(help).toContainText(topic, { timeout: 5_000 });
      }
      await press(page, close);
      await expect(play).toBeVisible({ timeout: 5_000 });
      await expectStatus(page, 'Ready');
    });

    await test.step('Help on the pause view', async () => {
      await press(page, play);
      await page.clock.runFor(100);
      await press(
        page,
        page.getByRole('button', { name: 'Pause', exact: true }),
      );
      await expect(resume).toBeVisible({ timeout: 5_000 });
      const paused = overlayOf(page, resume);
      await press(
        page,
        paused.getByRole('button', { name: 'Help', exact: true }),
      );
      await expect(close).toBeVisible({ timeout: 5_000 });
      await press(page, close);
      await expect(resume).toBeVisible({ timeout: 5_000 });
      await expectStatus(page, 'Paused');
    });
  });
});
