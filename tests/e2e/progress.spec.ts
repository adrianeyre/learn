import { readFile, writeFile } from 'node:fs/promises';
import { expect, test } from './fixtures';
import { COURSE, LESSON, expectNoAxeViolations, hydrated } from './helpers';

const completed = {
  version: 1,
  completedLessons: ['docker/why-containers'],
  passedCourseQuizzes: [],
  bestScores: { 'docker/why-containers': 80 },
  challengePoints: {},
  badges: [],
  notes: { 'docker/why-containers': 'Containers carry their dependencies' },
  preferences: {
    learning: [],
    welcomeSeen: true,
    layout: null,
    readAloud: { rate: 1, voice: null, autoRead: null },
    sound: false,
    theme: 'system',
  },
};

test('Course page shows completion from Progress by text and icon, never locked', async ({ page }) => {
  await page.goto(COURSE);
  const card = page.getByRole('listitem').filter({ has: page.getByRole('link', { name: 'Why Containers?' }) });
  await expect(card).toContainText('Not completed yet');
  await page.evaluate((p) => localStorage.setItem('learn:progress', JSON.stringify(p)), completed);
  await page.reload();
  await expect(card).toContainText('✓ Completed');
  await expect(page.getByRole('link', { name: /Take the Docker Course Quiz/ })).toHaveAttribute(
    'href',
    '/courses/docker/quiz/',
  );
  await card.getByRole('link', { name: 'Why Containers?' }).click();
  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
});

test('Course Quiz is always available and notes incomplete Lessons', async ({ page }) => {
  await page.goto('/courses/docker/quiz/');
  await expect(page.getByText('aren’t completed yet')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Why Containers?' })).toBeVisible();
});

test('reset asks for confirmation in a dialog, Escape cancels, confirming clears everything', async ({ page }) => {
  await page.goto('/progress/');
  await page.evaluate((p) => localStorage.setItem('learn:progress', JSON.stringify(p)), completed);
  await page.reload();
  await hydrated(page, '.progress-manager');
  await expect(page.locator('dd').first()).toHaveText('1');

  await page.getByRole('button', { name: 'Reset progress…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Reset all progress?' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  // Focus stays inside the modal dialog.
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Yes, reset everything' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Reset progress…' })).toBeFocused();
  expect(await page.evaluate(() => localStorage.getItem('learn:progress'))).toContain('Containers carry');

  await page.getByRole('button', { name: 'Reset progress…' }).click();
  await dialog.getByRole('button', { name: 'Yes, reset everything' }).click();
  await expect(page.getByRole('status')).toHaveText('Your progress has been reset.');
  expect(await page.evaluate(() => localStorage.getItem('learn:progress'))).toBeNull();
});

test('progress can be saved to a file and loaded back from it', async ({ page }, testInfo) => {
  await page.goto('/progress/');
  await page.evaluate((p) => localStorage.setItem('learn:progress', JSON.stringify(p)), completed);
  await page.reload();
  await hydrated(page, '.progress-manager');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save progress to a file' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^learn-progress-\d{4}-\d{2}-\d{2}\.json$/);
  const savedPath = testInfo.outputPath('saved.json');
  await download.saveAs(savedPath);
  const saved = JSON.parse(await readFile(savedPath, 'utf8'));
  expect(saved.format).toBe('learn-progress');
  expect(saved.progress.completedLessons).toEqual(['docker/why-containers']);

  // Start fresh, then load the saved file.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hydrated(page, '.progress-manager');
  await expect(page.locator('dd').first()).toHaveText('0');
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Load progress from a file…' }).click();
  await (await chooser).setFiles(savedPath);
  const dialog = page.getByRole('dialog', { name: 'Replace your progress with the file?' });
  await expect(dialog).toContainText('Completed Lessons: 1');
  await dialog.getByRole('button', { name: 'Yes, load this progress' }).click();
  await expect(page.getByRole('status')).toHaveText('Your progress has been loaded from the file.');
  await expect(page.locator('dd').first()).toHaveText('1');
  expect(await page.evaluate(() => localStorage.getItem('learn:progress'))).toContain('Containers carry');
});

test('loading a file that is not a progress file shows an error and changes nothing', async ({ page }, testInfo) => {
  const badPath = testInfo.outputPath('bad.json');
  await writeFile(badPath, '{"hello":"world"}');
  await page.goto('/progress/');
  await hydrated(page, '.progress-manager');
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Load progress from a file…' }).click();
  await (await chooser).setFiles(badPath);
  await expect(page.getByRole('status')).toHaveText('That file isn’t a Learn progress file.');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('the site works with no errors when storage is blocked', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      },
    });
  });
  for (const path of ['/', COURSE, LESSON, '/progress/']) {
    await page.goto(path);
  }
  await hydrated(page, '.site-settings');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('group', { name: 'Theme' }).getByRole('radio', { name: 'Light' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Reset progress…' }).click();
  await page.getByRole('button', { name: 'Yes, reset everything' }).click();
  expect(errors).toEqual([]);
});

const earning = {
  ...completed,
  version: 3,
  completedLessons: ['docker/why-containers', 'git/what-is-version-control'],
  completedCourses: [],
  quizPoints: { 'docker/why-containers': 50, 'git/what-is-version-control': 40 },
  challengePoints: { 'docker/why-containers/ship-the-app': 20 },
  badges: ['first-lesson', 'hands-on'],
  notes: {
    'git/what-is-version-control': 'Git keeps snapshots.',
    'docker/why-containers': 'Containers carry their dependencies.',
  },
  preferences: { ...completed.preferences, readAloud: { rate: 1, voice: 'gb-male', autoRead: null } },
};

test.describe('Progress page: points, Badges and notes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/progress/');
    await page.evaluate((p) => localStorage.setItem('learn:progress', JSON.stringify(p)), earning);
    await page.reload();
    await hydrated(page, '.progress-manager');
  });

  test('points show a total, a Level and how far to the next', async ({ page }) => {
    const panel = page.locator('.points-panel');
    await expect(panel).toContainText('110 points');
    await expect(panel).toContainText('Level 2 · Apprentice');
    await expect(panel).toContainText('190 points to Level 3, Explorer');
    await expect(panel.getByRole('list', { name: 'Levels' }).locator('[aria-current="step"]')).toContainText(
      'Apprentice',
    );
    await expect(panel.getByRole('list', { name: 'Points by Course' }).getByRole('listitem').first()).toContainText(
      'Docker',
    );
  });

  test('every Badge is shown; ones not earned are greyscale and say so, and a filter narrows them', async ({
    page,
  }) => {
    const badges = page.locator('.badge-collection .badge');
    const all = await badges.count();
    expect(all).toBeGreaterThan(9);
    await expect(page.locator('.badge-collection__count')).toHaveText(`2 of ${all} Badges earned`);

    const earned = badges.filter({ hasText: 'First Lesson' });
    await expect(earned).toContainText('✓ Earned');
    expect(await earned.locator('.badge3d__art').evaluate((el) => getComputedStyle(el).filter)).not.toContain(
      'grayscale',
    );
    const locked = badges.filter({ hasText: 'Docker Course complete' });
    await expect(locked).toContainText('Not earned yet');
    await expect(locked).toContainText('Complete every Lesson in Docker');
    expect(await locked.locator('.badge3d__art').evaluate((el) => getComputedStyle(el).filter)).toContain(
      'grayscale(1)',
    );
    expect(Number(await locked.locator('.badge3d__art').evaluate((el) => getComputedStyle(el).opacity))).toBeLessThan(
      0.6,
    );

    await page.getByRole('radio', { name: 'Earned', exact: true }).check();
    await expect(badges).toHaveCount(2);
    await page.getByRole('radio', { name: 'Not earned yet' }).check();
    await expect(badges).toHaveCount(all - 2);
    await page.getByRole('radio', { name: 'All' }).check();
    await expect(badges).toHaveCount(all);
    await expectNoAxeViolations(page);
  });

  test('all notes are merged under Course and Lesson headings, and can be exported as a PDF', async ({ page }) => {
    const notes = page.locator('.notes-collection__document');
    await expect(notes.getByRole('heading', { name: 'Docker', level: 3 })).toBeVisible();
    await expect(notes.getByRole('heading', { name: 'Git', level: 3 })).toBeVisible();
    await expect(notes.getByRole('link', { name: 'Why Containers?' })).toHaveAttribute(
      'href',
      '/courses/docker/why-containers/',
    );
    await expect(notes).toContainText('Containers carry their dependencies.');

    // Export prints only the notes: stub the print window and check what would be printed.
    await page.evaluate(() => {
      window.print = () => {
        const w = window as unknown as { printed: { cls: boolean; title: string } };
        w.printed = { cls: document.documentElement.classList.contains('print-notes'), title: document.title };
        window.dispatchEvent(new Event('afterprint'));
      };
    });
    await page.getByRole('button', { name: 'Export as PDF…' }).click();
    const printed = await page.evaluate(
      () => (window as unknown as { printed: { cls: boolean; title: string } }).printed,
    );
    expect(printed.cls).toBe(true);
    expect(printed.title).toMatch(/^Learn notes \d{4}-\d{2}-\d{2}$/);
    await expect(page.locator('html')).not.toHaveClass(/print-notes/);

    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => document.documentElement.classList.add('print-notes'));
    await expect(page.locator('.notes-print')).toBeVisible();
    await expect(page.locator('.notes-print h1')).toHaveText('My Learn notes');
    await expect(page.locator('.site-header')).toBeHidden();
    await expect(page.locator('.progress-manager')).toBeHidden();
  });
});
