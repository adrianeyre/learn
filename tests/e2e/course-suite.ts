import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { expect, test } from './fixtures';
import { countPdfPages, pdfFeatures } from '../../src/lib/cheatsheet/pdf';
import {
  answerByKeyboard,
  builtRoutes,
  correctAnswers,
  expectNoAxeViolations,
  hydrated,
  poolIds,
  shownPromptKey,
  sitemapPaths,
} from './helpers';
import { tabTo } from './keyboard';

/**
 * The same checks for every Course's content: its page and Overview, every Lesson's Overview, clip fallback,
 * teach-first order and Terminal Labs (each run to the end), the Course Quiz across every Lesson pool, and its
 * Cheatsheet PDFs.
 */

export interface CourseFile {
  subject: string;
  title: string;
  topicTags: string[];
  lessons: string[];
  cheatsheets: string[];
  released: boolean;
  upcoming?: { lessons?: string[]; cheatsheets?: string[] };
}

export const readCourse = (id: string) =>
  parseYaml(readFileSync(join(process.cwd(), 'src', 'content', 'courses', `${id}.yaml`), 'utf8')) as CourseFile;

/** A Subject's file in `src/content/subjects`. */
const readSubject = (id: string) =>
  parseYaml(readFileSync(join(process.cwd(), 'src', 'content', 'subjects', `${id}.yaml`), 'utf8')) as {
    title: string;
    terminalLabs?: 'required' | 'optional';
    scenarios?: 'required' | 'optional';
  };

/** Whether a Lesson has a "How it fits together" clip: a Scene with the id `<course>-<lesson>`. */
const hasScene = (course: string, lesson: string) =>
  existsSync(join(process.cwd(), 'src', 'scenes', course, `${lesson}.meta.ts`));

/** Whether the Course's pages are in this build: true for released Courses, and for a local preview build. */
export const isBuilt = (id: string) => builtRoutes().includes(`/courses/${id}/`);

/** Technical Courses that have Scenes only in the Lessons their PRD section lists (PRD §10.51–§10.55). */
const SCENES_ONLY_WHERE_LISTED = new Set([
  'how-llms-work',
  'building-with-llms',
  'retrieval-augmented-generation',
  'ai-agents-and-tool-use',
  'langgraph',
]);

export function courseContentSuite(id: string): void {
  const course = readCourse(id);
  const complete = !course.upcoming?.lessons?.length && !course.upcoming?.cheatsheets?.length;
  const subjectFile = readSubject(course.subject);
  const subject = subjectFile.title;
  // ADR 0019: technical Subjects need a Terminal Lab in every Lesson; Leadership & Management needs a Scenario.
  const labsRequired = (subjectFile.terminalLabs ?? 'required') === 'required';
  const scenarioRequired = subjectFile.scenarios === 'required';

  test.describe(`${course.title} Course content`, () => {
    // An unreleased Course isn't built, so its pages can only be checked in a preview build.
    test.skip(() => !isBuilt(id), `${course.title} is not released, so its pages are not built`);

    test(`is under ${subject}, with all its Lessons and Cheatsheets`, async ({ page }) => {
      await page.goto('/');
      // The home page shows one Subject at a time, in tabs.
      await page.getByRole('tab', { name: new RegExp(`^${subject.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) }).click();
      const section = page.getByRole('tabpanel', { name: subject, exact: true });
      await expect(section.getByRole('link', { name: course.title, exact: true }).first()).toBeVisible();

      await page.goto(`/courses/${id}/`);
      await expect(page.getByRole('heading', { level: 1, name: course.title })).toBeVisible();
      await expect(page.getByRole('region', { name: 'About this Course' })).toBeVisible();
      // Exact, so a short Topic Tag such as "Change" isn't matched inside a title like "Leading Through Change".
      for (const tag of course.topicTags) await expect(page.getByText(tag, { exact: true }).first()).toBeVisible();
      // Complete: nothing is "Coming soon".
      if (complete) await expect(page.getByRole('heading', { name: 'Coming soon' })).toHaveCount(0);
      for (const lesson of course.lessons) {
        await expect(page.locator(`a[href="/courses/${id}/${lesson}/"]`).first()).toBeVisible();
      }
      for (const sheet of course.cheatsheets) {
        await expect(page.locator(`a[href="/courses/${id}/cheatsheets/${sheet}/"]`).first()).toBeVisible();
      }
      const og = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(og).toBe(`https://learn.adrianeyre.co.uk/og/${id}.png`);
      await expectNoAxeViolations(page);
    });

    for (const lesson of course.lessons) {
      test(`${lesson}: teaches first (Overview, Steps, then Challenges and Quiz), and every Terminal Lab runs to the end${scenarioRequired ? ' or the Scenario is there' : ''}`, async ({
        page,
      }) => {
        test.slow();
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        // No WebGL here: the clip shows its picture and captions, which keeps this test quick and checks the fallback.
        await page.addInitScript(() => {
          HTMLCanvasElement.prototype.getContext = () => null;
        });
        await page.goto(`/courses/${id}/${lesson}/`);
        const overview = page.getByRole('region', { name: 'About this Lesson' });
        await expect(overview).toBeVisible();
        expect(await overview.locator('.overview__text > p').count()).toBeGreaterThanOrEqual(2);
        const clip = overview.locator('[data-scene]');
        // Technical Lessons each have a Scene, except in Courses whose PRD section names the only Lessons with one.
        if ((labsRequired && !SCENES_ONLY_WHERE_LISTED.has(id)) || hasScene(id, lesson)) {
          await clip.scrollIntoViewIfNeeded();
          await expect(clip).toHaveAttribute('data-status', 'unsupported');
          await expect(clip.locator('.scene-clip__shots li').first()).not.toBeEmpty();
        } else {
          // Most people-skills Lessons have no Scene, nor do the AI Courses' unlisted ones: no empty clip is left behind.
          await expect(clip).toHaveCount(0);
        }
        if (!labsRequired) {
          // Without Terminal Labs, the Overview talks about the Scenario, not a Lab.
          await expect(overview).not.toContainText('Terminal Lab');
        }

        // The page teaches before it tests: About this Lesson, then the Steps, then the practise page with the
        // Challenges and the Quiz, which wait there until the Learner gets to it.
        const inOrder = await page.evaluate(() => {
          const els = [
            '.overview',
            '[data-step]:not([data-overview]):not([data-practise])',
            '[data-lesson-challenges]',
            '#lesson-quiz-title',
          ].map((selector) => document.querySelector(selector)!);
          return els.every(
            (el, i) => i === 0 || Boolean(els[i - 1]!.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING),
          );
        });
        expect(inOrder).toBe(true);
        await expect(page.locator('[data-lesson-challenges]')).toBeHidden();

        await hydrated(page, 'nav[aria-label="Lesson Steps"]');
        const labIds = await page
          .locator('[data-step]:has(.terminal-lab)')
          .evaluateAll((els) => els.map((el) => el.getAttribute('data-step') ?? ''));
        if (labsRequired) expect(labIds.length).toBeGreaterThan(0);
        if (scenarioRequired) {
          // A Scenario takes the Terminal Lab's place: exactly one, on the Practise page.
          await expect(page.locator('[data-lesson-challenges] [data-challenge-type="scenario"]')).toHaveCount(1);
          await expect(page.locator('.terminal-lab')).toHaveCount(0);
        }
        for (const step of labIds) {
          await page.goto(`/courses/${id}/${lesson}/#step-${step}`);
          await hydrated(page, 'nav[aria-label="Lesson Steps"]');
          const labs = page.locator(`#step-${step} .terminal-lab`);
          await expect(labs.first()).toBeVisible();
          for (const [n, lab] of (await labs.all()).entries()) {
            await lab.scrollIntoViewIfNeeded();
            await expect(page.locator(`#step-${step} astro-island:has(.terminal-lab)`).nth(n)).not.toHaveAttribute(
              'ssr',
              /.*/,
              { timeout: 15_000 },
            );
            const total = Number(/of (\d+)/.exec((await lab.locator('.terminal-lab__step').textContent()) ?? '')?.[1]);
            expect(total).toBeGreaterThanOrEqual(3);
            const input = lab.getByRole('textbox');
            for (let i = 0; i < total; i++) {
              // The guide comes first: every Lab Step explains its command before asking for it.
              await expect(lab.locator('.terminal-lab__guide')).not.toBeEmpty();
              await lab.getByRole('button', { name: 'Show me' }).click();
              await input.press('Enter');
            }
            await expect(lab.locator('.terminal-lab__task')).toContainText('Lab complete!');
            await expect(lab.locator('.terminal__note--error')).toHaveCount(0);
          }
        }
        expect(errors).toEqual([]);
      });
    }

    test('the Course Quiz draws 15 Questions from across every Lesson pool', async ({ page }) => {
      test.slow();
      const lessons = poolIds(id);
      expect(lessons).toEqual(course.lessons.map((l) => `${id}/${l}`).sort());
      await page.goto(`/courses/${id}/quiz/`);
      const quiz = page.locator('.quiz');
      await hydrated(page, '.quiz');
      await tabTo(page, quiz.getByRole('button', { name: `Start the ${course.title} Course Quiz` }));
      await page.keyboard.press('Enter');

      const answers = correctAnswers(undefined, id);
      const drawnFrom = new Map<string, number>();
      for (let n = 1; n <= 15; n++) {
        await expect(quiz.getByRole('heading', { name: `Question ${n} of 15` })).toBeFocused();
        const prompt = await shownPromptKey(quiz);
        const lesson = answers.get(prompt)?.lesson;
        expect(lesson, `prompt not in any ${course.title} pool: ${prompt}`).toBeDefined();
        drawnFrom.set(lesson!, (drawnFrom.get(lesson!) ?? 0) + 1);
        await answerByKeyboard(page, quiz, true, id);
        await page.keyboard.press('Enter');
      }
      // 15 Questions, at least one per Lesson where possible (ADR 0007): every Lesson is drawn from, or 15 different
      // ones if the Course has more.
      if (lessons.length <= 15) expect([...drawnFrom.keys()].sort()).toEqual(lessons);
      else expect(drawnFrom.size).toBe(15);
      await expect(quiz.getByRole('heading', { name: /Passed!/ })).toBeFocused();
      await expectNoAxeViolations(page);
    });

    for (const sheet of course.cheatsheets) {
      test(`${sheet}: a tagged A4 PDF of at most 2 pages, and images with alt text`, async ({ page, request }) => {
        const response = await request.get(`/courses/${id}/cheatsheets/${sheet}.pdf`);
        expect(response.ok()).toBe(true);
        const pdf = new Uint8Array(await response.body());
        expect(countPdfPages(pdf)).toBeGreaterThanOrEqual(1);
        expect(countPdfPages(pdf)).toBeLessThanOrEqual(2);
        expect(pdfFeatures(pdf)).toEqual({ tagged: true, outline: true, lang: 'en-GB' });

        await page.goto(`/courses/${id}/cheatsheets/${sheet}/`);
        await expect(page.getByText(/Last verified/i).first()).toBeVisible();
        // Any picture on a Cheatsheet needs real alt text.
        const images = page.locator('main img');
        for (const alt of await images.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('alt') ?? ''))) {
          expect(alt.length).toBeGreaterThan(20);
        }
        await expectNoAxeViolations(page);
      });
    }
  });
}

/** An unreleased Course leaves no trace in the build: no pages, no OG image, no link. */
export function hiddenCourseSuite(id: string): void {
  const course = readCourse(id);
  test.describe(`${course.title} Course while unreleased`, () => {
    test.skip(() => isBuilt(id), `${course.title} is in this build (released, or a preview build)`);

    test('stays hidden until every Lesson and Cheatsheet is written', async ({ page, request }) => {
      expect(course.released).toBe(false);
      expect(sitemapPaths().some((p) => p.startsWith(`/courses/${id}`))).toBe(false);
      expect(builtRoutes().some((p) => p.startsWith(`/courses/${id}`))).toBe(false);
      expect((await request.get(`/courses/${id}/`)).status()).toBe(404);
      expect((await request.get(`/og/${id}.png`)).status()).toBe(404);
      await page.goto('/');
      await expect(page.getByRole('link', { name: course.title, exact: true })).toHaveCount(0);
    });
  });
}
