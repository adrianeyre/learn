import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;
/** pages.spec.ts's axe scan of every built page, in each theme ("light theme /about/ has no axe violations"). */
const AXE_SWEEP = / theme .* has no axe violations$/;

const chromium = {
  ...devices['Desktop Chrome'],
  // Software WebGL so Scenes render in headless CI.
  launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
};

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  // A CI runner is busy (four browsers, Scenes drawn in software), so a test can be slow to see a change or, now and
  // then, time out: allow longer for expectations and two retries.
  retries: process.env['CI'] ? 2 : 0,
  expect: { timeout: process.env['CI'] ? 10_000 : 5_000 },
  // A CI runner has only a few CPUs; use them all (Playwright's default is half).
  ...(process.env['CI'] ? { workers: '100%' } : {}),
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  // CI shards each project on its own (scripts/ci/plan.mjs), and a shard is a run of tests in order, so each project
  // holds tests that take about the same time. The sweeps check every page one way each: `axe` (every page in both
  // themes), `keyboard` and `forced` (a Tab walk of every page), `leadership` (the Leadership Courses' manual
  // checklist) and `courses` (every Course's content, whose Lesson tests run each Terminal Lab to the end). `site` is
  // everything else: the journeys, reflow and the page-by-page checks with their own axe scans. After a merge, `main`
  // runs only `site`, as the pull request ran them all.
  projects: [
    { name: 'courses', testMatch: 'courses.spec.ts', use: chromium },
    { name: 'axe', testMatch: 'pages.spec.ts', grep: AXE_SWEEP, use: chromium },
    { name: 'keyboard', testMatch: 'keyboard.spec.ts', use: chromium },
    { name: 'forced', testMatch: 'forced-colors.spec.ts', use: chromium },
    { name: 'leadership', testMatch: 'leadership-a11y.spec.ts', use: chromium },
    {
      name: 'site',
      testIgnore: ['courses.spec.ts', 'keyboard.spec.ts', 'forced-colors.spec.ts', 'leadership-a11y.spec.ts'],
      grepInvert: AXE_SWEEP,
      use: chromium,
    },
  ],
  // E2E runs against the production build.
  webServer: {
    command: `pnpm preview --port ${PORT} --ignore-lock`,
    port: PORT,
    reuseExistingServer: !process.env['CI'],
  },
});
