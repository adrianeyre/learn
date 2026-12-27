import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { LESSON, STEP_NAV, builtRoutes, expectNoAxeViolations, hydrated } from './helpers';

// The real component, rendered by tests/unit/video.test.ts, put where a Lesson's video goes in a real Lesson page. So
// it's tested as a Learner gets it, its script included, whichever Lessons have a video.
const fixture = readFileSync(join(process.cwd(), 'tests', 'e2e', 'fixtures', 'video.html'), 'utf8');

const GOOGLE =
  /(^|\.)(youtube|youtube-nocookie|ytimg|google|googleapis|gstatic|googlevideo|doubleclick|ggpht)\.[a-z.]+$|^youtu\.be$/;

/** Opens a Lesson with a video, and collects every request to YouTube or Google; none ever leaves this computer. */
async function openVideo(page: Page): Promise<string[]> {
  const asked: string[] = [];
  await page.route(
    (url) => GOOGLE.test(url.hostname),
    (route) => {
      asked.push(route.request().url());
      return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Player</title><p>Player</p>' });
    },
  );
  await page.route(`**${LESSON}`, async (route) => {
    const response = await route.fetch();
    const marker = '<div class="overview__text prose"';
    const html = await response.text();
    expect(html).toContain(marker);
    await route.fulfill({
      response,
      body: html.replace(marker, () => `<div class="overview__video">${fixture}</div>${marker}`),
    });
  });
  await page.goto(LESSON);
  await hydrated(page, STEP_NAV);
  return asked;
}

const playButton = (page: Page) => page.getByRole('button', { name: 'Play video: Branches' });

test('nothing is asked of YouTube or Google until the Learner presses play', async ({ page }) => {
  const asked = await openVideo(page);
  const play = playButton(page);
  await play.scrollIntoViewIfNeeded();
  await play.hover();
  await play.focus();
  await page.waitForLoadState('networkidle');
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(
    page.locator('link:is([rel~="preconnect"], [rel~="dns-prefetch"], [rel~="preload"])[href^="http"]'),
  ).toHaveCount(0);
  expect(asked).toEqual([]);

  // The text beside the button says what pressing it does, and screen readers hear it with the button.
  await expect(play).toHaveAccessibleDescription(/sends data to YouTube.*may store data in your browser/);
  await expect(page.locator('#video-notice')).toBeVisible();

  await play.click();
  const player = page.locator('iframe');
  await expect(player).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk\?/);
  await expect.poll(() => asked.length).toBe(1);
  expect(new URL(asked[0]!).hostname).toBe('www.youtube-nocookie.com');
});

test('a video plays by keyboard, and focus moves to the player', async ({ page }) => {
  await openVideo(page);
  await playButton(page).focus();
  await page.keyboard.press('Enter');
  const player = page.getByTitle('Video: Branches (YouTube)');
  await expect(player).toBeVisible();
  await expect(player).toBeFocused();
  await expect(playButton(page)).toHaveCount(0);
});

test('a video has a transcript, opened by keyboard, and is only on "About this Lesson"', async ({ page }) => {
  await openVideo(page);
  const summary = page.getByText('Read the transcript');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Terminal Lab: Say hi' })).toBeVisible();
  await expect(page.getByText('It printed hi.')).toBeVisible();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(summary).toBeHidden();
});

test('on a wide screen the video has a row of its own, above the text and the 3D clip', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openVideo(page);
  const play = (await playButton(page).boundingBox())!;
  const text = (await page.locator('#overview-text').boundingBox())!;
  expect(play.width).toBeGreaterThan(400);
  expect(play.y + play.height).toBeLessThan(text.y);
});

for (const theme of ['light', 'dark'] as const) {
  test(`a video has no axe violations, before or after playing (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await openVideo(page);
    await page.getByText('Read the transcript').click();
    await expectNoAxeViolations(page);
    await playButton(page).click();
    await expect(page.locator('iframe')).toBeVisible();
    await expectNoAxeViolations(page);
  });
}

test('a video reflows at 320px and keeps its play button outlined in forced colours', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ forcedColors: 'active' });
  await openVideo(page);
  await page.getByText('Read the transcript').click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const border = await playButton(page).evaluate((el) => getComputedStyle(el).borderTopWidth);
  expect(parseFloat(border)).toBeGreaterThan(0);
});

test('without JavaScript a video is a link to YouTube and a transcript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await page.setContent(fixture);
  await expect(page.locator('button')).toBeHidden();
  await expect(page.getByRole('link', { name: 'Watch on YouTube’s site instead' })).toBeVisible();
  await expect(page.getByText('Read the transcript')).toBeVisible();
  await context.close();
});

// Every page as built, so a video added to any Course or Lesson is checked too.
test('only pages whose content file has a YouTube id show a video, and no page loads anything from YouTube', () => {
  const content = join(process.cwd(), 'src', 'content');
  const withVideo = ['courses', 'lessons'].flatMap((folder) =>
    readdirSync(join(content, folder), { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.(ya?ml|mdx)$/.test(f))
      .filter((f) => /^youtubeId:/m.test(readFileSync(join(content, folder, f), 'utf8')))
      .map((f) => `/courses/${f.replace(/\.\w+$/, '')}/`),
  );
  for (const route of builtRoutes()) {
    const file = route.endsWith('/') ? `${route}index.html` : route;
    const html = readFileSync(join(process.cwd(), 'dist', file), 'utf8');
    expect(html.includes('data-video='), route).toBe(withVideo.includes(route));
    const loaded = [...html.matchAll(/<(?:script|img|iframe|link|source)\b[^>]*?\b(?:src|href)="https?:\/\/([^/"]+)/g)];
    expect(
      loaded.filter((m) => GOOGLE.test(m[1]!)).map((m) => m[0]),
      route,
    ).toEqual([]);
  }
});
