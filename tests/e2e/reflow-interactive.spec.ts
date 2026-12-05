import { expect, test } from './fixtures';
import type { Page } from '@playwright/test';
import { LESSON_PRACTISE, answerByKeyboard, chooseChallenge, hydrated } from './helpers';

// 320px wide is the same CSS width as 1280px at 400% zoom (WCAG 1.4.10).
test.use({ viewport: { width: 320, height: 640 } });

const noHorizontalScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

test('a Quiz Question, its feedback and the results reflow at 320px', async ({ page }) => {
  await page.goto(LESSON_PRACTISE);
  const quiz = page.getByRole('region', { name: 'Lesson Quiz' });
  await hydrated(page, '.quiz');
  await quiz.getByRole('button', { name: 'Start the Lesson Quiz' }).click();
  await noHorizontalScroll(page);
  for (let i = 0; i < 5; i++) {
    await answerByKeyboard(page, quiz, true);
    await noHorizontalScroll(page);
    await page.keyboard.press('Enter');
  }
  await expect(quiz.getByRole('heading', { name: /Passed!/ })).toBeVisible();
  await quiz.getByRole('button', { name: 'Review answers' }).click();
  await noHorizontalScroll(page);
});

test('Challenges reflow at 320px mid-interaction', async ({ page }) => {
  await page.goto(LESSON_PRACTISE);
  await hydrated(page, '.challenge');
  const place = await chooseChallenge(page, 'What goes in the container?');
  await place.getByRole('button', { name: 'The container runtime (Docker Engine)', exact: true }).click();
  await noHorizontalScroll(page);
  const connect = await chooseChallenge(page, 'Problems and fixes');
  await connect.getByRole('button', { name: 'Two apps need different versions of a library' }).click();
  await connect.getByRole('button', { name: /^Each container has its own copy/ }).click();
  await noHorizontalScroll(page);
  await connect.getByRole('button', { name: 'Check' }).click();
  await noHorizontalScroll(page);
});
