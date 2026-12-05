import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;

const chromium = {
  ...devices['Desktop Chrome'],
  // Software WebGL so Scenes render in headless CI.
  launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
};

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  // A CI runner has only a few CPUs; use them all (Playwright's default is half).
  ...(process.env['CI'] ? { workers: '100%' } : {}),
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  // Two projects so CI can shard each evenly: `courses` (every Course's content, whose Lesson tests run each Terminal
  // Lab to the end, so are the slowest) and `site` (everything else, mostly one quick test per page).
  projects: [
    { name: 'courses', testMatch: 'courses.spec.ts', use: chromium },
    { name: 'site', testIgnore: 'courses.spec.ts', use: chromium },
  ],
  // E2E runs against the production build.
  webServer: {
    command: `pnpm preview --port ${PORT} --ignore-lock`,
    port: PORT,
    reuseExistingServer: !process.env['CI'],
  },
});
