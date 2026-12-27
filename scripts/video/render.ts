import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import type { Browser } from '@playwright/test';
import { parse as parseYaml } from 'yaml';
import { courseSchema, labFileSchema, pronunciationSchema, videoScriptSchema } from '../../src/lib/content/schemas.ts';
import { describeVideo, toSrt } from '../../src/lib/video/narration.ts';
import type { Caption, Chapter } from '../../src/lib/video/narration.ts';
import { PILOT, VIDEO_VOICE } from '../../src/lib/video/settings.ts';
import { run } from './film.ts';
import { credits, recordLesson, titleCard } from './record.ts';
import type { LessonToRecord } from './record.ts';
import { loadVoice } from './voice.ts';

/**
 * Renders the narrated video of a Lesson, or of a whole Course (docs/videos.md, ADR 0025):
 *
 *   pnpm video git/branches     one Lesson
 *   pnpm video git              every Lesson of the Course that has a script, and all of them joined together
 *
 * Writes to the git-ignored `video-output/`: the 1080p .mp4, its .srt subtitles, the .jpg thumbnail and the .txt
 * description for YouTube. `--no-build` records the site already in `dist/` instead of building it first.
 */

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CONTENT = join(ROOT, 'src', 'content');
const OUTPUT = join(ROOT, 'video-output');
const SITE = 'https://learn.adrianeyre.co.uk';

const readYaml = async (...path: string[]): Promise<unknown> =>
  parseYaml(await readFile(join(CONTENT, ...path), 'utf8'));
const scriptFile = (id: string) => join('videos', `${id}.yaml`);

interface Rendered {
  file: string;
  title: string;
  captions: Caption[];
  chapters: Chapter[];
}

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { 'no-build': { type: 'boolean', default: false } },
  });
  const target = positionals[0] ?? '';
  if (positionals.length !== 1 || !new RegExp(`^${SLUG}(/${SLUG})?$`).test(target)) {
    throw new Error('Usage: pnpm video <course>[/<lesson>] [--no-build], e.g. pnpm video git/branches');
  }
  const [courseId = '', lessonSlug] = target.split('/');
  if (!existsSync(join(CONTENT, 'courses', `${courseId}.yaml`))) throw new Error(`There is no Course "${courseId}"`);
  const course = courseSchema.parse(await readYaml('courses', `${courseId}.yaml`));
  if (lessonSlug && !course.lessons.includes(lessonSlug)) throw new Error(`There is no Lesson "${target}"`);

  const wanted = (lessonSlug ? [lessonSlug] : course.lessons).map((l) => `${courseId}/${l}`);
  const ids = wanted.filter((id) => existsSync(join(CONTENT, scriptFile(id))));
  const missing = wanted.filter((id) => !ids.includes(id));
  if (ids.length === 0) throw new Error(`No narration script yet: write src/content/${scriptFile(wanted[0]!)}`);
  if (missing.length > 0) console.warn(`Left out, as they have no narration script: ${missing.join(', ')}`);
  await checkPilot(ids);
  await Promise.all([run('ffmpeg', ['-version']), run('ffprobe', ['-version'])]);

  if (!values['no-build']) {
    console.log('Building the site…');
    await run('pnpm', ['build']);
  }
  if (!existsSync(join(ROOT, 'dist', 'index.html'))) throw new Error('There is no dist/: run without --no-build');

  const pronunciation = pronunciationSchema.parse(await readYaml('videos', '_pronunciation.yaml'));
  const voice = await loadVoice(VIDEO_VOICE, join(OUTPUT, '.cache'));
  const server = await preview();
  try {
    const browser = await chromium.launch();
    try {
      const rendered: Rendered[] = [];
      for (const id of ids) {
        const lesson = await readLesson(browser, server.url, id, course.title);
        console.log(`Recording ${id}…`);
        const pictures = join(OUTPUT, '.pictures', id);
        const film = await recordLesson(browser, server.url, lesson, voice, pronunciation, pictures);
        console.log(`Joining ${film.time.toFixed(0)} seconds of sound and pictures…`);
        const file = join(OUTPUT, id);
        await mkdir(join(OUTPUT, courseId), { recursive: true });
        await film.save(`${file}.part.mp4`);
        await rename(`${file}.part.mp4`, `${file}.mp4`);
        await rm(pictures, { recursive: true });
        await thumbnail(browser, `${server.url}/og/lessons/${id}.png`, `${file}.jpg`);
        const { captions, chapters } = film;
        await writeText(file, captions, chapters, film.time, lesson.description, `${SITE}/courses/${id}/`);
        rendered.push({ file: `${file}.mp4`, title: lesson.title, captions, chapters });
      }
      if (!lessonSlug) {
        const file = join(OUTPUT, courseId);
        await joinCourse(rendered, file, course.summary, `${SITE}/courses/${courseId}/`);
        await thumbnail(browser, `${server.url}/og/${courseId}.png`, `${file}.jpg`);
      }
    } finally {
      await browser.close();
    }
  } finally {
    server.stop();
  }
}

/** No other video is made until the owner has approved the pilot (#51). */
async function checkPilot(ids: readonly string[]): Promise<void> {
  if (ids.every((id) => id === PILOT)) return;
  const pilot = videoScriptSchema.parse(await readYaml(scriptFile(PILOT)));
  if (!pilot.approved) {
    throw new Error(`Only the pilot can be rendered until it's approved: pnpm video ${PILOT} (see docs/videos.md)`);
  }
}

/** The Lesson's data, with its title and its Steps' titles read from its built page. */
async function readLesson(browser: Browser, site: string, id: string, courseTitle: string): Promise<LessonToRecord> {
  const script = videoScriptSchema.parse(await readYaml(scriptFile(id)));
  const labFile = join('labs', `${id}.yaml`);
  const labs = existsSync(join(CONTENT, labFile)) ? labFileSchema.parse(await readYaml(labFile)).labs : [];
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    const response = await page.goto(`${site}/courses/${id}/`);
    if (!response?.ok()) throw new Error(`${id} isn't in the built site: is its Course released?`);
    const description = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
    const title = (await page.locator('h1').textContent())?.trim() ?? id;
    const steps = await page.locator('.step[data-step]:not([data-practise])').evaluateAll((sections) =>
      sections.map((section) => ({
        id: (section as HTMLElement).dataset['step'] ?? '',
        title: section.querySelector('.step__title')?.textContent?.trim() ?? '',
      })),
    );
    return { id, title, description, courseTitle, steps, labs, script };
  } finally {
    await page.close();
  }
}

async function writeText(
  file: string,
  captions: readonly Caption[],
  chapters: readonly Chapter[],
  length: number,
  summary: string,
  url: string,
): Promise<void> {
  await writeFile(`${file}.srt`, toSrt(captions));
  await writeFile(`${file}.txt`, describeVideo({ summary, url, chapters, length, credits: credits() }));
  console.log(`Made ${file}.mp4, .srt, .jpg and .txt`);
}

/** Joins the Lessons' videos, which are all encoded alike, without encoding them again. */
async function joinCourse(videos: readonly Rendered[], file: string, summary: string, url: string): Promise<void> {
  const list = join(OUTPUT, '.pictures', 'course.txt');
  await writeFile(list, videos.map((v) => `file '${v.file.replaceAll("'", "'\\''")}'\n`).join(''));
  await run('ffmpeg', [
    ...['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list],
    ...['-c', 'copy', '-movflags', '+faststart', `${file}.mp4`],
  ]);
  const captions: Caption[] = [];
  const chapters: Chapter[] = [];
  let start = 0;
  for (const video of videos) {
    chapters.push({ start, title: video.title });
    captions.push(...video.captions.map((c) => ({ ...c, start: c.start + start, end: c.end + start })));
    start += Number(
      await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video.file]),
    );
  }
  await writeText(file, captions, chapters, start, summary, url);
}

/** The page's share image, filling 1280×720. */
async function thumbnail(browser: Browser, image: string, file: string): Promise<void> {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  try {
    await page.setContent(titleCard(image));
    await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
    await page.screenshot({ path: file, type: 'jpeg', quality: 85 });
  } finally {
    await page.close();
  }
}

/** Serves `dist/` on a free port. */
async function preview(): Promise<{ url: string; stop: () => void }> {
  const port = await new Promise<number>((resolve, reject) => {
    const probe = createServer();
    probe.on('error', reject);
    probe.listen(0, () => {
      const { port } = probe.address() as AddressInfo;
      probe.close(() => resolve(port));
    });
  });
  const astro = join(ROOT, 'node_modules', '.bin', 'astro');
  const child = spawn(astro, ['preview', '--port', String(port), '--ignore-lock'], { cwd: ROOT, stdio: 'ignore' });
  const stop = () => void child.kill();
  process.once('exit', stop);
  const url = `http://localhost:${port}`;
  for (let i = 0; i < 100; i++) {
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      return { url, stop };
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  stop();
  throw new Error('The site preview did not start');
}

await main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
