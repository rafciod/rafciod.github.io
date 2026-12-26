import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);
const liveUrl = process.env.BASE_URL;
const localUrl = 'http://127.0.0.1:4173';

const functional = { testMatch: ['e2e/**/*.spec.ts', 'accessibility/**/*.spec.ts'] };

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  // One set of baselines, always rendered on Linux (see scripts/visual.sh).
  snapshotPathTemplate: '{testDir}/visual/baselines/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: isCI,
  // A retry exposes flakiness in the report; it must not be used to hide it.
  retries: isCI ? 1 : 0,
  failOnFlakyTests: isCI,
  reporter: isCI ? [['github'], ['list'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: liveUrl ?? localUrl,
    locale: 'pl-PL',
    timezoneId: 'Europe/Warsaw',
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.005 } },
  projects: [
    { name: 'content', testMatch: 'content/**/*.spec.ts' },
    { name: 'chromium', ...functional, use: devices['Desktop Chrome'] },
    { name: 'firefox', ...functional, use: devices['Desktop Firefox'] },
    { name: 'webkit', ...functional, use: devices['Desktop Safari'] },
    { name: 'mobile-chrome', ...functional, use: devices['Pixel 7'] },
    { name: 'mobile-safari', ...functional, use: devices['iPhone 15'] },
    { name: 'visual', testMatch: 'visual/**/*.spec.ts', use: devices['Desktop Chrome'] },
    { name: 'smoke', testMatch: 'smoke/**/*.spec.ts', use: devices['Desktop Chrome'] },
  ],
  webServer: liveUrl ? undefined : { command: 'npm start', url: localUrl, reuseExistingServer: !isCI },
});
