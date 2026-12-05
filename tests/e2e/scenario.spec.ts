import { expect, test } from './fixtures';
import type { Locator, Page } from '@playwright/test';
import {
  builtRoutes,
  expectNoAxeViolations,
  fakeSpeech,
  finishSentence,
  highlighted,
  hydrated,
  speechLog,
} from './helpers';
import { expectVisibleFocus, tabTo } from './keyboard';

/**
 * The Scenario Challenge (#203, ADR 0019), played through Becoming a Manager's first Lesson by keyboard alone:
 * Options are a radio group committed only with Confirm, feedback is announced and focused, and the ending shows
 * the outcome, Star Rating and points.
 */

const LESSON = '/courses/becoming-a-manager/from-doer-to-manager/';
const PRACTISE = `${LESSON}#step-practise`;
const KEY = 'becoming-a-manager/from-doer-to-manager/your-first-week';
const built = () => builtRoutes().includes(LESSON);

async function openScenario(page: Page): Promise<Locator> {
  await page.goto(PRACTISE);
  await hydrated(page, '[data-challenge-type="scenario"]');
  const scenario = page.getByRole('region', { name: 'Your first week' });
  await expect(scenario).toBeVisible();
  return scenario;
}

const live = (scenario: Locator) => scenario.locator('p[aria-live="polite"]');

/** Selects an Option with the arrow keys, starting from the first radio, then confirms with the keyboard. */
async function chooseByKeyboard(page: Page, scenario: Locator, text: string): Promise<void> {
  const radios = scenario.getByRole('radio');
  await tabTo(page, radios.first(), { max: 200 });
  await expectVisibleFocus(page);
  const labels = await scenario.locator('.scenario__option label').allTextContents();
  const index = labels.indexOf(text);
  expect(index, `Option not offered: ${text}`).toBeGreaterThanOrEqual(0);
  // Tab lands on the first radio; arrow keys move round the group, checking as they go, but commit nothing.
  if (index === 0) await page.keyboard.press('Space');
  for (let i = 0; i < index; i++) await page.keyboard.press('ArrowDown');
  await expect(scenario.getByRole('radio', { name: text })).toBeChecked();
  await tabTo(page, scenario.getByRole('button', { name: 'Confirm' }));
  await expectVisibleFocus(page);
  await page.keyboard.press('Enter');
}

async function continueByKeyboard(page: Page, scenario: Locator): Promise<void> {
  await tabTo(page, scenario.getByRole('button', { name: 'Continue' }));
  await page.keyboard.press('Enter');
}

test.describe('Scenario Challenge', () => {
  test.skip(() => !built(), 'Becoming a Manager is not in this build');
  // No smooth scrolling (as in keyboard.spec.ts): on a busy machine it can still be gliding when focus is checked.
  test.use({ reducedMotion: 'reduce' });

  test('is played by keyboard alone to a good ending, with focus and announcements after each choice', async ({
    page,
  }) => {
    const scenario = await openScenario(page);
    await expect(scenario.locator('.scenario__transcript li')).toHaveCount(1);
    await expect(scenario.getByRole('group', { name: 'Kwame (app developer)' })).toContainText('basket total');
    await expect(scenario.getByRole('group', { name: 'What do you say?' })).toBeVisible();

    const path = [
      'Let’s look at it together for twenty minutes now. You drive, and I’ll tell you what I remember about that code.',
      'Great spot. Yes, ping me when the tests pass and we’ll look at it together for five minutes.',
      'I can’t keep doing them and do this job well. I’ll cover this Saturday, and let’s look at the rota together today to find cover from next week.',
    ].map((t) => t.replaceAll('’', "'"));

    for (const [i, text] of path.entries()) {
      await chooseByKeyboard(page, scenario, text);
      const feedback = scenario.locator('.scenario__feedback').last();
      await expect(feedback).toBeFocused();
      await expect(feedback).toContainText('Best choice.');
      await expect(live(scenario)).toContainText('Best choice.');
      await expectVisibleFocus(page);
      await continueByKeyboard(page, scenario);
      if (i < path.length - 1) {
        await expect(scenario.locator('.scenario__said[tabindex="-1"]')).toBeFocused();
        await expect(live(scenario)).toContainText(':');
      }
    }

    const ending = scenario.locator('.scenario__ending');
    await expect(ending.getByRole('heading', { name: 'A good ending' })).toBeFocused();
    await expect(ending).toContainText('3 out of 3 stars');
    await expect(live(scenario)).toContainText('A good ending');
    const points = await page.evaluate(
      () => JSON.parse(localStorage.getItem('learn:progress') ?? '{}').challengePoints ?? {},
    );
    expect(points[KEY]).toBe(40);
    // Transcript: three lines from the team and three choices, plus the ending line, in order.
    await expect(scenario.locator('.scenario__transcript > li')).toHaveCount(7);
    await expectNoAxeViolations(page);

    // Try again restarts at the first line, keeping the best score.
    await tabTo(page, scenario.getByRole('button', { name: 'Try again' }));
    await page.keyboard.press('Enter');
    await expect(scenario.locator('.scenario__transcript > li')).toHaveCount(1);
    await expect(scenario.locator('.scenario__said[tabindex="-1"]')).toBeFocused();
  });

  test('a poor choice leads on to a worse ending, never a dead stop', async ({ page }) => {
    const scenario = await openScenario(page);
    await chooseByKeyboard(page, scenario, "Sure, leave it with me. I'll sort it tonight.");
    await expect(scenario.locator('.scenario__feedback').last()).toContainText('Poor choice.');
    await continueByKeyboard(page, scenario);
    await chooseByKeyboard(page, scenario, 'Sure, add it to my list.');
    await continueByKeyboard(page, scenario);
    await expect(scenario.locator('.scenario__ending')).toContainText('A poor ending');
    await expect(scenario.locator('.scenario__ending')).toContainText('1 out of 3 stars');
    await expect(scenario.getByRole('button', { name: 'Try again' })).toBeVisible();
  });

  test('Confirm with nothing chosen commits nothing and says why', async ({ page }) => {
    const scenario = await openScenario(page);
    await tabTo(page, scenario.getByRole('button', { name: 'Confirm' }), { max: 200 });
    await page.keyboard.press('Enter');
    await expect(scenario.getByRole('alert')).toHaveText('Choose what to say first, then press Confirm.');
    await expect(scenario.locator('.scenario__feedback')).toHaveCount(0);
  });

  test('works at 320 px wide with no sideways scrolling, and passes axe in dark mode', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    const scenario = await openScenario(page);
    await scenario.getByRole('radio').first().check();
    await scenario.getByRole('button', { name: 'Confirm' }).click();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expectNoAxeViolations(page);
  });

  test('Read Aloud reads the conversation and feedback, highlighting each sentence', async ({ page }) => {
    // Sentences end only when the test says so, so the highlight can be seen before the reading moves on.
    await fakeSpeech(page);
    const scenario = await openScenario(page);
    await scenario.getByRole('radio').first().check();
    await scenario.getByRole('button', { name: 'Confirm' }).click();
    await scenario.getByRole('button', { name: /Read aloud: Your first week/ }).click();
    await expect.poll(async () => (await speechLog(page)).spoken.length).toBe(1);
    await expect.poll(() => highlighted(page)).not.toBe('');
    // Each line is read with its speaker, then the Learner's choice and its feedback.
    const choice = /(Best|Okay|Poor) choice\./;
    for (let spoken = 1; spoken <= 40 && !choice.test((await speechLog(page)).spoken.join(' ')); spoken++) {
      await finishSentence(page);
      await expect.poll(async () => (await speechLog(page)).spoken.length).toBe(spoken + 1);
    }
    expect((await speechLog(page)).spoken.join(' ')).toMatch(choice);
    const spoken = (await speechLog(page)).spoken.join(' ');
    expect(spoken).toContain('Kwame (app developer)');
    expect(spoken).toContain('The basket total on the app is wrong again');
  });
});

test.describe('HR Callout', () => {
  const CONFLICT = '/courses/becoming-a-manager/handling-conflict-in-the-team/';
  test.skip(() => !builtRoutes().includes(CONFLICT), 'Becoming a Manager is not in this build');

  test('is a labelled note with fixed wording in the Conflict Lesson, and passes axe', async ({ page }) => {
    await page.goto(CONFLICT);
    const note = page.locator('aside.hr-callout');
    await expect(note).toHaveCount(1);
    await expect(note).toHaveAttribute('aria-labelledby', 'hr-callout-title');
    await expect(note.locator('#hr-callout-title')).toHaveText(/Check with your HR team/);
    expect(await note.textContent()).toContain("depends on your organisation's policies and on local law");
    // It sits inside a Step, at the point the topic arises; show that Step and check it with axe.
    const step = await note.evaluate((el) => el.closest('[data-step]')?.getAttribute('data-step'));
    expect(step).toBeTruthy();
    await page.goto(`${CONFLICT}#step-${step}`);
    await hydrated(page, 'nav[aria-label="Lesson Steps"]');
    await expect(page.getByRole('complementary', { name: 'Check with your HR team' })).toBeVisible();
    await expectNoAxeViolations(page);
  });
});
