import { getCollection, getEntry, render } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import { comesFromElsewhere, pathsFromOtherSubjects, startingPoints, suggestedPaths } from './suggested-path';
import { breadcrumbTrail, byCourseOrder, visibleSubjects } from './subjects';
import type { Crumb } from './subjects';
import type { ChallengeData } from './schemas';
import { thumbnailHref } from '../video/settings';
import { courseTranscriptOf, transcriptOf } from '../video/transcript';
import { clipFrames } from '../scene/clip';
import { isSceneId, sceneManifest } from '../../scenes/manifest';
import type { TranscriptSection } from '../video/transcript';
import type { QuizQuestion } from '../quiz/types';
import type { PreferenceInfo } from '../preferences/info';
import { LEARNING_PREFERENCES } from '../preferences/effects';
import type { LearningPreference } from '../progress/schema';

/**
 * Read-only views of the content used by pages. Only released Courses are
 * ever shown (PRD §10); a Subject appears only once it has one (PRD §5.9).
 */

export type Course = CollectionEntry<'courses'>;
export type Lesson = CollectionEntry<'lessons'>;
export type Subject = CollectionEntry<'subjects'>;

export const courseHref = (course: string) => `/courses/${course}/`;
export const lessonHref = (lessonId: string) => `/courses/${lessonId}/`;
export const courseQuizHref = (course: string) => `/courses/${course}/quiz/`;
export const cheatsheetHref = (course: string, sheet: string) => `/courses/${course}/cheatsheets/${sheet}/`;
/** The Cheatsheet's PDF, generated at build time next to its web page (ADR 0009). */
export const cheatsheetPdfHref = (course: string, sheet: string) => `/courses/${course}/cheatsheets/${sheet}.pdf`;

export type Cheatsheet = CollectionEntry<'cheatsheets'>;

/** A Course's Cheatsheets in the Course's order. */
export async function cheatsheetsOf(course: Course): Promise<Cheatsheet[]> {
  const sheets = await Promise.all(
    course.data.cheatsheets.map((slug) => getEntry('cheatsheets', `${course.id}/${slug}`)),
  );
  return sheets.filter((s): s is Cheatsheet => s !== undefined);
}

/** "2 December 2026" */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export async function releasedCourses(): Promise<Course[]> {
  const courses = await getCollection('courses', (c) => c.data.released);
  return courses.sort(byCourseOrder);
}

/**
 * Subjects with at least one released Course (PRD §5.9), each with its Courses, its Suggested Paths and the
 * Courses to start with on their own (PRD §5.2).
 */
export async function subjectsWithCourses(): Promise<
  { subject: Subject; courses: Course[]; paths: Course[][]; starts: Course[] }[]
> {
  const [subjects, courses] = await Promise.all([getCollection('subjects'), releasedCourses()]);
  const node = (c: Course) => ({ id: c.id, recommendedCourses: c.data.recommendedCourses });
  const all = courses.map(node);
  return visibleSubjects(subjects, courses).map(({ subject, courses: own }) => {
    const byId = new Map(courses.map((c) => [c.id, c]));
    const toCourses = (ids: string[]) => ids.map((id) => byId.get(id)).filter((c): c is Course => c !== undefined);
    const graph = own.map(node);
    // The Subject's own paths come first: the home page's "start here" Course is the first one on them.
    const paths = [...suggestedPaths(graph), ...pathsFromOtherSubjects(graph, all)].map(toCourses);
    const elsewhere = new Set(graph.filter((c) => comesFromElsewhere(c, graph, all)).map((c) => c.id));
    const starts = toCourses(startingPoints(graph).filter((id) => !elsewhere.has(id)));
    return { subject, courses: own, paths, starts };
  });
}

/** A Course's released Recommended Courses, for its card's "Learn … first" tag (ADR 0018). */
export function learnFirstOf(course: Course, released: readonly Course[]): { title: string; href: string }[] {
  const byId = new Map(released.map((c) => [c.id, c]));
  return course.data.recommendedCourses
    .map((id) => byId.get(id))
    .filter((c): c is Course => c !== undefined)
    .map((c) => ({ title: c.data.title, href: courseHref(c.id) }));
}

/** Breadcrumbs for a page in a Course: Home → Subject → Course → `current` (PRD §5.9). */
export async function courseBreadcrumbs(course: Course, current?: string): Promise<Crumb[]> {
  const subject = await getEntry('subjects', course.data.subject);
  if (!subject) throw new Error(`Course "${course.id}" names an unknown Subject "${course.data.subject}"`);
  return breadcrumbTrail(
    { subject: { id: subject.id, title: subject.data.title }, course: { id: course.id, title: course.data.title } },
    current,
  );
}

/** A Course's Lessons in the Course's order. */
export async function lessonsOf(course: Course): Promise<Lesson[]> {
  const lessons = await Promise.all(course.data.lessons.map((slug) => getEntry('lessons', `${course.id}/${slug}`)));
  return lessons.filter((l): l is Lesson => l !== undefined);
}

/** Resolves `<course>/<lesson>` references, keeping only Lessons in released Courses. */
export async function resolveLessons(refs: readonly string[]): Promise<{ lesson: Lesson; course: Course }[]> {
  const released = new Map((await releasedCourses()).map((c) => [c.id, c]));
  const resolved = await Promise.all(
    refs.map(async (ref) => {
      const lesson = await getEntry('lessons', ref);
      const course = released.get(ref.split('/')[0] ?? '');
      return lesson && course ? { lesson, course } : undefined;
    }),
  );
  return resolved.filter((r): r is { lesson: Lesson; course: Course } => r !== undefined);
}

/** A Lesson's Question Pool, ready for the Quiz island. */
export async function questionPoolFor(lessonId: string): Promise<QuizQuestion[]> {
  const pool = await getEntry('questions', lessonId);
  return (pool?.data.questions ?? []).map((q, i) => ({
    id: `${lessonId}#${i + 1}`,
    prompt: q.prompt,
    options: q.options.map((o) => ({ text: o.text, correct: o.correct, pinnedLast: o.pinnedLast })),
    explanation: q.explanation,
  }));
}

/** A Lesson's Challenges, in the order written. */
export async function challengesFor(lessonId: string): Promise<ChallengeData[]> {
  return (await getEntry('challenges', lessonId))?.data.challenges ?? [];
}

export interface PageVideo {
  youtubeId: string;
  title: string;
  thumbnail: string;
  transcript: TranscriptSection[];
}

/** What the narrator reads over the Lesson's 3D clip: each shot's caption. */
function clipCaptions(lesson: Lesson): string[] {
  const id = lesson.id.replace('/', '-');
  return isSceneId(id) ? clipFrames(sceneManifest[id]).map((f) => f.state.description) : [];
}

async function lessonTranscript(lesson: Lesson): Promise<TranscriptSection[]> {
  const script = await getEntry('videos', lesson.id);
  if (!script) return [];
  const { remarkPluginFrontmatter } = await render(lesson);
  return transcriptOf(script.data, {
    title: lesson.data.title,
    steps: (remarkPluginFrontmatter['steps'] ?? []) as { id: string; title: string }[],
    labs: (await getEntry('labs', lesson.id))?.data.labs ?? [],
    challenges: await challengesFor(lesson.id),
    clip: clipCaptions(lesson),
  });
}

/** A Lesson's video (ADR 0026), or undefined when it has none. */
export async function lessonVideo(lesson: Lesson): Promise<PageVideo | undefined> {
  const { youtubeId, title } = lesson.data;
  if (!youtubeId) return undefined;
  return { youtubeId, title, thumbnail: thumbnailHref(lesson.id), transcript: await lessonTranscript(lesson) };
}

/** A Course's overview video, or undefined when it has none. */
export async function courseVideo(course: Course): Promise<PageVideo | undefined> {
  const { youtubeId, title } = course.data;
  if (!youtubeId) return undefined;
  const script = await getEntry('courseVideos', course.id);
  const transcript = script ? courseTranscriptOf(script.data, title) : [];
  return { youtubeId, title, thumbnail: thumbnailHref(course.id), transcript };
}

export type LearningPreferenceEntry = CollectionEntry<'learningPreferences'>;

/**
 * The four Learning Preference explanations (PRD §8.3), in order. The build
 * fails unless there is exactly one file for each preference.
 */
export async function learningPreferenceEntries(): Promise<LearningPreferenceEntry[]> {
  const entries = await getCollection('learningPreferences');
  const ids = entries.map((e) => e.id).sort();
  const expected = [...LEARNING_PREFERENCES].sort();
  if (ids.join() !== expected.join()) {
    throw new Error(
      `src/content/learning-preferences must have exactly one file for each of ${expected.join(', ')} (found: ${ids.join(', ') || 'none'})`,
    );
  }
  return entries.sort((a, b) => a.data.order - b.data.order);
}

export async function learningPreferenceInfo(): Promise<PreferenceInfo[]> {
  return (await learningPreferenceEntries()).map((e) => ({
    id: e.id as LearningPreference,
    name: e.data.name,
    icon: e.data.icon,
    means: e.data.means,
    examples: e.data.examples,
    changes: e.data.changes,
    preview: e.data.preview,
  }));
}
