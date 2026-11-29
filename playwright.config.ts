import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'on-first-retry' },
  // Plain static files from the export, with directory indexes and no
  // single-page-app fallback. Run `pnpm build` first.
  webServer: {
    command: 'pnpm exec serve out --listen 4173 --no-clipboard',
    url: 'http://localhost:4173',
    reuseExistingServer: !isCI,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // PW_CHANNEL selects an installed browser instead of the bundled one
        // (see test:e2e:chrome).
        channel: process.env.PW_CHANNEL || undefined,
      },
    },
    ...(isCI
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', use: { ...devices['Desktop Safari'] } },
        ]
      : []),
  ],
});
