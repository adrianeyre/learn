import { expect, test } from './fixtures';
import type { Page } from '@playwright/test';
import { countPdfPages, pdfFeatures } from '../../src/lib/cheatsheet/pdf';
import { CHEATSHEET, COURSE, LESSON, expectNoAxeViolations, hydrated } from './helpers';

/** Opens the Notes window from "Take notes" (or "Your notes") at the far left of the Back/Next bar. */
async function openNotes(page: Page, label: 'Take notes' | 'Your notes') {
  const button = page.locator('.lesson-controls').getByRole('button', { name: label });
  // Notes hydrate once the page is idle (or after 2s): a busy machine can take a while to get there.
  await expect(button).toBeVisible({ timeout: 30_000 });
  await button.click();
  const dialog = page.getByRole('dialog', { name: 'Notes' });
  await expect(dialog).toBeVisible();
  return { button, dialog, box: dialog.getByRole('textbox', { name: 'Your notes for this Lesson' }) };
}

test.describe('Notes (#58)', () => {
  test('a floating Notes window per Lesson that persists, and is cleared by Reset progress', async ({ page }) => {
    // Several page loads, two of them with axe checks: give it room on a busy machine.
    test.slow();
    await page.goto(LESSON);
    const { dialog, box } = await openNotes(page, 'Take notes');
    await expect(box).toBeFocused();
    await box.fill('Containers carry their dependencies.');
    await expect(dialog.getByText('Saved in this browser.')).toBeVisible();
    // It doesn't block the Lesson: the page behind it still works.
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'It works on my machine' })).toBeVisible();
    await expect(dialog).toBeVisible();
    await expectNoAxeViolations(page);

    // Drag it by its title bar…
    const before = (await dialog.boundingBox())!;
    const title = dialog.getByRole('heading', { name: 'Notes' });
    const t = (await title.boundingBox())!;
    await page.mouse.move(t.x + 10, t.y + 5);
    await page.mouse.down();
    await page.mouse.move(t.x + 210, t.y - 95, { steps: 5 });
    await page.mouse.up();
    const dragged = (await dialog.boundingBox())!;
    expect(Math.round(dragged.x - before.x)).toBe(200);
    expect(Math.round(dragged.y - before.y)).toBe(-100);
    // …or move it with the arrow keys on its handle, without changing the Lesson's page.
    const handle = dialog.getByRole('button', { name: 'Move the notes window' });
    await handle.focus();
    await page.keyboard.press('ArrowRight');
    expect(Math.round((await dialog.boundingBox())!.x - dragged.x)).toBe(16);
    await expect(page.getByRole('heading', { name: 'It works on my machine' })).toBeVisible();

    // Escape closes it and returns focus to the button, which now says there are notes.
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.locator('.lesson-controls').getByRole('button', { name: 'Your notes' })).toBeFocused();

    await page.reload();
    const reopened = await openNotes(page, 'Your notes');
    await expect(reopened.box).toHaveValue('Containers carry their dependencies.');
    expect(
      await page.evaluate(() => JSON.parse(localStorage.getItem('learn:progress')!).notes['docker/why-containers']),
    ).toBe('Containers carry their dependencies.');

    await page.goto('/progress/');
    await hydrated(page, '.progress-manager');
    await page.getByRole('button', { name: 'Reset progress…' }).click();
    await page
      .getByRole('dialog', { name: 'Reset all progress?' })
      .getByRole('button', { name: 'Yes, reset everything' })
      .click();
    await expect(page.getByRole('status')).toHaveText('Your progress has been reset.');

    await page.goto(LESSON);
    const cleared = await openNotes(page, 'Take notes');
    await expect(cleared.box).toHaveValue('');
  });

  // The window's place and size are saved in whole pixels, so compare them that way.
  const whole = (box: { x: number; y: number; width: number; height: number } | null) =>
    box && { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) };

  test('the Notes window can be resized and made full screen, and is remembered where it was left', async ({
    page,
  }) => {
    // Three page loads, several drags and an axe scan: give it room on a busy machine.
    test.slow();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(LESSON);
    const { dialog, box } = await openNotes(page, 'Take notes');
    const before = (await dialog.boundingBox())!;
    const boxBefore = (await box.boundingBox())!;

    // Drag its corner grip: the window, and the notes box in it, get bigger.
    const grip = dialog.getByRole('button', { name: 'Resize the notes window' });
    const g = (await grip.boundingBox())!;
    await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
    await page.mouse.down();
    await page.mouse.move(g.x + g.width / 2 + 120, g.y + g.height / 2 - 150, { steps: 5 });
    await page.mouse.up();
    // Dragged up as well as right, so it's grown wider and shrunk, but not below its minimum height (240px). How tall
    // it starts depends on the computer's fonts, so the minimum may stop it before the full 150px.
    let after = (await dialog.boundingBox())!;
    expect(Math.round(after.width - before.width)).toBe(120);
    expect(Math.round(after.height)).toBe(Math.max(Math.round(before.height) - 150, 240));
    // Drag it back down from where the grip is now: it grows by as much as it's dragged.
    const shrunk = after;
    const h = (await grip.boundingBox())!;
    await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await page.mouse.down();
    await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2 + 200, { steps: 5 });
    await page.mouse.up();
    after = (await dialog.boundingBox())!;
    expect(Math.round(after.height - shrunk.height)).toBe(200);
    expect((await box.boundingBox())!.height).toBeGreaterThan(boxBefore.height);
    // The arrow keys on the grip resize it too, without changing the Lesson's page.
    await grip.focus();
    await page.keyboard.press('ArrowRight');
    expect(Math.round((await dialog.boundingBox())!.width - after.width)).toBe(16);
    await expect(page.locator('.step-nav__position')).toContainText('Page 1 of');
    const sized = (await dialog.boundingBox())!;

    // Full screen fills the browser window; "Exit full screen", in view in the title bar, goes back to the size it was.
    await dialog.getByRole('button', { name: 'Full screen', exact: true }).click();
    const exit = dialog.getByRole('button', { name: 'Exit full screen' });
    await expect(exit).toBeInViewport();
    // Nothing covers it: the site header and footer stay under the full-screen window, top to bottom.
    const uncovered = (el: Element, at: string) => {
      const r = el.getBoundingClientRect();
      const y = at === 'centre' ? r.top + r.height / 2 : r.bottom - 4;
      return el.contains(document.elementFromPoint(r.left + r.width / 2, y));
    };
    expect(await exit.evaluate(uncovered, 'centre')).toBe(true);
    expect(await dialog.evaluate(uncovered, 'bottom')).toBe(true);
    const big = (await dialog.boundingBox())!;
    expect(big.width).toBeGreaterThan(1200);
    expect(big.height).toBeGreaterThan(740);
    await expect(grip).toBeHidden();
    await exit.click();
    await expect(dialog.getByRole('button', { name: 'Full screen', exact: true })).toBeVisible();
    expect(whole(await dialog.boundingBox())).toEqual(whole(sized));

    // Remembered in this browser: it opens where and how big it was left, and full screen if it was.
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('learn:notes-window')!));
    expect(saved).toMatchObject({ width: Math.round(sized.width), height: Math.round(sized.height), full: false });
    await page.reload();
    const reopened = await openNotes(page, 'Take notes');
    expect(whole(await reopened.dialog.boundingBox())).toEqual(whole(sized));
    await reopened.dialog.getByRole('button', { name: 'Full screen', exact: true }).click();
    await page.reload();
    const again = await openNotes(page, 'Take notes');
    await again.dialog.getByRole('button', { name: 'Exit full screen' }).click();
    expect(whole(await again.dialog.boundingBox())).toEqual(whole(sized));
    await expectNoAxeViolations(page);
  });
});

test.describe('Cheatsheets (#51, #62)', () => {
  test('the web page shows Last Verified, has its sections and links to its PDF', async ({ page }) => {
    await page.goto(CHEATSHEET);
    await expect(page.getByRole('heading', { level: 1, name: 'Docker CLI Essentials' })).toBeVisible();
    await expect(page.getByText(/Last verified: 5 December 2026 against Docker Engine/)).toBeVisible();
    for (const section of ['Check your set-up', 'Run containers', 'Work with images']) {
      await expect(page.getByRole('region', { name: section })).toBeVisible();
    }
    // Read Aloud is only in Lessons (ADR 0018).
    await expect(page.getByRole('button', { name: /^Read aloud/ })).toHaveCount(0);
    const pdf = page.locator('.cheatsheet__download a');
    await expect(pdf).toHaveAccessibleName(/Download PDF.*Docker CLI Essentials/);
    await expect(pdf).toHaveAttribute('href', '/courses/docker/cheatsheets/docker-cli-essentials.pdf');
    await expect(page.getByText('This web page is the fully accessible version of the Cheatsheet.')).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('is linked from the Course page and the related Lesson', async ({ page }) => {
    await page.goto(COURSE);
    const section = page.getByRole('region', { name: 'Cheatsheets' });
    await expect(section.getByRole('link', { name: 'Docker CLI Essentials', exact: true })).toHaveAttribute(
      'href',
      CHEATSHEET,
    );
    await expect(section.getByRole('link', { name: 'PDF of the Docker CLI Essentials Cheatsheet' })).toBeVisible();
    await page.goto(LESSON);
    await expect(
      page
        .getByRole('complementary', { name: 'Lesson menu' })
        .getByRole('link', { name: 'Docker CLI Essentials', exact: true }),
    ).toHaveAttribute('href', CHEATSHEET);
  });

  test('the PDF is an A4, tagged, en-GB PDF with an outline and at most 2 pages', async ({ request }) => {
    const response = await request.get('/courses/docker/cheatsheets/docker-cli-essentials.pdf');
    expect(response.ok()).toBe(true);
    const pdf = new Uint8Array(await response.body());
    expect(new TextDecoder('latin1').decode(pdf.slice(0, 5))).toBe('%PDF-');
    expect(countPdfPages(pdf)).toBeGreaterThanOrEqual(1);
    expect(countPdfPages(pdf)).toBeLessThanOrEqual(2);
    expect(pdfFeatures(pdf)).toEqual({ tagged: true, outline: true, lang: 'en-GB' });
    const text = new TextDecoder('latin1').decode(pdf);
    // A4 is 595 × 842 points.
    expect(text).toMatch(
      /\/MediaBox\s*\[\s*0\s+0\s+595(?:\.\d+)?\s+841\.\d+|\/MediaBox\s*\[\s*0\s+0\s+595(?:\.\d+)?\s+842/,
    );
  });

  test('prints light, in two columns, without site chrome or controls', async ({ page }) => {
    await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
    await page.goto(CHEATSHEET);
    await expect(page.locator('.site-header')).toBeHidden();
    expect(await page.locator('.cheatsheet__body').evaluate((el) => getComputedStyle(el).columnCount)).toBe('2');
    expect(await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
      'rgb(255, 255, 255)',
    );
    await expect(page.getByText('Accessible web version:')).toBeVisible();
  });
});
