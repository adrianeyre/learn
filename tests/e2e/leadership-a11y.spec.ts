import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { expect, test } from './fixtures';
import { builtRoutes, expectNoAxeViolations, hydrated } from './helpers';
import { expectVisibleFocus, tabTo } from './keyboard';

/**
 * Accessibility checks for Leadership & Management Courses 13–20, Making Good Decisions, Planning & Delivering Work, Setting Direction, Money & Metrics for Managers, Leading Leaders and Communicating Clearly (#736, #830, #845, #881, #896, #911, #866, docs/accessibility-checklist.md): the parts
 * of the manual checklist a browser can check for every new page. Screen reader checks still need a person.
 */

const courses = [
  'difficult-conversations',
  'managing-performance',
  'hiring-and-onboarding',
  'running-great-meetings',
  'building-high-performing-teams',
  'leading-through-change',
  'influencing-and-stakeholder-management',
  'wellbeing-and-resilience',
  'communicating-clearly',
  'making-good-decisions',
  'planning-and-delivering-work',
  'setting-direction',
  'money-and-metrics-for-managers',
  'leading-leaders',
];
const routes = builtRoutes();
const lessons = courses.flatMap((course) => {
  const file = parseYaml(readFileSync(join(process.cwd(), 'src', 'content', 'courses', `${course}.yaml`), 'utf8')) as {
    lessons: string[];
    cheatsheets: string[];
  };
  return file.lessons.map((lesson) => ({ course, lesson, path: `/courses/${course}/${lesson}/` }));
});
const cheatsheets = courses.flatMap((course) => {
  const file = parseYaml(readFileSync(join(process.cwd(), 'src', 'content', 'courses', `${course}.yaml`), 'utf8')) as {
    cheatsheets: string[];
  };
  return file.cheatsheets.map((sheet) => `/courses/${course}/cheatsheets/${sheet}/`);
});

// Checklist §1: every Scenario can be played to an ending by keyboard alone, with focus visible at every step.
for (const { path } of lessons) {
  test(`${path}: the Scenario is played to an ending by keyboard alone`, async ({ page }) => {
    test.skip(!routes.includes(path), 'not in this build');
    // No smooth scrolling (as in keyboard.spec.ts): on a busy machine it can still be gliding when focus is checked.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`${path}#step-practise`);
    await hydrated(page, '[data-challenge-type="scenario"]');
    const scenario = page.locator('[data-challenge-type="scenario"]');
    const ending = scenario.locator('.scenario__ending');
    for (let turn = 0; turn < 8 && !(await ending.isVisible()); turn++) {
      // Tab to the first Option, choose it with Space, then Tab to Confirm: nothing needs a pointer.
      await tabTo(page, scenario.getByRole('radio').first(), { max: 250 });
      await expectVisibleFocus(page);
      await page.keyboard.press('Space');
      await tabTo(page, scenario.getByRole('button', { name: 'Confirm' }));
      await page.keyboard.press('Enter');
      await expect(scenario.locator('.scenario__feedback').last()).toBeFocused();
      await tabTo(page, scenario.getByRole('button', { name: 'Continue' }));
      await page.keyboard.press('Enter');
    }
    await expect(ending).toBeVisible();
    await expect(ending.getByRole('heading')).toBeFocused();
    await expect(scenario.getByRole('button', { name: 'Try again' })).toBeVisible();
  });
}

// Checklist §3: with WCAG 1.4.12 text spacing at 320 px, nothing scrolls sideways.
const spacing = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
p { margin-bottom: 2em !important; }`;
for (const path of [...lessons.map((l) => l.path), ...cheatsheets]) {
  test(`${path}: text spacing at 320 px keeps everything in view`, async ({ page }) => {
    test.skip(!routes.includes(path), 'not in this build');
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    await page.addStyleTag({ content: spacing });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

// Checklist §4 and §5: in forced colours with reduced motion, the pages still pass axe, and focus stays visible.
test.describe('forced colours and reduced motion', () => {
  test.use({ forcedColors: 'active', reducedMotion: 'reduce' });
  for (const path of [...lessons.map((l) => l.path), ...cheatsheets]) {
    test(`${path}: passes axe and keeps focus visible`, async ({ page }) => {
      test.skip(!routes.includes(path), 'not in this build');
      await page.goto(path);
      // axe first: once Tab shows the skip link, it sits over the logo, which axe would report as a crowded target.
      await expectNoAxeViolations(page);
      await page.keyboard.press('Tab');
      await expectVisibleFocus(page);
    });
  }
});

// Checklist §6: pointer targets in the Scenario and the other Challenge are at least 24 × 24 px (2.5.8).
for (const { path } of lessons) {
  test(`${path}: Challenge controls are at least 24 × 24 px`, async ({ page }) => {
    test.skip(!routes.includes(path), 'not in this build');
    await page.goto(`${path}#step-practise`);
    await hydrated(page, '[data-challenge-type="scenario"]');
    const small = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          '[data-lesson-challenges] button, [data-lesson-challenges] [role="radio"], [data-lesson-challenges] label',
        ),
      ]
        .map((el) => ({ el, box: el.getBoundingClientRect() }))
        .filter(({ box }) => box.width > 0 && (box.width < 24 || box.height < 24))
        .map(
          ({ el, box }) =>
            `${el.textContent?.trim().slice(0, 40)} (${Math.round(box.width)}×${Math.round(box.height)})`,
        ),
    );
    expect(small).toEqual([]);
  });
}
