import { expect, test } from '@playwright/test';

test('the page loads under the base path', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveTitle('Cat-a-pult');
});
