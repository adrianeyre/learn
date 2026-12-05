import { expect, test } from './fixtures';
import type { Page } from '@playwright/test';
import { LESSON_PRACTISE, builtRoutes, chooseChallenge, hydrateAll, hydrated } from './helpers';
import { walkTabOrder } from './keyboard';

/**
 * Windows high contrast (forced colours) audit (#67, PRD §11.1). In forced colours the browser replaces
 * every colour with a few system colours and drops backgrounds and box-shadows, so anything drawn only
 * with a background or shadow disappears. Every control must keep a visible edge, focus must stay
 * visible, and states must not rely on colour.
 *
 * Chromium's emulation turns on `@media (forced-colors: active)` but doesn't repaint with system colours,
 * so these tests check what survives real forced colours (borders, outlines, text and icons) rather than
 * screenshots. The manual checklist (docs/accessibility-checklist.md §4) covers the real thing on Windows.
 */
// Reduced motion turns off smooth scrolling, so the Tab walk checks settled positions (see keyboard.spec.ts).
test.use({ forcedColors: 'active', reducedMotion: 'reduce' });

/** Visible controls with no border, outline or text of their own: invisible in forced colours. */
async function controlsWithoutEdges(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const controls = document.querySelectorAll<HTMLElement>(
      'button, [role="button"], select, textarea, input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), a.button, summary',
    );
    const problems: string[] = [];
    for (const el of controls) {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (el.closest('[hidden], [aria-hidden="true"], .visually-hidden, .skip-link')) continue;
      const style = getComputedStyle(el);
      if (style.visibility === 'hidden' || style.opacity === '0') continue;
      const sides = ['Top', 'Right', 'Bottom', 'Left'] as const;
      const border = sides.some(
        (side) =>
          style.getPropertyValue(`border-${side.toLowerCase()}-style`) !== 'none' &&
          parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0,
      );
      const outline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0;
      // A text-only control (e.g. a link-styled button or a <summary>) is visible as text in forced colours.
      const textOnly = el.tagName === 'SUMMARY' || el.classList.contains('link-button');
      if (!border && !outline && !textOnly) {
        problems.push(
          `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)}"`,
        );
      }
    }
    return problems;
  });
}

for (const path of builtRoutes()) {
  test(`${path}: every control keeps a visible edge and focus stays visible in forced colours`, async ({ page }) => {
    test.slow();
    await page.goto(path);
    expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);
    await hydrateAll(page);
    expect(await controlsWithoutEdges(page)).toEqual([]);
    await walkTabOrder(page);
  });
}

test('Quiz feedback and Challenge results use icons and text, not colour, in forced colours', async ({ page }) => {
  await page.goto(LESSON_PRACTISE);
  await hydrated(page, '.quiz');
  const quiz = page.getByRole('region', { name: 'Lesson Quiz' });
  await quiz.getByRole('button', { name: 'Start the Lesson Quiz' }).click();
  await quiz.getByRole('radio').first().check();
  await quiz.getByRole('button', { name: 'Check answer' }).click();
  await expect(quiz.locator('.quiz-feedback')).toContainText(/✓ Correct|✗ Incorrect/);
  // The chosen and the correct Option are marked with a visible border, not just a background.
  const marked = quiz.locator('.option[data-state]');
  await expect(marked.first()).toBeVisible();
  const border = await marked.first().evaluate((el) => getComputedStyle(el).borderTopStyle);
  expect(border).not.toBe('none');

  await hydrated(page, '.challenge');
  const order = page.getByRole('region', { name: 'Ship the app' });
  await order.getByRole('button', { name: 'Check' }).click();
  await expect(order.getByRole('status')).toContainText(/✓ Solved!|✗ Not quite\./);
  await expect(order.locator('.order-item__mark').first()).toContainText(/Right place|Wrong place/);
});

test('a picked-up Challenge item is marked by an outline, not colour alone', async ({ page }) => {
  await page.goto(LESSON_PRACTISE);
  await hydrated(page, '.challenge');
  const place = await chooseChallenge(page, 'What goes in the container?');
  const item = place.getByRole('button', { name: 'CPU and memory', exact: true });
  await item.click();
  await expect(item).toHaveAttribute('aria-pressed', 'true');
  const outline = await item.evaluate((el) => {
    const s = getComputedStyle(el);
    return `${s.outlineStyle} ${s.outlineWidth}`;
  });
  expect(outline).toMatch(/^solid [3-9]/);
});
