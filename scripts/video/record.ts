import type { Browser, Locator, Page } from '@playwright/test';
import type {
  ChallengeData,
  CourseVideoScriptData,
  LabData,
  ScenarioChallengeData,
  VideoScriptData,
} from '../../src/lib/content/schemas.ts';
import { bestPath } from '../../src/lib/challenge/best-path.ts';
import { KEY_POINTS, VOICE_CREDIT } from '../../src/lib/video/settings.ts';
import { OVERVIEW_STEP, PRACTISE_STEP } from '../../src/lib/lesson/step-store.ts';
import { courseTranscriptOf, transcriptOf } from '../../src/lib/video/transcript.ts';
import { FPS, Film } from './film.ts';
import type { Voice } from './voice.ts';

/** 960×540 drawn at 2× is 1080p, with text large enough to read on a phone. */
const VIEWPORT = { width: 960, height: 540 };
const SCALE = 2;
/** Frames each typed character is shown for: about 12 characters a second. */
const TYPING_FRAMES = 2;
const SCROLL_FRAMES = 12;
/** Frames each picture lasts while long output scrolls past. */
const OUTPUT_FRAMES = 2;

/** Hides what a viewer can't use, and marks the block being talked about. */
const VIDEO_STYLES = `
  .site-header, .site-footer, .lesson-controls, .lesson-menu, .breadcrumbs, .video, .read-aloud,
  .terminal-lab__header, .terminal-lab__actions, .copy-button, body:not([data-video-clip]) .overview__clip,
  .scene-clip__controls { display: none !important; }
  .lesson-layout { display: block !important; }
  html { scroll-behavior: auto !important; scrollbar-width: none; }
  body { padding-bottom: 24rem; }
  /* The Lab fills the picture: its guide, then a terminal in whatever room is left. */
  .terminal-lab { box-sizing: border-box; display: flex; flex-direction: column; height: calc(100vh - 16px);
    margin: 0 0 4rem !important; padding: 12px !important; }
  .terminal-lab__task { flex: none; margin-top: 0 !important; }
  .terminal { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .terminal__screen { flex: 1; min-height: 0 !important; max-height: none !important; }
  /* The 3D clip fills the picture, with its caption underneath. */
  [data-video-clip] :is(.lesson-layout__main > .page-header, .overview__header, .overview__text) { display: none !important; }
  .scene-clip { box-sizing: border-box; display: flex; flex-direction: column; height: calc(100vh - 16px);
    max-width: none !important; margin: 0 !important; }
  .scene-clip__screen { flex: 1; min-height: 0; width: 100%; max-height: none !important; aspect-ratio: auto !important; }
  .scene-clip__caption { flex: none; }
  /* Challenges are only introduced: no Quiz, and not Connect's second column, which can be in the answers' order. */
  .connect-column ~ .connect-column, .connect-summary__title, .connect-summary__empty { display: none !important; }
  .step--practise > :not([data-lesson-challenges]), .challenge__actions { display: none !important; }
  .step__title, .overview__title { outline: none !important; }
  *, ::before, ::after { animation: none !important; transition: none !important; caret-color: transparent !important; }
  [data-video-mark] { outline: 4px solid var(--accent); outline-offset: 8px; border-radius: 4px; }
`;

export interface LessonToRecord {
  id: string;
  title: string;
  description: string;
  courseTitle: string;
  steps: { id: string; title: string }[];
  labs: LabData[];
  challenges: ChallengeData[];
  script: VideoScriptData;
}

export interface CourseToRecord {
  id: string;
  title: string;
  script: CourseVideoScriptData;
}

export interface Studio {
  browser: Browser;
  site: string;
  voice: Voice;
  pronunciation: Readonly<Record<string, string>>;
}

/** Records a Lesson's video. Without a folder for its pictures, it only checks that the script works on the site. */
export async function recordLesson(studio: Studio, lesson: LessonToRecord, dir?: string): Promise<Film> {
  const { script, id } = lesson;
  // The transcript's headings are the chapters, so the two always agree.
  const headings = transcriptOf(script, { ...lesson, clip: [] }).map((s) => s.heading);
  const image = `/og/lessons/${id}.png`;
  return recordFilm(studio, { id, image, headings, script, closing: closingCard(lesson) }, dir, async (page, film) => {
    for (const [i, scene] of script.scenes.entries()) {
      film.chapter(headings[i + 1]!);
      if ('page' in scene) await recordPage(page, film, scene, lesson.steps.at(-1)!.id);
      else if ('clip' in scene) await recordClip(page, film);
      else if ('challenge' in scene) {
        await recordChallenge(page, film, scene, lesson.challenges);
      } else
        await recordLab(
          page,
          film,
          scene,
          lesson.labs.find((l) => l.id === scene.lab)!,
        );
    }
  });
}

/** Records a Course overview video, which shows the Course page. */
export function recordCourse(studio: Studio, course: CourseToRecord, dir?: string): Promise<Film> {
  const { script, id, title } = course;
  const headings = courseTranscriptOf(script, title).map((s) => s.heading);
  const closing = closingCard({ title, courseTitle: 'Course' });
  return recordFilm(studio, { id, image: `/og/${id}.png`, headings, script, closing }, dir, async (page, film) => {
    await page.waitForLoadState('networkidle');
    film.chapter(headings[1]!);
    await recordCues(page, film, script.cues, 'Course');
  });
}

interface Outline {
  /** Its page: `<course>` or `<course>/<lesson>`. */
  id: string;
  /** The title card's picture. */
  image: string;
  headings: readonly string[];
  script: Pick<VideoScriptData, 'opening' | 'closing' | 'pronunciation'>;
  /** The closing card. */
  closing: string;
}

/** The title card, whatever `middle` shows of the page, then the closing card. */
async function recordFilm(
  { browser, site, voice, pronunciation }: Studio,
  { id, image, headings, script, closing }: Outline,
  dir: string | undefined,
  middle: (page: Page, film: Film) => Promise<void>,
): Promise<Film> {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: SCALE,
    colorScheme: 'light',
    reducedMotion: 'reduce',
    locale: 'en-GB',
  });
  // A first visit, but with the welcome screen already seen. Only this site is asked for anything.
  await context.addInitScript(() =>
    localStorage.setItem('learn:progress', JSON.stringify({ version: 2, preferences: { welcomeSeen: true } })),
  );
  await context.route(
    (url) => url.origin !== site,
    (route) => route.abort(),
  );
  try {
    const page = await context.newPage();
    const film = await Film.start(page, voice, { ...pronunciation, ...script.pronunciation }, dir);

    film.chapter(headings[0]!);
    await page.setContent(titleCard(`${site}${image}`));
    await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
    await film.say(script.opening);

    await page.goto(`${site}/courses/${id}/`);
    await dress(page);
    await middle(page, film);

    film.chapter(headings.at(-1)!);
    await page.setContent(closing);
    await film.say(script.closing);
    await film.holdUntil(film.time + 2);
    return film;
  } finally {
    await context.close();
  }
}

/** Gets a page of the site ready to be recorded. */
async function dress(page: Page): Promise<void> {
  await page.addStyleTag({ content: VIDEO_STYLES });
  if ((await page.locator('.lesson__steps').count()) > 0) await page.locator('.lesson__steps[data-enhanced]').waitFor();
}

type PageScene = Extract<VideoScriptData['scenes'][number], { page: string }>;
type ChallengeScene = Extract<VideoScriptData['scenes'][number], { challenge: string }>;
type LabScene = Extract<VideoScriptData['scenes'][number], { lab: string }>;

/** Shows one of the Lesson's pages from its top, as the Lesson menu's links do. */
async function openPage(page: Page, id: string): Promise<void> {
  await page.evaluate((hash) => (location.hash = hash), `#step-${id}`);
  await page.locator(`[data-step="${id}"][data-current]`).waitFor();
  await page.evaluate(async () => {
    document.querySelectorAll('[data-video-mark]').forEach((el) => el.removeAttribute('data-video-mark'));
    (document.activeElement as HTMLElement | null)?.blur();
    // After the page's own scrolling, which waits for the next frame.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    window.scrollTo(0, 0);
  });
}

async function recordPage(page: Page, film: Film, scene: PageScene, lastStep: string): Promise<void> {
  // The Key Points are shown with the last Step.
  const keyPoints = scene.page === KEY_POINTS;
  await openPage(page, keyPoints ? lastStep : scene.page);
  // Opening a page starts at its title; the Overview keeps the Lesson's own heading above it.
  if (scene.page !== OVERVIEW_STEP.id) {
    const start = page.locator(keyPoints ? '.key-points' : `#step-${scene.page}-title`);
    await start.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 32));
  }
  await recordCues(page, film, scene.cues, scene.page);
}

async function recordCues(page: Page, film: Film, cues: PageScene['cues'], name: string): Promise<void> {
  for (const cue of cues) {
    await film.say(cue.say, async () => {
      if (cue.show === undefined) return;
      const target = await mark(page, cue.show);
      if (target === null) throw new Error(`"${cue.show}" isn't on the page "${name}"`);
      await scrollTo(page, film, target);
    });
  }
}

/** Marks the block holding some text, and says where to scroll for it: null if no block has it. */
function mark(page: Page, text: string): Promise<number | null> {
  return page.evaluate((text) => {
    const plain = (s: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();
    document.querySelectorAll('[data-video-mark]').forEach((el) => el.removeAttribute('data-video-mark'));
    const block = [...document.querySelectorAll<HTMLElement>('main :is(p, li, pre, tr, h2, h3)')].find(
      (el) => el.checkVisibility() && plain(el.textContent).includes(text),
    );
    if (!block) return null;
    // A code block clips anything drawn round its lines, so mark the whole figure, caption and all.
    const marked = block.closest<HTMLElement>('figure') ?? block;
    marked.setAttribute('data-video-mark', '');
    const { top, bottom, height } = marked.getBoundingClientRect();
    const margin = 48;
    if (top >= margin && bottom <= innerHeight - margin) return scrollY;
    // Centred, or from its top when it's taller than the picture.
    return Math.max(0, scrollY + top - Math.max(margin, (innerHeight - height) / 2));
  }, text);
}

/** Shows each shot of the Lesson's 3D clip, while the narrator reads its caption. */
async function recordClip(page: Page, film: Film): Promise<void> {
  await page.evaluate(() => document.body.setAttribute('data-video-clip', ''));
  await openPage(page, OVERVIEW_STEP.id);
  const clip = page.locator('.overview__clip .scene-clip');
  await clip.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 8));
  await page.locator('.scene-clip[data-status="ready"] canvas').waitFor({ timeout: 30_000 });
  for (const [i, shot] of (await clip.locator('.scene-clip__dot').all()).entries()) {
    // The controls are hidden from the picture, so press them from the page.
    await shot.evaluate((el) => (el as HTMLElement).click());
    await clip.locator(`.scene-clip__progress li:nth-child(${i + 1}) [aria-current]`).waitFor({ state: 'attached' });
    // The model is drawn on the browser's own clock: give it time to settle.
    if (film.taking) await page.waitForTimeout(1500);
    await film.say(((await clip.locator('.scene-clip__caption').textContent()) ?? '').trim());
  }
  // The model would be drawn, slowly, for as long as the page is open. A fresh page doesn't start it.
  await page.reload();
  await dress(page);
}

/** Shows a Challenge as it is before anyone has tried it. */
async function recordChallenge(
  page: Page,
  film: Film,
  scene: ChallengeScene,
  challenges: readonly ChallengeData[],
): Promise<void> {
  await openPage(page, PRACTISE_STEP.id);
  // Challenges load once they're in view, and a cost notice above them can fill the screen.
  await page.locator('.challenges').evaluate((el) => el.scrollIntoView());
  await page.locator('astro-island:not([ssr]) > .challenges').waitFor();
  const index = challenges.findIndex((c) => c.id === scene.challenge);
  if (challenges.length > 1) {
    const button = page.locator('.challenge-picker__button').nth(index);
    await button.click();
    await button.evaluate((el) => el.blur());
  }
  const challenge = page.locator('.challenges__item').nth(index);
  await challenge.waitFor();
  await challenge.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 16));
  await film.say(scene.say);
  const played = challenges[index];
  if (scene.walkthrough && played?.type === 'scenario') {
    await recordScenario(page, film, scene.walkthrough, challenge, played);
  }
}

/** Plays a Scenario along its best path, choosing each Option as the narrator finishes describing it. */
async function recordScenario(
  page: Page,
  film: Film,
  { choices, ending }: NonNullable<ChallengeScene['walkthrough']>,
  challenge: Locator,
  scenario: ScenarioChallengeData,
): Promise<void> {
  const path = bestPath(scenario);
  const click = (el: Element) => (el as HTMLElement).click();
  // The buttons are hidden from the picture, so press them from the page.
  const press = (name: string) => challenge.locator('button', { hasText: name }).evaluate(click);
  /** Brings the newest thing said to the top of the picture. */
  const latest = challenge.locator('.scenario__line').last();
  const frame = async () =>
    scrollTo(page, film, await latest.evaluate((el) => scrollY + el.getBoundingClientRect().top - 16));
  for (const [i, { before, after }] of choices.entries()) {
    const best = path[i]!;
    await frame();
    await film.say(before, async (end) => {
      await film.holdUntil(end - 2);
      await challenge.getByRole('radio', { name: best.text, exact: true }).evaluate(click);
    });
    await press('Confirm');
    await challenge.locator('.scenario__feedback[data-grade="best"]').nth(i).waitFor({ timeout: 5000 });
    await frame();
    await film.say(after);
    await press('Continue');
  }
  await challenge.locator('.scenario__ending[data-outcome="good"]').waitFor({ timeout: 5000 });
  await frame();
  await film.say(ending);
}

/** Scrolls smoothly, a picture at a time. */
async function scrollTo(page: Page, film: Film, target: number): Promise<void> {
  const from = await page.evaluate(() => scrollY);
  if (Math.abs(target - from) < 2) return;
  for (let i = 1; i <= SCROLL_FRAMES; i++) {
    const eased = (1 - Math.cos((Math.PI * i) / SCROLL_FRAMES)) / 2;
    await page.evaluate((y) => window.scrollTo(0, y), from + (target - from) * eased);
    await film.shoot();
  }
}

/** Types each of a Lab's commands into the practice terminal, pressing Enter as the narrator finishes describing it. */
async function recordLab(page: Page, film: Film, scene: LabScene, lab: LabData): Promise<void> {
  const terminal = page.locator(`[data-terminal-lab="${scene.lab}"]`);
  const step = await terminal.evaluate((el) => el.closest<HTMLElement>('[data-step]')!.dataset['step']!);
  await openPage(page, step);
  await terminal.scrollIntoViewIfNeeded();
  await page.locator(`astro-island:not([ssr]):has([data-terminal-lab="${scene.lab}"])`).waitFor();
  const frame = () => terminal.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 8));
  await frame();
  await film.say(scene.intro);
  const input = terminal.locator('.terminal__input');
  const screen = terminal.locator('.terminal__screen');
  for (const [i, narration] of scene.steps.entries()) {
    const command = lab.steps[i]!.accept[0]!;
    await screen.evaluate((el) => (el.scrollTop = el.scrollHeight));
    const line = await input.boundingBox();
    if (!line || line.y < 0 || line.y + line.height > VIEWPORT.height) {
      throw new Error(`Lab "${scene.lab}", Step ${i + 1}: the command line isn't in the picture`);
    }
    await film.say(narration.before, async (end) => {
      await film.holdUntil(end - (command.length * TYPING_FRAMES) / FPS);
      await input.focus();
      for (const character of command) {
        await page.keyboard.type(character);
        await film.shoot(TYPING_FRAMES);
      }
    });
    await page.keyboard.press('Enter');
    // The practice terminal must have accepted it, or the video would show a mistake.
    await terminal.locator(`[role="progressbar"][aria-valuenow="${i + 1}"]`).waitFor({ timeout: 5000 });
    await frame();
    // Long output starts at its command, not its end, so what's being explained is on screen.
    await screen.evaluate((screen) => {
      screen.scrollTop = screen.scrollHeight;
      const command = [...screen.querySelectorAll('.terminal__line')].at(-1);
      const above = command ? command.getBoundingClientRect().top - screen.getBoundingClientRect().top - 12 : 0;
      if (above < 0) screen.scrollTop += above;
    });
    await film.say(narration.after, (end) => scrollOutput(screen, film, end));
  }
}

/** Scrolls down output that's too long for the terminal, in the middle of its explanation, so all of it is seen. */
async function scrollOutput(screen: Locator, film: Film, end: number): Promise<void> {
  const { from, to } = await screen.evaluate((el) => ({ from: el.scrollTop, to: el.scrollHeight - el.clientHeight }));
  if (to - from < 2) return;
  const length = end - film.time;
  await film.holdUntil(film.time + length * 0.35);
  const pictures = Math.max(1, Math.round((length * 0.4 * FPS) / OUTPUT_FRAMES));
  for (let i = 1; i <= pictures; i++) {
    await screen.evaluate((el, y) => (el.scrollTop = y), from + ((to - from) * i) / pictures);
    await film.shoot(OUTPUT_FRAMES);
  }
}

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const card = (body: string) =>
  `<!doctype html><html lang="en-GB"><meta charset="utf-8"><style>
    body { margin: 0; height: 100vh; background: #1b1630; color: #fff; font: 22px/1.5 system-ui, sans-serif; }
    img { width: 100%; height: 100%; object-fit: cover; display: block; }
    main { box-sizing: border-box; height: 100%; padding: 48px 64px; display: flex; flex-direction: column; justify-content: center; }
    h1 { margin: 0 0 8px; font-size: 52px; } p { margin: 0 0 20px; } .site { color: #ffc93c; font-weight: 700; font-size: 28px; }
    small { font-size: 16px; color: #d9d2f5; }
  </style><body>${body}</body></html>`;

export const titleCard = (image: string) => card(`<img src="${escapeHtml(image)}" alt="">`);

const closingCard = (lesson: Pick<LessonToRecord, 'title' | 'courseTitle'>) =>
  card(`<main><h1>${escapeHtml(lesson.title)}</h1><p>${escapeHtml(lesson.courseTitle)} · Learn</p>
    <p class="site">learn.adrianeyre.co.uk</p>
    <p><small>${credits().map(escapeHtml).join('<br>')}</small></p></main>`);

/** The credits every video carries: the voice's (its licence requires it) and the content's own. */
export const credits = () => [
  `${VOICE_CREDIT.text} (${VOICE_CREDIT.source}), ${VOICE_CREDIT.licence.name} (${VOICE_CREDIT.licence.url}).`,
  'Course content © Adrian Eyre, CC BY-NC-SA 4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/).',
];
