import { expect, test } from '@playwright/test';

test('screenshot', async ({ page }) => {
  await page.goto('./?seed=1');
  await expect(page.locator('canvas')).toHaveAttribute(
    'aria-label',
    /^Field: \d+ bubbles/,
  );
  await page.screenshot({ path: 'docs/screenshot.png' });
});
