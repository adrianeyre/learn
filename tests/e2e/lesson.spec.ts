import { expect, test } from './fixtures';
import { LESSON, STEP_NAV, expectNoAxeViolations, hydrated } from './helpers';
import { expectVisibleFocus, tabTo } from './keyboard';

test.describe('Lesson pages', () => {
  test('Next/Back move through About, the Steps and the practise page, and announce them', async ({ page }) => {
    await page.goto(LESSON);
    await hydrated(page, STEP_NAV);
    const nav = page.getByRole('navigation', { name: 'Lesson Steps' });
    await expect(nav).toContainText('Page 1 of 6');
    await expect(page.getByRole('region', { name: 'About this Lesson' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'It works on my machine' })).toBeHidden();
    // Challenges and the Quiz wait for the practise page.
    await expect(page.getByRole('heading', { name: 'Lesson Quiz' })).toBeHidden();
    await expect(nav.getByRole('button', { name: 'Back', exact: true })).toBeDisabled();

    await nav.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(nav).toContainText('Page 2 of 6');
    await expect(page.getByRole('heading', { name: 'It works on my machine' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'About this Lesson' })).toBeHidden();
    await expect(nav.locator('[aria-live]')).toHaveText('Page 2 of 6: It works on my machine');
    await expect(page).toHaveURL(/#step-works-on-my-machine$/);

    await nav.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(nav).toContainText('Page 1 of 6');
  });

  test('Next and Back start the new page from the top', async ({ page }) => {
    await page.goto(LESSON);
    await hydrated(page, STEP_NAV);
    const nav = page.getByRole('navigation', { name: 'Lesson Steps' });
    const layout = page.locator('.lesson-layout');
    const scrollTop = () => layout.evaluate((el) => el.scrollTop);
    for (const [button, position] of [
      ['Next', 'Page 2 of 6'],
      ['Next', 'Page 3 of 6'],
      ['Back', 'Page 2 of 6'],
    ] as const) {
      await layout.evaluate((el) => el.scrollTo(0, el.scrollHeight));
      await expect.poll(scrollTop).toBeGreaterThan(0);
      await nav.getByRole('button', { name: button, exact: true }).click();
      await expect(nav).toContainText(position);
      await expect.poll(scrollTop).toBe(0);
    }
  });

  test('only the Lesson scrolls, above the Back/Next bar and the footer, which stay put', async ({ page }) => {
    await page.goto(LESSON);
    await hydrated(page, STEP_NAV);
    const layout = page.locator('.lesson-layout');
    const bottom = (selector: string) =>
      page.locator(selector).evaluate((el) => Math.round(el.getBoundingClientRect().bottom));
    const height = page.viewportSize()!.height;

    // Nothing is focused yet: End still scrolls the Lesson, to its end. The Lesson can grow as its islands load, and a
    // busy browser can miss a key, so press again until it's there.
    await expect(async () => {
      await page.keyboard.press('End');
      const left = () => layout.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop);
      await expect.poll(left, { timeout: 3_000 }).toBeLessThan(2);
    }).toPass({ timeout: 20_000 });
    expect(await layout.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);

    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
    const barTop = await page.locator('.lesson-controls').evaluate((el) => Math.round(el.getBoundingClientRect().top));
    expect(await bottom('.lesson-layout')).toBe(barTop);
    expect(await bottom('.site-footer')).toBe(height);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overscrollBehaviorY)).toBe('none');
  });

  test('on a phone the whole page scrolls, and the footer is at its end', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(LESSON);
    await hydrated(page, STEP_NAV);
    const layout = page.locator('.lesson-layout');
    expect(await layout.evaluate((el) => getComputedStyle(el).overflowY)).toBe('visible');
    await page.locator('.site-footer').scrollIntoViewIfNeeded();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  });

  test('Tab reaches Next and Back, and Enter moves pages (keyboard only, #64)', async ({ page }) => {
    await page.goto(LESSON);
    await hydrated(page, STEP_NAV);
    const nav = page.getByRole('navigation', { name: 'Lesson Steps' });
    const next = nav.getByRole('button', { name: 'Next', exact: true });
    await tabTo(page, next);
    await expectVisibleFocus(page);
    await page.keyboard.press('Enter');
    await expect(nav.locator('[aria-live]')).toHaveText('Page 2 of 6: It works on my machine');
    await expect(next).toBeFocused();
    await expectVisibleFocus(page);
    await tabTo(page, nav.getByRole('button', { name: 'Back', exact: true }), { reverse: true });
    await page.keyboard.press('Enter');
    await expect(nav).toContainText('Page 1 of 6');
  });

  test('arrow keys move between pages (keyboard only)', async ({ page }) => {
    await page.goto(LESSON);
    await hydrated(page, STEP_NAV);
    await page.locator('body').press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('heading', { level: 2, name: 'Run your first container' })).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('heading', { name: 'Lighter than a virtual machine' })).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('heading', { name: 'Practise what you’ve learnt' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeDisabled();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('heading', { name: 'Lighter than a virtual machine' })).toBeVisible();
  });

  test('a page can be deep linked by URL hash, as can anything inside one', async ({ page }) => {
    await page.goto(`${LESSON}#step-ship-it`);
    await expect(page.getByRole('heading', { level: 2, name: 'Run your first container' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Lesson Steps' })).toContainText('Page 4 of 6');
    await page.goto(`${LESSON}#lesson-quiz-title`);
    await expect(page.getByRole('heading', { name: 'Lesson Quiz' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Lesson Steps' })).toContainText('Page 6 of 6');
  });

  test('reaching the practise page via Next moves focus to its heading', async ({ page }) => {
    await page.goto(`${LESSON}#step-share-the-computer`);
    await hydrated(page, STEP_NAV);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Practise what you’ve learnt' })).toBeFocused();
  });

  test('the Lesson menu numbers every page, opens them, marks the current one, and can be minimised', async ({
    page,
  }) => {
    // Two page loads and an axe scan: give it room on a busy machine.
    test.slow();
    await page.goto(LESSON);
    await hydrated(page, STEP_NAV);
    const menu = page.getByRole('complementary', { name: 'Lesson menu' });
    const pages = menu.getByRole('navigation', { name: 'In this Lesson' });
    await expect(pages.getByRole('link')).toHaveText([
      '1About this Lesson',
      '2It works on my machine',
      '3Pack the app with what it needs',
      '4Run your first container',
      '5Lighter than a virtual machine',
      '6Practise what you’ve learntChallenges and Quiz',
    ]);
    await expect(pages.getByRole('link', { name: /About this Lesson/ })).toHaveAttribute('aria-current', 'step');

    await pages.getByRole('link', { name: /Pack the app/ }).click();
    await expect(page.getByRole('heading', { name: 'Pack the app with what it needs' })).toBeVisible();
    await expect(pages.getByRole('link', { name: /Pack the app/ })).toHaveAttribute('aria-current', 'step');
    await expect(page.getByRole('navigation', { name: 'Lesson Steps' })).toContainText('Page 3 of 6');

    // Every Cheatsheet in the Course, each with its PDF.
    await expect(menu.getByRole('link', { name: 'Docker CLI Essentials', exact: true })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Download the PDF: Docker CLI Essentials' })).toHaveAttribute(
      'href',
      '/courses/docker/cheatsheets/docker-cli-essentials.pdf',
    );

    const toggle = menu.getByRole('button', { name: 'Hide menu' });
    await toggle.click();
    await expect(pages).toBeHidden();
    await expect(menu.getByRole('button', { name: 'Show menu' })).toHaveAttribute('aria-expanded', 'false');
    await page.reload();
    await expect(menu.getByRole('button', { name: 'Show menu' })).toBeVisible();
    await menu.getByRole('button', { name: 'Show menu' }).click();
    await expect(pages).toBeVisible();
    await expectNoAxeViolations(page);
  });

  test('the Lesson menu can be made wider by dragging its edge or with the arrow keys, but never narrower than 272px', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(LESSON);
    const menu = page.getByRole('complementary', { name: 'Lesson menu' });
    const handle = menu.getByRole('separator', { name: 'Resize the Lesson menu' });
    const width = () => menu.evaluate((el) => Math.round(el.getBoundingClientRect().width));
    await expect(handle).toHaveAttribute('aria-valuenow', '272');
    expect(await width()).toBe(272);

    // Drag the edge 100px to the right.
    const box = (await handle.boundingBox())!;
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 100, y, { steps: 5 });
    await page.mouse.up();
    const dragged = await width();
    expect(dragged).toBeGreaterThan(360);

    // The arrow keys move it too, without also changing the Lesson's page.
    await handle.focus();
    await page.keyboard.press('ArrowRight');
    expect(await width()).toBe(dragged + 16);
    await expect(page.locator('.step-nav__position')).toContainText('Page 1 of');
    await page.keyboard.press('Home');
    expect(await width()).toBe(272);
    await page.keyboard.press('ArrowLeft');
    expect(await width()).toBe(272);

    // Remembered in this browser.
    await page.keyboard.press('End');
    await page.reload();
    await expect(handle).toHaveAttribute('aria-valuenow', '480');
  });

  test('Key Points sum up the Lesson: they appear with the last Step, not before', async ({ page }) => {
    await page.goto(LESSON);
    await hydrated(page, STEP_NAV);
    await expect(page.getByRole('complementary', { name: 'Key Points' })).toBeHidden();
    await page.goto(`${LESSON}#step-share-the-computer`);
    await hydrated(page, STEP_NAV);
    await expect(page.getByRole('complementary', { name: 'Key Points' }).getByRole('listitem')).toHaveCount(5);
  });

  test('every Step is readable without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(LESSON);
    for (const name of [
      'It works on my machine',
      'Pack the app with what it needs',
      'Run your first container',
      'Lighter than a virtual machine',
    ]) {
      await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
    }
    await context.close();
  });
});

test('copy button copies the exact code', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`${LESSON}#step-ship-it`);
  await expect(page.locator('#step-ship-it astro-island:has(.copy-button)').first()).not.toHaveAttribute('ssr', /.*/);
  await page
    .getByRole('button', { name: 'Copy code: Run a tiny test container, and delete it when it finishes' })
    .click();
  await expect(page.getByRole('status').filter({ hasText: 'Code copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('docker run --rm hello-world');
});

test('code blocks show their caption', async ({ page }) => {
  await page.goto(`${LESSON}#step-pack-it`);
  await expect(page.locator('figure.code-block figcaption').first()).toContainText('How a Docker command travels');
});

test.describe('Overview and "How it fits together" clip', () => {
  test('the Overview comes first, then the Step navigation, and the clip plays shot by shot', async ({ page }) => {
    await page.goto(LESSON);
    const overview = page.getByRole('region', { name: 'About this Lesson' });
    await expect(overview).toBeVisible();
    const top = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => el.getBoundingClientRect().top);
    expect(await top('.overview')).toBeLessThan(await top('.step-nav'));

    const clip = overview.locator('[data-scene]');
    await clip.scrollIntoViewIfNeeded();
    await expect(clip).toHaveAttribute('data-status', 'ready');
    await expect(page.locator('canvas')).toHaveCount(1);
    const controls = clip.getByRole('group', { name: 'Clip controls' });
    // It plays by itself (motion allowed), and can be paused (WCAG 2.2.2).
    await expect(controls.getByRole('button', { name: 'Pause' })).toBeVisible();
    await controls.getByRole('button', { name: 'Pause' }).click();
    const caption = clip.locator('.scene-clip__caption');
    // On a slow runner the clip can be past the first shot before Pause lands, so start from shot 1.
    await controls.getByRole('button', { name: /Shot 1 of/ }).click();
    const before = await caption.textContent();
    await controls.getByRole('button', { name: 'Next shot' }).click();
    await expect(caption).not.toHaveText(before ?? '');
    await expect(clip.locator('[aria-live][aria-atomic]')).toContainText('Shot');
    await controls.getByRole('button', { name: /Shot 1 of/ }).click();
    await expect(caption).toHaveText(before ?? '');
    await expectNoAxeViolations(page);
  });

  test('does not load Three.js on pages without a clip', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (r) => r.resourceType() === 'script' && scripts.push(r.url()));
    await page.goto('/courses/docker/');
    await page.waitForLoadState('networkidle');
    expect(scripts.some((s) => /SceneCanvas|events-/.test(s))).toBe(false);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('never plays by itself, but can be played', async ({ page }) => {
      await page.goto(LESSON);
      const clip = page.locator('.overview [data-scene]');
      await clip.scrollIntoViewIfNeeded();
      await expect(clip).toHaveAttribute('data-status', 'ready');
      const play = clip.getByRole('button', { name: 'Play' });
      await expect(play).toBeVisible();
      await page.waitForTimeout(600);
      await expect(clip.getByRole('button', { name: /Shot 1 of/ })).toHaveAttribute('aria-current', 'step');
      await play.click();
      await expect(clip.getByRole('button', { name: 'Pause' })).toBeVisible();
    });
  });

  test('shows the still picture and every caption when WebGL is unavailable', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto(LESSON);
    const clip = page.locator('.overview [data-scene]');
    await clip.scrollIntoViewIfNeeded();
    await expect(clip).toHaveAttribute('data-status', 'unsupported');
    await expect(clip).toContainText('can’t play 3D clips');
    await expect(page.locator('canvas')).toHaveCount(0);
    const image = clip.getByRole('img', { name: /dependencies spill around a server/ });
    await expect(image).toBeVisible();
    expect(await image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(clip.locator('.scene-clip__shots li')).toHaveCount(5);
    await expectNoAxeViolations(page);
  });
});

test.describe('Terminal Lab', () => {
  const STEP = `${LESSON}#step-ship-it`;

  test('explains each command, runs it, and shows what a real terminal prints', async ({ page }) => {
    await page.goto(STEP);
    await hydrated(page, '[data-terminal-lab="hello-docker"]');
    const lab = page.locator('[data-terminal-lab="hello-docker"]');
    await expect(lab.getByRole('heading', { name: 'Run your first container' })).toBeVisible();
    await expect(lab.locator('.terminal-lab__step')).toHaveText('Step 1 of 5');
    // Teach first: the guide explains the command and the task shows exactly what to type.
    await expect(lab.locator('.terminal-lab__guide')).not.toBeEmpty();
    await expect(lab.locator('.terminal-lab__task-text code')).toHaveText('docker --version');

    const input = lab.getByRole('textbox', { name: /Type a command/ });
    await input.fill('docker version please');
    await input.press('Enter');
    await expect(lab.locator('.terminal__note--error')).toContainText('docker --version');
    await expect(lab.locator('.terminal-lab__step')).toHaveText('Step 1 of 5');

    await input.fill('docker  --version');
    await input.press('Enter');
    await expect(lab.locator('.terminal__output').last()).toContainText('Docker version 29.10');
    await expect(lab.locator('.terminal__note--success').last()).not.toBeEmpty();
    await expect(lab.locator('.terminal-lab__step')).toHaveText('Step 2 of 5');
    // Arrow up brings back the last command.
    await input.press('ArrowUp');
    await expect(input).toHaveValue('docker  --version');
    await input.fill('');

    // Show me fills in the answer; Enter runs it.
    await lab.getByRole('button', { name: 'Show me' }).click();
    await expect(input).toHaveValue('docker run --rm hello-world');
    await expect(input).toBeFocused();
    await input.press('Enter');
    await expect(lab.locator('.terminal__output').last()).toContainText('Hello from Docker!');
    await expectNoAxeViolations(page);
  });

  test('finishing a Lab earns its points once, and Start again resets it', async ({ page }) => {
    await page.goto(STEP);
    await hydrated(page, '[data-terminal-lab="hello-docker"]');
    const lab = page.locator('[data-terminal-lab="hello-docker"]');
    const input = lab.getByRole('textbox');
    for (let i = 0; i < 5; i++) {
      await lab.getByRole('button', { name: 'Show me' }).click();
      await input.press('Enter');
    }
    await expect(lab.locator('.terminal-lab__task')).toContainText('Lab complete!');
    await expect(lab.getByRole('status')).toContainText('You earned 30 points');
    await expect(lab.locator('.terminal-lab__done')).toContainText('Done before');
    await lab.getByRole('button', { name: 'Start again' }).click();
    await expect(lab.locator('.terminal-lab__step')).toHaveText('Step 1 of 5');
    await expect(lab.locator('.terminal__output')).toHaveCount(0);
  });

  test('works by keyboard alone: Tab to the command line, type, Enter', async ({ page }) => {
    await page.goto(STEP);
    await hydrated(page, '[data-terminal-lab="hello-docker"]');
    const lab = page.locator('[data-terminal-lab="hello-docker"]');
    const input = lab.getByRole('textbox');
    await tabTo(page, input);
    await expectVisibleFocus(page);
    await page.keyboard.type('docker -v');
    await page.keyboard.press('Enter');
    await expect(lab.locator('.terminal-lab__step')).toHaveText('Step 2 of 5');
    // Arrow keys in the command line never change Page.
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('navigation', { name: 'Lesson Steps' })).toContainText('Page 4 of 6');
  });
});
