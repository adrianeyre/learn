/**
 * Retakes the screenshots in docs/images/screenshots/ from the built site, so the README and guides match
 * what Learners see. Run `pnpm build && pnpm preview`, then in another terminal:
 *
 *   node scripts/screenshots.mjs [base URL, default http://localhost:4321] [name ...]
 *
 * Name shots (e.g. `quiz terminal-lab`) to retake only those.
 *
 * Every shot is 1280 × 800 except the phone one (390 × 844 at 2×). The welcome screen is marked as seen first,
 * except for welcome.png. The Course Quiz draws Questions at random, so quiz.png shows a different Question each
 * time; it is always answered correctly, using the real Question Pools.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { parse } from 'yaml';

const BASE = (process.argv[2] ?? 'http://localhost:4321').replace(/\/$/, '');
const OUT = join(process.cwd(), 'docs', 'images', 'screenshots');
const DESKTOP = { width: 1280, height: 800 };
const LESSON = '/courses/docker/why-containers/';
const ONLY = new Set(process.argv.slice(3));

/** Every correct Option in the Docker Question Pools, as plain text (inline code shown without backticks). */
function correctOptions() {
  const dir = join(process.cwd(), 'src', 'content', 'questions', 'docker');
  const correct = new Set();
  for (const file of readdirSync(dir)) {
    const pool = parse(readFileSync(join(dir, file), 'utf8'));
    for (const q of pool.questions) {
      for (const o of q.options) if (o.correct) correct.add(o.text.replace(/`/g, '').trim());
    }
  }
  return correct;
}

const browser = await chromium.launch();

async function open(path, { colorScheme = 'light', viewport = DESKTOP, scale = 1, welcome = false } = {}) {
  const context = await browser.newContext({
    colorScheme,
    viewport,
    deviceScaleFactor: scale,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  // Never download a Read Aloud voice.
  await page.route('https://huggingface.co/**', (route) => route.abort());
  if (!welcome) {
    await page.addInitScript(() => {
      localStorage.setItem('learn:progress', JSON.stringify({ version: 2, preferences: { welcomeSeen: true } }));
    });
  }
  await page.goto(BASE + path);
  await page.waitForLoadState('networkidle');
  return { page, context };
}

async function shot(name, path, options = {}, prepare = async () => {}) {
  if (ONLY.size > 0 && !ONLY.has(name)) return;
  const { page, context } = await open(path, options);
  await prepare(page);
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT, `${name}.png`) });
  await context.close();
  console.log(`✓ ${name}.png`);
}

await shot('home', '/');
await shot('welcome', '/', { welcome: true }, (page) => page.getByRole('dialog').first().waitFor());
await shot('subject', '/subjects/technology/');
await shot('course', '/courses/docker/');
await shot('lesson', LESSON);
await shot('lesson-dark', LESSON, { colorScheme: 'dark' });
await shot('lesson-phone', LESSON, { viewport: { width: 390, height: 844 }, scale: 2 });
await shot('cheatsheet', '/courses/docker/cheatsheets/docker-cli-essentials/');
await shot('progress', '/progress/');

await shot('terminal-lab', LESSON, {}, async (page) => {
  const lab = page.locator('[data-terminal-lab]').first();
  // The first Lab is on a later page of the Lesson: open that page from the Lesson menu.
  if (!(await lab.isVisible())) {
    const step = await lab.evaluate((el) => el.closest('section.step')?.id ?? '');
    await page.goto(`${BASE}${LESSON}#${step}`);
    await page.waitForLoadState('networkidle');
  }
  await lab.scrollIntoViewIfNeeded();
  // The Lab hydrates once it is on screen (client:visible); type only after that, or hydration clears the text.
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);
  const input = lab.getByRole('textbox').first();
  await input.pressSequentially('docker --version');
  await input.focus();
  await lab.evaluate((el) => el.scrollIntoView({ block: 'center' }));
});

await shot('quiz', '/courses/docker/quiz/', {}, async (page) => {
  const correct = correctOptions();
  await page.getByRole('button', { name: /^Start/ }).click();
  const options = page.locator('.quiz-option');
  await options.first().waitFor();
  const texts = (await options.locator('.quiz-option__text').allTextContents()).map((t) =>
    t.replace(/^Option [A-D]: /, '').trim(),
  );
  const index = Math.max(
    0,
    texts.findIndex((t) => correct.has(t)),
  );
  await options.nth(index).click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.locator('.quiz-feedback').evaluate((el) => el.scrollIntoView({ block: 'center' }));
});

await browser.close();
