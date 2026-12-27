import { readFileSync, readdirSync } from 'node:fs';
import { join, sep } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { parse as parseYaml } from 'yaml';
import { inlineText, parseInline } from '../../src/lib/quiz/rich-text';

const DIST = join(process.cwd(), 'dist');

/** Every page path listed in the built sitemap. */
export function sitemapPaths(): string[] {
  const files = readdirSync(DIST).filter((f) => /^sitemap-\d+\.xml$/.test(f));
  const xml = files.map((f) => readFileSync(join(DIST, f), 'utf8')).join('');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
}

/**
 * Every page in the build (#64): each HTML file in `dist/`, as the path it's served at. Wider than the
 * sitemap, which leaves out pages such as the 404 page.
 */
export function builtRoutes(): string[] {
  const files = readdirSync(DIST, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'));
  return files
    .map((f) => '/' + f.split(sep).join('/'))
    .map((f) => (f.endsWith('/index.html') ? f.slice(0, -'index.html'.length) : f))
    .sort();
}

export async function expectNoAxeViolations(page: Page): Promise<void> {
  // Let anything sliding or fading in finish first: half-way through, text is part transparent, and axe would judge
  // its contrast against what shows through. Only animations that are playing are waited for: endless ones never
  // finish, and nor does a paused one (a Scene holds its animations paused while it isn't playing). A few seconds
  // at most, in case something keeps going anyway.
  await page.evaluate(() =>
    Promise.race([
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().endTime !== Infinity)
          .map((a) => a.finished.catch(() => undefined)),
      ),
      new Promise((resolve) => setTimeout(resolve, 5_000)),
    ]),
  );
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  // The footer sticks to the bottom of the window (ADR 0017), so on load it can rest on top of whatever control the
  // page's length puts there, and axe then reports that control's target as too small. That's content scrolled under
  // a sticky bar (WCAG 2.4.11, covered by scroll-padding and keyboard.spec.ts), not a small target (WCAG 2.5.8), so
  // target size is judged with the footer in the page flow. Real target-size problems still fail.
  if (results.violations.some((v) => v.id === 'target-size')) {
    const style = await page.addStyleTag({ content: '.site-footer { position: static !important; }' });
    const recheck = await new AxeBuilder({ page }).withRules(['target-size']).analyze();
    await style.evaluate((el) => el.parentNode?.removeChild(el));
    results.violations = [...results.violations.filter((v) => v.id !== 'target-size'), ...recheck.violations];
  }
  const summary = results.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
  );
  expect(summary).toEqual([]);
}

export const LESSON = '/courses/docker/why-containers/';
/** A Lesson opens on "About this Lesson"; these go straight to its first Step and to its practise page. */
export const LESSON_STEP_1 = `${LESSON}#step-works-on-my-machine`;
export const LESSON_PRACTISE = `${LESSON}#step-practise`;
export const COURSE = '/courses/docker/';

/** Waits until the Astro island containing `selector` has hydrated (Astro removes `ssr` when done). */
export async function hydrated(page: Page, selector: string): Promise<void> {
  await page.locator(selector).first().scrollIntoViewIfNeeded();
  // Islands can take a while on a busy machine (many workers starting at once, Scenes rendering in software).
  await expect(page.locator(`astro-island:has(${selector})`).first()).not.toHaveAttribute('ssr', /.*/, {
    timeout: 15_000,
  });
}

/** Challenges show one at a time: picks one by its title (a substring of the button's name) and returns it once shown. */
export async function chooseChallenge(page: Page, title: string): Promise<Locator> {
  await page.getByRole('group', { name: 'Choose a Challenge' }).getByRole('button', { name: title }).click();
  const challenge = page.getByRole('region', { name: title });
  await expect(challenge).toBeVisible();
  return challenge;
}

/**
 * Waits until every Astro island the Learner can see has hydrated. Scrolls down the page first, because
 * islands such as Scenes only load when they come into view, then jumps back to the top. Islands in a
 * Step that isn't shown, or inside a closed disclosure such as a collapsed Try it yourself, load when
 * they're shown, so they're skipped.
 */
export async function hydrateAll(page: Page): Promise<void> {
  await page.evaluate(async () => {
    // On a wide screen a Lesson scrolls inside its own area, not the page.
    for (const scroller of [document.documentElement, document.querySelector('.lesson-layout')]) {
      if (!scroller || scroller.scrollHeight <= scroller.clientHeight) continue;
      for (let y = 0; y < scroller.scrollHeight; y += scroller.clientHeight / 2) {
        scroller.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
      scroller.scrollTo({ top: 0, behavior: 'instant' });
    }
  });
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          // Islands in a hidden Step or a closed disclosure load when they're shown, so skip those.
          const waiting = [...document.querySelectorAll('astro-island[ssr]')].filter(
            (el) => !el.closest('details:not([open])') && (el.firstElementChild?.checkVisibility() ?? false),
          );
          // Bring the next one into view, so its `client:visible` loader fires.
          waiting[0]?.firstElementChild?.scrollIntoView({ behavior: 'instant', block: 'center' });
          return waiting.length;
        }),
      { timeout: 20_000 },
    )
    .toBe(0);
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector('.lesson-layout')?.scrollTo({ top: 0, behavior: 'instant' });
  });
  await waitForStableLayout(page);
}

/** Waits until the page stops changing size (islands rendering, Scenes sizing their canvas, fonts). */
export async function waitForStableLayout(page: Page): Promise<void> {
  const size = () =>
    page.evaluate(() => {
      const sizes = [...document.querySelectorAll('main, main > *, main section')].map((el) =>
        Math.round(el.getBoundingClientRect().height),
      );
      return `${document.documentElement.scrollHeight}:${sizes.join(',')}`;
    });
  let previous = await size();
  for (let stable = 0, i = 0; stable < 3 && i < 40; i++) {
    await page.waitForTimeout(150);
    const current = await size();
    stable = current === previous ? stable + 1 : 0;
    previous = current;
  }
}

export const STEP_NAV = 'nav[aria-label="Lesson Steps"]';

export const COURSE_QUIZ = '/courses/docker/quiz/';

/** The id of every Lesson with a Question Pool in a Course, e.g. `docker/why-containers`. */
export function poolIds(course = 'docker'): string[] {
  return readdirSync(join(process.cwd(), 'src', 'content', 'questions', course))
    .filter((f) => f.endsWith('.yaml'))
    .map((f) => `${course}/${f.replace(/\.yaml$/, '')}`)
    .sort();
}

/**
 * How tests tell Questions apart: the prompt's first line, and the first line of its code block if it has one (many
 * Questions start "What does this print?" and differ only in their code).
 */
const promptKey = (firstLine: string, code = '') => `${firstLine.trim()}${code.trim() ? ` | ${code.trim()}` : ''}`;

/** The key (see `promptKey`) of the Question the Quiz is showing. */
export async function shownPromptKey(quiz: Locator): Promise<string> {
  const prompt = quiz.locator('.quiz-question__prompt');
  const firstLine = (await prompt.locator('p').first().textContent()) ?? '';
  const code = await prompt.locator('pre').evaluateAll((els) => els[0]?.textContent ?? '');
  return promptKey(firstLine, code.split('\n').find((l) => l.trim()) ?? '');
}

/**
 * Prompt (its key: see `promptKey`) → the correct Option, every Option and the Lesson it's from, from the real
 * Question Pools: one Lesson's (`docker/why-containers`), or every Lesson in `course` (Docker by
 * default) when no id is given (for the Course Quiz).
 */
export function correctAnswers(
  lessonId?: string,
  course = 'docker',
): Map<string, { correct: string; options: string[]; lesson: string }> {
  const plain = (s: string) => inlineText(parseInline(s)).trim();
  // An Option can be a whole code block: the page shows its code, without the fence.
  const optionText = (s: string) => /^```[^\n]*\n([\s\S]*?)\n```\s*$/.exec(s)?.[1]?.trim() ?? plain(s);
  const answers = new Map<string, { correct: string; options: string[]; lesson: string }>();
  for (const id of lessonId ? [lessonId] : poolIds(course)) {
    const source = readFileSync(join(process.cwd(), 'src', 'content', 'questions', `${id}.yaml`), 'utf8');
    const pool = parseYaml(source) as {
      questions: { prompt: string; options: { text: string; correct?: boolean }[] }[];
    };
    for (const q of pool.questions) {
      const lines = q.prompt.split('\n');
      const fence = lines.findIndex((l) => l.trim().startsWith('```'));
      const key = promptKey(plain(lines[0]!), fence >= 0 ? (lines.slice(fence + 1).find((l) => l.trim()) ?? '') : '');
      if (answers.has(key)) throw new Error(`Two Questions are both "${key}": tests can't tell them apart`);
      answers.set(key, {
        correct: optionText(q.options.find((o) => o.correct)!.text),
        options: q.options.map((o) => optionText(o.text)),
        lesson: id,
      });
    }
  }
  return answers;
}

/**
 * Answers the current Question by keyboard only: Tab into the radio group,
 * arrow to the wanted Option, Tab to "Check answer", press Enter.
 */
export async function answerByKeyboard(
  page: Page,
  quiz: Locator,
  wantCorrect: boolean,
  course = 'docker',
): Promise<void> {
  const answers = correctAnswers(undefined, course);
  const prompt = await shownPromptKey(quiz);
  const entry = answers.get(prompt);
  expect(entry, `prompt not in pool: ${prompt}`).toBeDefined();
  const labels = (await quiz.locator('.quiz-option .quiz-option__text').allTextContents()).map((t) =>
    t.replace(/^Option [A-D]: /, '').trim(),
  );
  const correctIndex = labels.findIndex((l) => l === entry!.correct);
  expect(correctIndex).toBeGreaterThanOrEqual(0);
  const target = wantCorrect ? correctIndex : (correctIndex + 1) % labels.length;
  // Focus is on the Question heading; Tab passes its 🔊 Read aloud button (where speech is supported)
  // and moves into the radio group (first Option, not yet checked).
  await page.keyboard.press('Tab');
  // evaluateAll, not evaluate: with no such button, evaluate would wait for one until the test timed out.
  if (
    await quiz
      .getByRole('button', { name: /^Read aloud: Question/ })
      .evaluateAll((els) => els.some((el) => el === document.activeElement))
  ) {
    await page.keyboard.press('Tab');
  }
  await expect(quiz.getByRole('radio').first()).toBeFocused();
  if (target === 0) await page.keyboard.press('Space');
  for (let i = 0; i < target; i++) await page.keyboard.press('ArrowDown');
  await expect(quiz.getByRole('radio').nth(target)).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(quiz.getByRole('button', { name: 'Check answer' })).toBeFocused();
  await page.keyboard.press('Enter');
}

export interface SpeechLog {
  spoken: string[];
  rates: number[];
  voices: (string | null)[];
  cancels: number;
  pauses: number;
  resumes: number;
}

/** Replaces speechSynthesis with a recorder, so tests can see what would be spoken. */
/**
 * Fakes the device's speech voice, and logs what it says. Unless `neural` is set, the fake device also
 * can't play generated sound, so it can't run the Piper voices (ADR 0016) and reads with its speech voice.
 */
export async function fakeSpeech(page: Page, autoEnd = false, { neural = false } = {}) {
  await page.addInitScript(
    ({ autoEnd, neural }) => {
      if (!neural) Object.defineProperty(window, 'AudioContext', { value: undefined, configurable: true });
      const log = {
        spoken: [] as string[],
        rates: [] as number[],
        voices: [] as (string | null)[],
        cancels: 0,
        pauses: 0,
        resumes: 0,
      };
      (window as unknown as { speechLog: typeof log }).speechLog = log;
      (window as unknown as { utterances: unknown[] }).utterances = [];
      class FakeUtterance {
        text: string;
        lang = '';
        rate = 1;
        pitch = 1;
        voice: { name: string } | null = null;
        onend: (() => void) | null = null;
        onerror: (() => void) | null = null;
        constructor(text: string) {
          this.text = text;
        }
      }
      Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: FakeUtterance, configurable: true });
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          speak: (u: FakeUtterance) => {
            (window as unknown as { utterances: FakeUtterance[] }).utterances.push(u);
            log.spoken.push(u.text);
            log.rates.push(u.rate);
            log.voices.push(u.voice?.name ?? null);
            // Optionally finish each sentence straight away, so the next one is spoken.
            if (autoEnd) setTimeout(() => u.onend?.(), 0);
          },
          cancel: () => (log.cancels += 1),
          pause: () => (log.pauses += 1),
          resume: () => (log.resumes += 1),
          getVoices: () => [
            { name: 'Samantha', lang: 'en-US', localService: true },
            { name: 'Daniel', lang: 'en-GB', localService: true },
            { name: 'Amélie', lang: 'fr-CA', localService: true },
          ],
          addEventListener: () => {},
          removeEventListener: () => {},
        },
      });
    },
    { autoEnd, neural },
  );
}

export const speechLog = (page: Page) => page.evaluate(() => (window as unknown as { speechLog: SpeechLog }).speechLog);

/** Stores Learning Preferences (and other settings) once, before the first page of a test loads. */
export async function seedPreferences(page: Page, preferences: Record<string, unknown>): Promise<void> {
  await page.addInitScript((preferences) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem(
      'learn:progress',
      JSON.stringify({ version: 2, preferences: { welcomeSeen: true, ...preferences } }),
    );
  }, preferences);
}

export const CHEATSHEET = '/courses/docker/cheatsheets/docker-cli-essentials/';

/** Finishes the sentence being spoken by the fake speech, so the next one starts. */
export const finishSentence = (page: Page) =>
  page.evaluate(() => (window as unknown as { utterances: { onend?: () => void }[] }).utterances.at(-1)?.onend?.());

/** The text currently highlighted by Read Aloud (#49), or '' when nothing is. */
export const highlighted = (page: Page) =>
  page.evaluate(() => {
    const h = (CSS as unknown as { highlights: Map<string, Iterable<Range>> }).highlights.get('read-aloud');
    return h ? [...h].map((r) => r.toString()).join(' ') : '';
  });
