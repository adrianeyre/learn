import { expect, test } from './fixtures';
import type { Page } from '@playwright/test';
import {
  COURSE,
  COURSE_QUIZ,
  LESSON_PRACTISE,
  answerByKeyboard,
  correctAnswers,
  expectNoAxeViolations,
  hydrated,
  poolIds,
  shownPromptKey,
} from './helpers';
import { expectVisibleFocus, tabTo } from './keyboard';

async function startLessonQuiz(page: Page, { byKeyboard = true } = {}) {
  await page.goto(LESSON_PRACTISE);
  const quiz = page.getByRole('region', { name: 'Lesson Quiz' });
  await hydrated(page, '.quiz');
  const start = quiz.getByRole('button', { name: 'Start the Lesson Quiz' });
  if (byKeyboard) {
    // Keyboard only (#64): Tab to the Start button rather than focusing it from code. The Quiz is near the
    // end of the Lesson, so Shift+Tab from the top of the page (which wraps to the end) gets there soonest.
    await tabTo(page, start, { max: 200, reverse: true });
    await expectVisibleFocus(page);
    await page.keyboard.press('Enter');
  } else {
    await start.click();
  }
  await expect(quiz.getByRole('heading', { name: 'Question 1 of 5' })).toBeFocused();
  return quiz;
}

/** Answers every Question by keyboard; `pattern[i]` says whether to answer Question i correctly. */
async function completeQuiz(page: Page, quiz: ReturnType<Page['getByRole']>, pattern: boolean[], alreadyAnswered = 0) {
  const total = pattern.length + alreadyAnswered;
  for (let i = 0; i < pattern.length; i++) {
    const n = i + alreadyAnswered + 1;
    await expect(quiz.getByRole('heading', { name: `Question ${n} of ${total}` })).toBeFocused();
    await answerByKeyboard(page, quiz, pattern[i]!);
    const next = quiz.getByRole('button', { name: n === total ? 'See your results' : 'Next Question' });
    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');
  }
}

test.describe('Lesson Quiz', () => {
  test('can be completed by keyboard only, with immediate feedback, and a pass completes the Lesson', async ({
    page,
  }) => {
    // Answers every Question by keyboard, then checks the Lesson page and axe: give it room on a busy machine.
    test.slow();
    const quiz = await startLessonQuiz(page);

    // First answer wrong: ✗ and "Incorrect" in text, the Explanation, and the right answer marked.
    await answerByKeyboard(page, quiz, false);
    const feedback = quiz.locator('.quiz-feedback');
    await expect(feedback).toHaveAttribute('aria-live', 'polite');
    await expect(feedback).toContainText('✗ Incorrect');
    await expect(quiz.locator('.quiz-feedback__explanation')).not.toBeEmpty();
    await expect(quiz.locator('.option__mark').filter({ hasText: '✓ Correct answer' })).toBeVisible();
    await expect(quiz.locator('.option__mark').filter({ hasText: '✗ Your answer' })).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press('Enter');

    await completeQuiz(page, quiz, [true, true, true, true], 1);
    // 4 of 5 = 80%: passed.
    const results = quiz.getByRole('heading', { name: /Passed!/ });
    await expect(results).toBeFocused();
    await expect(quiz).toContainText('4 / 5');
    await expect(quiz).toContainText('2 out of 3 stars');
    await expect(quiz).toContainText('4 in a row');
    await expect(quiz).toContainText('40');
    await expect(quiz.getByRole('status').filter({ hasText: 'You scored 4 out of 5, 80%. You passed.' })).toHaveCount(
      1,
    );
    await expect(quiz.getByRole('region', { name: 'Badges earned' })).toContainText('First Lesson');
    await expectNoAxeViolations(page);

    // Review shows every Question with its Explanation.
    await quiz.getByRole('button', { name: 'Review answers' }).click();
    await expect(quiz.locator('.quiz-review__item')).toHaveCount(5);
    await expect(quiz.locator('.quiz-review__explanation')).toHaveCount(5);
    await expect(quiz.locator('.quiz-review__item').first()).toContainText('✗ Incorrect');

    // Completion and best score persist across reloads.
    await page.goto(COURSE);
    const card = page.getByRole('listitem').filter({ has: page.getByRole('link', { name: 'Why Containers?' }) });
    await expect(card).toContainText('✓ Completed');
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('learn:progress') ?? '{}'));
    expect(stored.bestScores['docker/why-containers']).toBe(80);
    expect(stored.completedLessons).toEqual(['docker/why-containers']);
  });

  test('a fail does not complete the Lesson, and retries are unlimited with the best score kept', async ({ page }) => {
    // Three whole Quizzes, answered by keyboard: give it room on a busy machine.
    test.slow();
    const quiz = await startLessonQuiz(page);
    await completeQuiz(page, quiz, [true, true, true, false, false]);
    await expect(quiz.getByRole('heading', { name: 'Not passed yet' })).toBeFocused();
    await expect(quiz).toContainText('60%');
    await expect(quiz).toContainText('1 out of 3 stars');

    await quiz.getByRole('button', { name: 'Try again' }).click();
    await expect(quiz.getByRole('heading', { name: 'Question 1 of 5' })).toBeFocused();
    await completeQuiz(page, quiz, [true, true, true, true, true]);
    await expect(quiz).toContainText('3 out of 3 stars');
    await expect(quiz).toContainText('That’s your best score so far.');

    await quiz.getByRole('button', { name: 'Try again' }).click();
    await completeQuiz(page, quiz, [false, false, false, false, false]);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('learn:progress') ?? '{}'));
    expect(stored.bestScores['docker/why-containers']).toBe(100);
    expect(stored.completedLessons).toEqual(['docker/why-containers']);
  });

  test('every Attempt reshuffles the Questions and the Options', async ({ page }) => {
    // Six page loads: give it room on a busy machine. Reaching Start by keyboard is checked by the other tests.
    test.slow();
    const seen = new Set<string>();
    const optionOrders = new Set<string>();
    for (let attempt = 0; attempt < 6; attempt++) {
      // Going to the same address with the same #step is a same-page navigation, so leave the page to load it afresh.
      if (attempt > 0) await page.goto('about:blank');
      const quiz = await startLessonQuiz(page, { byKeyboard: false });
      const prompt = await quiz.locator('.quiz-question__prompt').textContent();
      const options = await quiz.locator('.quiz-option__text').allTextContents();
      seen.add(prompt ?? '');
      optionOrders.add(options.join('|'));
    }
    expect(seen.size).toBeGreaterThan(1);
    expect(optionOrders.size).toBeGreaterThan(1);
  });

  test('has no timer', async ({ page }) => {
    const quiz = await startLessonQuiz(page);
    await expect(quiz).not.toContainText(/timer|seconds|time left/i);
    await expect(page.locator('[role="timer"], progress, meter')).toHaveCount(0);
  });
});

test.describe('Course Quiz', () => {
  test('draws 15 Questions from every Lesson, is available at any time, and completes the Course', async ({ page }) => {
    // Several page loads, two of them with axe checks: give it room on a busy machine.
    test.slow();
    const lessons = poolIds();
    expect(lessons.length).toBe(10);
    // Every Lesson except Why Containers? is already completed.
    await page.addInitScript(
      (done) => {
        if (sessionStorage.getItem('seeded')) return;
        sessionStorage.setItem('seeded', '1');
        localStorage.setItem(
          'learn:progress',
          JSON.stringify({ version: 2, completedLessons: done, preferences: { welcomeSeen: true } }),
        );
      },
      lessons.filter((l) => l !== 'docker/why-containers'),
    );

    await page.goto(COURSE_QUIZ);
    // Available without completing everything; incomplete Lessons are listed.
    await expect(page.getByText('These Lessons aren’t completed yet')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Why Containers?' })).toBeVisible();
    const quiz = page.locator('.quiz');
    await hydrated(page, '.quiz');
    await tabTo(page, quiz.getByRole('button', { name: 'Start the Docker Course Quiz' }));
    await page.keyboard.press('Enter');

    // 15 Questions, spread across every Lesson's pool (ADR 0007): with 10 Lessons, at least 1 from each.
    const answers = correctAnswers();
    const drawnFrom = new Map<string, number>();
    for (let n = 1; n <= 15; n++) {
      await expect(quiz.getByRole('heading', { name: `Question ${n} of 15` })).toBeFocused();
      const prompt = await shownPromptKey(quiz);
      const lesson = answers.get(prompt)?.lesson;
      expect(lesson, `prompt not in any pool: ${prompt}`).toBeDefined();
      drawnFrom.set(lesson!, (drawnFrom.get(lesson!) ?? 0) + 1);
      await answerByKeyboard(page, quiz, true);
      await page.keyboard.press('Enter');
    }
    expect([...drawnFrom.keys()].sort()).toEqual(lessons);
    expect(Math.min(...drawnFrom.values())).toBeGreaterThanOrEqual(Math.floor(15 / lessons.length));
    await expect(quiz.getByRole('heading', { name: /Passed!/ })).toBeFocused();
    await expect(quiz).toContainText('Perfect score');

    // Course Quiz passed but one Lesson isn't completed: not a Completed Course yet.
    await page.goto(COURSE);
    await expect(page.getByText('Not completed yet: complete every Lesson')).toBeVisible();

    // Completing the last Lesson makes it a Completed Course, with its Badge.
    const lessonQuiz = await startLessonQuiz(page);
    await completeQuiz(page, lessonQuiz, Array<boolean>(5).fill(true));
    await expect(lessonQuiz).toContainText('You’ve completed the Docker Course!');
    await expect(lessonQuiz).toContainText('Docker Course complete');
    await page.goto(COURSE);
    await expect(page.getByText('🏆 Completed Course')).toBeVisible();
    await expect(page.locator('.course-progress')).toContainText('100%');
    const courseBadge = page
      .getByRole('region', { name: 'Your Badges' })
      .getByRole('listitem')
      .filter({ hasText: 'Docker Course complete' });
    await expect(courseBadge).toContainText('✓ Earned');
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('learn:progress') ?? '{}'));
    expect(stored.completedCourses).toEqual(['docker']);
    await expectNoAxeViolations(page);
  });
});

test.describe('Fun', () => {
  test('confetti on a correct answer and a shake on a wrong one', async ({ page }) => {
    const quiz = await startLessonQuiz(page);
    await answerByKeyboard(page, quiz, true);
    await expect(quiz.locator('.confetti')).toHaveCount(1);
    await expect(quiz.locator('.confetti')).toHaveAttribute('aria-hidden', 'true');
    await page.keyboard.press('Enter');
    await answerByKeyboard(page, quiz, false);
    await expect(page.locator('form.quiz-question.shake')).toHaveCount(1);
    // Feedback never relies on animation alone.
    await expect(quiz).toContainText('✗ Incorrect');
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('no confetti and no shake', async ({ page }) => {
      const quiz = await startLessonQuiz(page);
      await answerByKeyboard(page, quiz, true);
      await expect(quiz).toContainText('✓ Correct');
      await expect(quiz.locator('.confetti')).toHaveCount(0);
      await page.keyboard.press('Enter');
      await answerByKeyboard(page, quiz, false);
      await expect(quiz).toContainText('✗ Incorrect');
      await expect(page.locator('.shake')).toHaveCount(0);
    });
  });

  test('sound is off by default, plays nothing until enabled, and the toggle persists', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { audioContexts: number; AudioContext: unknown };
      w.audioContexts = 0;
      const Real = window.AudioContext;
      w.AudioContext = class extends Real {
        constructor() {
          super();
          w.audioContexts += 1;
        }
      };
    });
    const quiz = await startLessonQuiz(page);
    const toggle = page.getByRole('button', { name: 'Sound effects' });
    await answerByKeyboard(page, quiz, true);
    expect(await page.evaluate(() => (window as unknown as { audioContexts: number }).audioContexts)).toBe(0);

    await page.goto('/progress/');
    await hydrated(page, '.progress-manager');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Sound effects on')).toBeAttached();
    expect(await page.evaluate(() => (window as unknown as { audioContexts: number }).audioContexts)).toBe(1);
    await page.reload();
    await hydrated(page, '.progress-manager');
    await expect(page.getByRole('button', { name: 'Sound effects' })).toHaveAttribute('aria-pressed', 'true');
  });
});
