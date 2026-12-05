import { expect, test } from './fixtures';
import { builtRoutes, hydrateAll } from './helpers';
import { walkTabOrder } from './keyboard';

/**
 * Keyboard-only harness across every built page (#64, PRD §11.2): Tab from the top of the page to the
 * end and back to the start. Every stop must show a focus indicator, be scrolled into view and not be
 * hidden behind anything (WCAG 2.1.1, 2.1.2, 2.4.7, 2.4.11). Journeys through the Quiz, Challenges,
 * Steps and the welcome screen are in their own specs, using the helpers in `keyboard.ts`.
 *
 * Smooth scrolling is turned off (reduced motion) for the walk: Chromium's smooth scroll can still be
 * animating from one Tab when the next Tab moves focus, which makes the viewport check flaky. Focus
 * scrolling with smooth scroll on is covered by the journeys in the Lesson, Quiz and Challenge specs.
 */
test.use({ reducedMotion: 'reduce' });

for (const path of builtRoutes()) {
  test(`${path}: every Tab stop is visible and focus never gets trapped`, async ({ page }) => {
    test.slow();
    await page.goto(path);
    // Wait for islands to hydrate, so the Tab order is the one Learners get.
    await hydrateAll(page);
    const stops = await walkTabOrder(page);
    // The skip link is always the first stop.
    expect(stops[0]).toMatch(/Skip to (main )?content/i);
  });
}
