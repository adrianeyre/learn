import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import type { Browser } from '@playwright/test';
import { parse as parseYaml } from 'yaml';
import {
  challengeFileSchema,
  courseSchema,
  courseVideoScriptSchema,
  labFileSchema,
  pronunciationSchema,
  videoScriptSchema,
} from '../../src/lib/content/schemas.ts';
import { describeVideo, toSrt } from '../../src/lib/video/narration.ts';
import { VIDEO_VOICE } from '../../src/lib/video/settings.ts';
import { picture, run } from './film.ts';
import type { Film } from './film.ts';
import { credits, recordCourse, recordLesson, titleCard } from './record.ts';
import type { LessonToRecord, Studio } from './record.ts';
import { loadVoice, silentVoice } from './voice.ts';

/**
 * Renders the narrated video of a Lesson, or of a whole Course (docs/videos.md, ADR 0025):
 *
 *   pnpm video git/branches       one Lesson
 *   pnpm video git --overview     the Course's overview video
 *   pnpm video git                the overview video, and one for every Lesson of the Course that has a script
 *
 * Writes to the git-ignored `video-output/`: the 1080p .mp4, its .srt subtitles, the .jpg thumbnail and the .txt
 * description for YouTube. `--no-build` records the site already in `dist/` instead of building it first. `--check`
 * makes no video: it plays every script through the site, and lists what doesn't work.
 */

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CONTENT = join(ROOT, 'src', 'content');
const OUTPUT = join(ROOT, 'video-output');
const SITE = 'https://learn.adrianeyre.co.uk';

const readYaml = async (...path: string[]): Promise<unknown> =>
  parseYaml(await readFile(join(CONTENT, ...path), 'utf8'));
const scriptFile = (id: string) => join('videos', `${id}.yaml`);

const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*';

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      'no-build': { type: 'boolean', default: false },
      overview: { type: 'boolean', default: false },
      check: { type: 'boolean', default: false },
    },
  });
  const target = positionals[0] ?? '';
  if (positionals.length !== 1 || !new RegExp(`^${SLUG}(/${SLUG})?$`).test(target)) {
    throw new Error(
      'Usage: pnpm video <course>[/<lesson>] [--overview] [--check] [--no-build], e.g. pnpm video git/branches',
    );
  }
  const [courseId = '', lessonSlug] = target.split('/');
  if (!existsSync(join(CONTENT, 'courses', `${courseId}.yaml`))) throw new Error(`There is no Course "${courseId}"`);
  const course = courseSchema.parse(await readYaml('courses', `${courseId}.yaml`));
  if (lessonSlug && !course.lessons.includes(lessonSlug)) throw new Error(`There is no Lesson "${target}"`);

  if (lessonSlug && values.overview) throw new Error('--overview is for a Course, not a Lesson');

  const lessons = values.overview ? [] : lessonSlug ? [lessonSlug] : course.lessons;
  const wanted = [...(lessonSlug ? [] : [courseId]), ...lessons.map((l) => `${courseId}/${l}`)];
  const ids = wanted.filter((id) => existsSync(join(CONTENT, scriptFile(id))));
  const missing = wanted.filter((id) => !ids.includes(id));
  if (ids.length === 0) throw new Error(`No narration script yet: write src/content/${scriptFile(wanted[0]!)}`);
  if (missing.length > 0) console.warn(`Left out, as they have no narration script: ${missing.join(', ')}`);
  if (!values.check) await Promise.all([run('ffmpeg', ['-version']), run('ffprobe', ['-version'])]);

  if (!values['no-build']) {
    console.log('Building the site…');
    await run('pnpm', ['build']);
  }
  if (!existsSync(join(ROOT, 'dist', 'index.html'))) throw new Error('There is no dist/: run without --no-build');

  const pronunciation = pronunciationSchema.parse(await readYaml('videos', '_pronunciation.yaml'));
  const voice = values.check ? silentVoice : await loadVoice(VIDEO_VOICE, join(OUTPUT, '.cache'));
  const server = await preview();
  try {
    const browser = await chromium.launch();
    const studio: Studio = { browser, site: server.url, voice, pronunciation };
    const failed: string[] = [];
    try {
      for (const id of ids) {
        const { record, summary } = await readScript(studio, id, course);
        if (values.check) {
          const problem = await record().then(
            () => undefined,
            (error: unknown) => (error instanceof Error ? error.message : String(error)),
          );
          console.log(problem ? `✗ ${id}: ${problem}` : `✓ ${id}`);
          if (problem) failed.push(id);
          continue;
        }
        console.log(`Recording ${id}…`);
        const pictures = join(OUTPUT, '.pictures', id.replace('/', '-'));
        await saveVideo(studio, id, await record(pictures), summary);
        await rm(pictures, { recursive: true });
      }
    } finally {
      await browser.close();
    }
    if (failed.length > 0) throw new Error(`These scripts don't work: ${failed.join(', ')}`);
  } finally {
    server.stop();
  }
}

/** A script, ready to record, and what YouTube's description says about its video. */
async function readScript(
  studio: Studio,
  id: string,
  course: { title: string; summary: string },
): Promise<{ record: (pictures?: string) => Promise<Film>; summary: string }> {
  if (id.includes('/')) {
    const lesson = await readLesson(studio.browser, studio.site, id, course.title);
    return { record: (pictures) => recordLesson(studio, lesson, pictures), summary: lesson.description };
  }
  const script = courseVideoScriptSchema.parse(await readYaml(scriptFile(id)));
  const { title, summary } = course;
  return { record: (pictures) => recordCourse(studio, { id, title, script }, pictures), summary };
}

/** Writes a video with its subtitles, thumbnail and description. */
async function saveVideo({ browser, site }: Studio, id: string, film: Film, summary: string): Promise<void> {
  console.log(`Joining ${film.time.toFixed(0)} seconds of sound and pictures…`);
  const file = join(OUTPUT, id);
  await mkdir(dirname(file), { recursive: true });
  await film.save(`${file}.part.mp4`);
  await rename(`${file}.part.mp4`, `${file}.mp4`);
  await thumbnail(browser, `${site}/og/${id.includes('/') ? 'lessons/' : ''}${id}.png`, `${file}.jpg`);
  const { captions, chapters, time: length } = film;
  await writeFile(`${file}.srt`, toSrt(captions));
  const description = describeVideo({ summary, url: `${SITE}/courses/${id}/`, chapters, length, credits: credits() });
  await writeFile(`${file}.txt`, description);
  console.log(`Made ${file}.mp4, .srt, .jpg and .txt`);
}

/** The Lesson's data, with its title and its Steps' titles read from its built page. */
async function readLesson(browser: Browser, site: string, id: string, courseTitle: string): Promise<LessonToRecord> {
  const script = videoScriptSchema.parse(await readYaml(scriptFile(id)));
  const labFile = join('labs', `${id}.yaml`);
  const labs = existsSync(join(CONTENT, labFile)) ? labFileSchema.parse(await readYaml(labFile)).labs : [];
  const { challenges } = challengeFileSchema.parse(await readYaml('challenges', `${id}.yaml`));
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
    return { id, title, description, courseTitle, steps, labs, challenges, script };
  } finally {
    await page.close();
  }
}

/** The page's share image, filling 1280×720. */
async function thumbnail(browser: Browser, image: string, file: string): Promise<void> {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  try {
    await page.setContent(titleCard(image));
    await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
    await picture(page, { path: file, type: 'jpeg', quality: 85 });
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
