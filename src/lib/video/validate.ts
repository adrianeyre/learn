import type { ContentError, ContentInput } from '../content/validate';
import { courseSchema, labFileSchema, lessonSchema, videoScriptSchema } from '../content/schemas';
import type { VideoScriptData } from '../content/schemas';
import { extractSteps, terminalLabs } from '../content/rules';
import { OVERVIEW_STEP } from '../lesson/step-store';
import { KEY_POINTS, thumbnailHref } from './settings';

/**
 * Build-time rules for videos (ADR 0025, ADR 0026): a narration script matches its Lesson, and a video is only shown
 * once its script, the owner's approval and its thumbnail are all in the repository.
 */
export function checkVideos(input: ContentInput): ContentError[] {
  const errors: ContentError[] = [];
  const thumbnails = new Set(input.thumbnails ?? []);
  const scripts = new Map<string, VideoScriptData>();

  for (const file of input.videos ?? []) {
    const parsed = videoScriptSchema.safeParse(file.data);
    if (!parsed.success) continue; // already reported
    const id = `${file.course}/${file.id}`;
    scripts.set(id, parsed.data);
    const lesson = input.lessons.find((l) => l.course === file.course && l.id === file.id);
    if (!lesson) continue; // already reported
    const error = (scene: number, message: string) =>
      errors.push({ file: file.file, rule: 'video', message: `Scene ${scene + 1}: ${message}` });

    const pages = new Set<string>([OVERVIEW_STEP.id, KEY_POINTS, ...extractSteps(lesson.tree).map((s) => s.id)]);
    const placed = new Set(terminalLabs(lesson.tree).map((l) => l.id));
    const labFile = input.labs.find((l) => l.course === file.course && l.id === file.id);
    const labs = labFileSchema.safeParse(labFile?.data).data?.labs ?? [];
    parsed.data.scenes.forEach((scene, i) => {
      if ('page' in scene) {
        if (!pages.has(scene.page)) error(i, `the Lesson has no Step "${scene.page}"`);
        return;
      }
      const lab = labs.find((l) => l.id === scene.lab);
      if (!lab || !placed.has(scene.lab)) error(i, `the Lesson has no Terminal Lab "${scene.lab}"`);
      else if (lab.steps.length !== scene.steps.length) {
        error(i, `Lab "${lab.id}" has ${lab.steps.length} Steps, but the script narrates ${scene.steps.length}`);
      }
    });
  }

  /** What a page needs before it can show its video. */
  const checkShown = (file: string, lessons: readonly string[], thumbnail: string) => {
    const error = (message: string) => errors.push({ file, rule: 'video', message });
    for (const id of lessons) {
      const script = scripts.get(id);
      if (!script) error(`youtubeId needs a transcript: add the narration script src/content/videos/${id}.yaml`);
      else if (!script.approved) error(`youtubeId is set, but src/content/videos/${id}.yaml isn't approved yet`);
    }
    if (!thumbnails.has(thumbnail)) error(`youtubeId needs a thumbnail: add public${thumbnail}`);
  };
  for (const lesson of input.lessons) {
    const id = `${lesson.course}/${lesson.id}`;
    if (lessonSchema.safeParse(lesson.data).data?.youtubeId) checkShown(lesson.file, [id], thumbnailHref(id));
  }
  for (const course of input.courses) {
    const data = courseSchema.safeParse(course.data).data;
    if (!data?.youtubeId) continue;
    const lessons = data.lessons.map((l) => `${course.id}/${l}`);
    checkShown(course.file, lessons, thumbnailHref(course.id));
  }
  return errors;
}
