import { defineConfig, devices } from '@playwright/test';

// Takes docs/screenshot.png from the built game (npm run screenshot).
export default defineConfig({
  testDir: 'e2e-screenshot',
  reporter: [['list']],
  timeout: 30_000,
  expect: { timeout: 5_000 },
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
  projects: [{ name: 'phone', use: { ...devices['iPhone 15'] } }],
});
