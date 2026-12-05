import { test as base, expect } from '@playwright/test';

/**
 * The project's `test`: like Playwright's, but the first-visit welcome screen
 * (PRD §8.2) is marked as seen, so it doesn't cover pages under test. Tests of
 * the welcome screen itself use `test.use({ welcome: true })`. Read Aloud's voices are never downloaded.
 */
export const test = base.extend<{ welcome: boolean }>({
  welcome: [false, { option: true }],
  page: async ({ page, welcome }, provide) => {
    // Never download a Read Aloud voice (60–77 MB each, ADR 0016) from Hugging Face in a test.
    await page.route('https://huggingface.co/**', (route) => route.abort());
    if (!welcome) {
      await page.addInitScript(() => {
        try {
          const key = 'learn:progress';
          type Stored = { version?: number; preferences?: { welcomeSeen?: boolean } };
          const stored = JSON.parse(localStorage.getItem(key) ?? 'null') as Stored | null;
          if (stored?.preferences?.welcomeSeen) return;
          const next: Stored = stored ?? { version: 2 };
          next.preferences = { ...next.preferences, welcomeSeen: true };
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // storage unavailable: the welcome screen isn't shown then either
        }
      });
    }
    await provide(page);
  },
});

export { expect };
