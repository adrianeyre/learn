import { expect, test } from './fixtures';
import type { Page } from '@playwright/test';
import {
  COURSE,
  LESSON,
  LESSON_PRACTISE,
  LESSON_STEP_1,
  STEP_NAV,
  expectNoAxeViolations,
  fakeSpeech,
  hydrated,
  seedPreferences,
  speechLog,
} from './helpers';
import { expectVisibleFocus, tabTo } from './keyboard';

const stored = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('learn:progress') ?? 'null')?.preferences);

test.describe('Welcome screen (#54)', () => {
  test.use({ welcome: true });

  test('is shown on the first visit only, as a checkbox group, and saves several choices', async ({ page }) => {
    // Two page loads, an axe scan and a keyboard walk: give it room on a busy machine.
    test.slow();
    await page.goto('/');
    const dialog = page.getByRole('dialog', { name: 'How do you like to learn?' });
    await expect(dialog).toBeVisible();
    const group = dialog.getByRole('group', { name: 'Choose any number' });
    await expect(group.getByRole('checkbox')).toHaveCount(4);
    // Read Aloud is only in Lessons (ADR 0018).
    await expect(dialog.getByRole('button', { name: /^Read aloud/ })).toHaveCount(0);
    await expectNoAxeViolations(page);

    // Keyboard only (#64): Tab between the cards, Space to tick, Enter to save.
    await tabTo(page, dialog.getByRole('checkbox', { name: 'Hands-on' }));
    await expectVisibleFocus(page);
    await page.keyboard.press('Space');
    await tabTo(page, dialog.getByRole('checkbox', { name: 'Visual' }), { reverse: true });
    await page.keyboard.press('Space');
    await tabTo(page, dialog.getByRole('button', { name: 'Save my choice' }));
    await expectVisibleFocus(page);
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    await expect.poll(() => stored(page)).toMatchObject({ learning: ['hands-on', 'visual'], welcomeSeen: true });
    await expect(page.locator('html')).toHaveAttribute('data-learning', 'hands-on visual');

    await page.goto(COURSE);
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('Escape skips to Balanced and never hides content', async ({ page }) => {
    await page.goto(LESSON);
    const dialog = page.getByRole('dialog', { name: 'How do you like to learn?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('checkbox', { name: 'Visual' }).check();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    // The dialog's close event (which saves) is dispatched just after it hides.
    await expect.poll(() => stored(page)).toMatchObject({ learning: [], welcomeSeen: true });
    await expect(page.locator('html')).toHaveAttribute('data-learning', 'balanced');
    await expect(page.getByRole('region', { name: 'About this Lesson' })).toBeVisible();
  });

  test('"What\'s this?" is a disclosure with the explanation and a preview', async ({ page }) => {
    await page.goto('/');
    const dialog = page.getByRole('dialog');
    const toggle = dialog.getByRole('button', { name: 'What’s this? Listening' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const panel = dialog.locator(`#${await toggle.getAttribute('aria-controls')}`);
    await expect(panel.getByRole('heading', { name: 'This might be you if…' })).toBeVisible();
    await expect(panel.getByRole('heading', { name: 'What changes on this site' })).toBeVisible();
    await expect(panel.getByRole('img', { name: /^Preview: / })).toBeVisible();
    await expect(dialog.getByRole('link', { name: 'More about Learning Preferences' })).toHaveAttribute(
      'href',
      '/learning-preferences/',
    );
    await expectNoAxeViolations(page);
  });

  test('works at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await expect(page.getByRole('dialog')).toBeVisible();
    const overflow = await page
      .getByRole('dialog')
      .evaluate((el) => el.scrollWidth > el.clientWidth || el.getBoundingClientRect().right > window.innerWidth);
    expect(overflow).toBe(false);
  });
});

test.describe('Learning Preferences page and Settings (#55, #54)', () => {
  test('every preference has its four parts, plus the evidence note', async ({ page }) => {
    await page.goto('/learning-preferences/');
    await expect(page.getByRole('heading', { name: 'Why every Lesson has everything' })).toBeVisible();
    for (const name of ['Visual', 'Listening', 'Reading & Writing', 'Hands-on']) {
      const section = page.getByRole('region', { name });
      await expect(section.getByText('What it means:')).toBeVisible();
      await expect(section.getByRole('heading', { name: 'This might be you if…' })).toBeVisible();
      await expect(section.getByRole('heading', { name: 'This might be you if…' }).locator('+ ul > li')).toHaveCount(3);
      await expect(section.getByRole('heading', { name: 'What changes on this site' })).toBeVisible();
      await expect(section.getByRole('img', { name: /^Preview: / })).toBeVisible();
    }
    // Read Aloud is only in Lessons (ADR 0018).
    await expect(page.getByRole('button', { name: /^Read aloud/ })).toHaveCount(0);
    // Linked from the header and the footer.
    await expect(
      page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Learning Preferences' }),
    ).toBeVisible();
    await expect(
      page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Learning Preferences' }),
    ).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('preferences can be changed any time from Settings, by keyboard', async ({ page }) => {
    await page.goto(COURSE);
    await hydrated(page, '.site-settings');
    const button = page.getByRole('button', { name: 'Settings' });
    await button.focus();
    await page.keyboard.press('Enter');
    const panel = page.getByRole('region', { name: 'Settings' });
    await expect(panel).toBeVisible();
    await panel.getByRole('checkbox', { name: 'Reading & Writing' }).check();
    await expect(panel.getByRole('group', { name: 'Learning Preference: Reading & Writing' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-learning', 'reading-writing');
    await expect(panel.getByRole('link', { name: 'What do these mean?' })).toHaveAttribute(
      'href',
      '/learning-preferences/',
    );
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(button).toBeFocused();
  });

  test('Settings is wide, and every Learning Preference card is the same size', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(COURSE);
    await hydrated(page, '.site-settings');
    await page.getByRole('button', { name: 'Settings' }).click();
    const panel = page.getByRole('region', { name: 'Settings' });
    await expect(panel).toBeVisible();
    expect((await panel.boundingBox())!.width).toBeGreaterThan(700);
    const boxes = await Promise.all((await panel.locator('.preference-card').all()).map((c) => c.boundingBox()));
    expect(boxes).toHaveLength(4);
    for (const box of boxes) {
      expect(Math.abs(box!.width - boxes[0]!.width)).toBeLessThan(1);
      expect(Math.abs(box!.height - boxes[0]!.height)).toBeLessThan(1);
    }
  });

  test('the Learning Preferences page shows its four cards the same size, in one row', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/learning-preferences/');
    const cards = page.getByRole('group', { name: /Choose any number/ }).locator('.preference-card');
    const boxes = await Promise.all((await cards.all()).map((c) => c.boundingBox()));
    expect(boxes).toHaveLength(4);
    for (const box of boxes) {
      expect(Math.abs(box!.width - boxes[0]!.width)).toBeLessThan(1);
      expect(Math.abs(box!.height - boxes[0]!.height)).toBeLessThan(1);
      expect(Math.abs(box!.y - boxes[0]!.y)).toBeLessThan(1);
    }
  });
});

/** A Lesson with a TryIt, a Reading & Writing block and a hands-on block. */
const COMPOSE = '/courses/docker/docker-compose/';

/** True when the Lesson's Challenges come after its Steps in the DOM (reading and focus order). */
const challengesAfterSteps = (page: Page) =>
  page.evaluate(() => {
    const challenge = document.querySelector('[data-lesson-challenges]')!;
    const steps = document.querySelector('.lesson__steps')!;
    return Boolean(steps.compareDocumentPosition(challenge) & Node.DOCUMENT_POSITION_FOLLOWING);
  });

test.describe('Learning Preference effects (#56–#61)', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('Balanced: the Overview first, Steps after it, and nothing emphasised', async ({ page }) => {
    await page.goto(LESSON);
    await hydrated(page, STEP_NAV);
    const top = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => el.getBoundingClientRect().top);
    expect(await top('.overview')).toBeLessThan(await top('.step-nav'));
    await expect(page.locator('.scene-clip__key-term')).toBeHidden();
    // Read aloud in the Back/Next bar is the quiet, outlined kind.
    await expect(page.getByRole('button', { name: 'Read aloud', exact: true })).toHaveClass(/button--secondary/);
    // Collapsed, never hidden: Preference Blocks are still there with their summary.
    await page.goto(`${COMPOSE}#step-shared-network`);
    await expect(page.getByText('More for hands-on learners: Talk to the database')).toBeVisible();
    await expect(page.locator('details[data-preference="hands-on"]')).not.toHaveAttribute('open');
    await page.goto(`${COMPOSE}#step-why-compose`);
    await expect(page.locator('details[data-try-it]').first()).not.toHaveAttribute('open');
  });

  test.describe('Visual', () => {
    test.use({ reducedMotion: 'reduce' });
    test('the clip labels its key term (#56)', async ({ page }) => {
      await seedPreferences(page, { learning: ['visual'] });
      await page.goto(LESSON);
      const clip = page.locator('.overview [data-scene]');
      await clip.scrollIntoViewIfNeeded();
      await expect(clip).toHaveAttribute('data-status', 'ready');
      // The opening shot sets the scene; the next one names its key term.
      await clip.getByRole('button', { name: 'Next shot' }).click();
      await expect(clip.locator('.scene-clip__key-term')).toHaveText('Key term: Dependencies');
      await expectNoAxeViolations(page);
    });
  });

  test('Listening: prominent Read aloud, and auto-read only after an interaction (#57)', async ({ page }) => {
    await fakeSpeech(page);
    await seedPreferences(page, { learning: ['listening'] });
    await page.goto(LESSON_STEP_1);
    await hydrated(page, STEP_NAV);
    // Filled, not outlined, at the far right of the Back/Next bar.
    const read = page.locator('.lesson-controls').getByRole('button', { name: 'Read aloud', exact: true });
    await expect(read).not.toHaveClass(/button--secondary/);
    await page.waitForTimeout(300);
    expect((await speechLog(page)).spoken).toEqual([]);

    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect.poll(async () => (await speechLog(page)).spoken[0]).toBe('Pack the app with what it needs.');
    // Always stoppable (1.4.2), from the Step or from the bar.
    const step = page.locator('#step-pack-it');
    await step.getByRole('button', { name: 'Stop' }).click();
    await expect(step.getByRole('button', { name: /^Read aloud/ })).toBeVisible();

    // Auto-read is a Read Aloud setting (in Settings), on by default for Listening; switched off, it stays off.
    await page.getByRole('button', { name: 'Settings' }).click();
    const autoRead = page.getByRole('checkbox', { name: 'Auto-read each Step and Quiz Question' });
    await expect(autoRead).toBeChecked();
    await autoRead.uncheck();
    await expect.poll(async () => (await stored(page))?.readAloud.autoRead).toBe(false);
    await expect(page.getByRole('checkbox', { name: /Auto-read/ })).toHaveCount(1);
  });

  test('Listening: Quiz Questions with Options, then Explanations, are read aloud', async ({ page }) => {
    await fakeSpeech(page, true);
    await seedPreferences(page, { learning: ['listening'] });
    await page.goto(LESSON_PRACTISE);
    const quiz = page.locator('.lesson-section', { has: page.getByRole('heading', { name: 'Lesson Quiz' }) });
    await hydrated(page, '.quiz');
    await quiz.getByRole('button', { name: 'Start the Lesson Quiz' }).click();
    await expect.poll(async () => (await speechLog(page)).spoken.join(' ')).toContain('Option C:');
    const spoken = (await speechLog(page)).spoken.join(' ');
    expect(spoken).toMatch(/Option A: .*Option B: .*Option C: /);
    await quiz.locator('.quiz-option').first().click();
    await quiz.getByRole('button', { name: 'Check answer' }).click();
    await expect.poll(async () => (await speechLog(page)).spoken.join(' ')).toMatch(/(Correct|Incorrect)\./);
  });

  test('Reading & Writing: emphasis, prominent Notes and Reading & Writing blocks open (#59)', async ({ page }) => {
    await seedPreferences(page, { learning: ['reading-writing'] });
    await page.goto(`${LESSON}#step-share-the-computer`);
    await hydrated(page, STEP_NAV);
    // Cheatsheets are always in the Lesson menu, beside the Lesson.
    const menu = page.getByRole('complementary', { name: 'Lesson menu' });
    await expect(menu.getByRole('link', { name: 'Docker CLI Essentials', exact: true })).toBeVisible();
    // "Take notes" is the filled, prominent kind, and the Notes box is emphasised.
    const notes = page.getByRole('button', { name: 'Take notes' });
    await expect(notes).not.toHaveClass(/button--secondary/);
    await notes.click();
    expect(await page.locator('.notes').evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe('3px');
    expect(await page.locator('.key-points').evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe('4px');
    await page.goto(`${COMPOSE}#step-write-compose-file`);
    await expect(page.locator('details[data-preference="reading-writing"]')).toHaveAttribute('open', '');
    await expectNoAxeViolations(page);
  });

  test('Hands-on: Challenges still come after the Steps, "Try it yourself" and hands-on blocks open (#60)', async ({
    page,
  }) => {
    await seedPreferences(page, { learning: ['hands-on'] });
    await page.goto(`${COMPOSE}#step-shared-network`);
    await hydrated(page, STEP_NAV);
    // Teach first: even hands-on Learners learn the Steps before being tested.
    expect(await challengesAfterSteps(page)).toBe(true);
    await expect(page.locator('details[data-preference="hands-on"]')).toHaveAttribute('open', '');
    await expect(page.getByText('The postgres image comes with psql')).toBeVisible();
    await page.goto(`${COMPOSE}#step-why-compose`);
    await expect(page.locator('details[data-try-it]').first()).toHaveAttribute('open', '');
  });

  test('combining: every effect applies (#61)', async ({ page }) => {
    await seedPreferences(page, { learning: ['reading-writing', 'visual', 'hands-on'] });
    await page.goto(COMPOSE);
    await hydrated(page, STEP_NAV);
    await expect(page.getByRole('button', { name: 'Take notes' })).not.toHaveClass(/button--secondary/); // Reading & Writing
    await expect(page.locator('details[data-try-it]').first()).toHaveAttribute('open', ''); // Hands-on
    await expect(page.locator('details[data-preference="reading-writing"]')).toHaveAttribute('open', '');
    await expect(page.locator('details[data-preference="hands-on"]')).toHaveAttribute('open', '');
    expect(await challengesAfterSteps(page)).toBe(true);
  });

  test('changing preference re-arranges the open Lesson straight away', async ({ page }) => {
    await page.goto(COMPOSE);
    await hydrated(page, '.site-settings');
    await expect(page.locator('details[data-try-it]').first()).not.toHaveAttribute('open');
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('region', { name: 'Settings' }).getByRole('checkbox', { name: 'Hands-on' }).check();
    await expect(page.locator('details[data-try-it]').first()).toHaveAttribute('open', '');
    expect(await challengesAfterSteps(page)).toBe(true);
  });
});
