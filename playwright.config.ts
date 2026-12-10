import { defineConfig, devices } from '@playwright/test';

// End-to-end tests run against the built game, served under the same base
// path as in production.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: [['list']],
  timeout: 30_000,
  expect: { timeout: 5_000 },
  globalTimeout: 10 * 60_000,
  use: {
    baseURL: 'http://localhost:4173/cat-a-pult-3/',
    actionTimeout: 5_000,
    navigationTimeout: 10_000,
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173/cat-a-pult-3/',
    reuseExistingServer: false,
    timeout: 60_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'phone-android', use: { ...devices['Pixel 7'] } },
    { name: 'phone-ios', use: { ...devices['iPhone 15'] } },
  ],
});
