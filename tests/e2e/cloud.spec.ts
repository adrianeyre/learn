import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from './fixtures';
import type { Page } from '@playwright/test';
import { LESSON, STEP_NAV, expectNoAxeViolations, hydrated } from './helpers';

// No Cloud Lesson is published yet, so render the real components (kept in sync by
// tests/unit/cloud-components.test.ts) into a Lesson page, with the site's styles.
const fixture = readFileSync(join(process.cwd(), 'tests', 'e2e', 'fixtures', 'cloud-components.html'), 'utf8');

async function showCloudComponents(page: Page) {
  await page.goto(LESSON);
  // Inject only after Step navigation has hydrated, or it would re-hide Steps it doesn't know.
  await hydrated(page, STEP_NAV);
  await page.locator('.lesson__steps').evaluate((el, html) => {
    el.removeAttribute('data-enhanced');
    el.innerHTML = html;
  }, fixture);
}

for (const theme of ['light', 'dark'] as const) {
  test(`Cost Callout and Clean-up Step have no axe violations (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await showCloudComponents(page);
    const callout = page.getByRole('complementary', { name: 'Cost warning: this Lesson uses paid cloud resources' });
    await expect(callout).toBeVisible();
    await expect(page.getByText('Clean-up Step')).toBeVisible();
    await expectNoAxeViolations(page);
  });
}

test('the Cost Callout is distinct without colour: icon, heading text and a dashed border', async ({ page }) => {
  await showCloudComponents(page);
  const callout = page.locator('.cost-callout');
  await expect(callout.locator('.cost-callout__icon')).toHaveText('💷');
  expect(await callout.evaluate((el) => getComputedStyle(el).borderStyle)).toBe('dashed');
});

test('Cloud Lesson components reflow at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await showCloudComponents(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
