import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000, // naikkan dari 30s ke 60s buat halaman live yang berat
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 2, // batasi jadi 2 worker biar stabil & nggak kena rate limit
  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: 'https://kumparan.com',
    testIdAttribute: 'data-qa-id', // Prioritas utama locator sesuai requirement
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    {
      name: 'desktop',
      testMatch: /ui\/.*\.spec\.ts|agent\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'mobile',
      testMatch: /ui\/.*\.spec\.ts|agent\/.*\.spec\.ts/,
      use: {
        ...devices['Pixel 7'],
      },
    },
    {
      name: 'api',
      testMatch: /api\/.*\.spec\.ts/,
      // API test cuma buat tests/api/graphql.spec.ts!
    },
  ],
});