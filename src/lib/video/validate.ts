import type { ContentError, ContentInput } from '../content/validate';
import {
  challengeFileSchema,
  courseSchema,
  courseVideoScriptSchema,
  labFileSchema,
  lessonSchema,
  videoScriptSchema,
} from '../content/schemas';
import type { CourseVideoScriptData, VideoScriptData } from '../content/schemas';
import { bestPath } from '../challenge/best-path';
import { extractSteps, terminalLabs } from '../content/rules';
import { OVERVIEW_STEP } from '../lesson/step-store';
import { KEY_POINTS, thumbnailHref } from './settings';

/**
 * Build-time rules for videos (ADR 0025, ADR 0026): a narration script covers its whole Lesson, and a video is only shown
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
    const challengeFile = input.challenges.find((c) => c.course === file.course && c.id === file.id);
    const challenges = challengeFileSchema.safeParse(challengeFile?.data).data?.challenges ?? [];
    const hasClip = (input.clips ?? []).includes(`${file.course}-${file.id}`);

    const { scenes } = parsed.data;
    const leftOut = [
      ...[...pages].filter((id) => !scenes.some((s) => 'page' in s && s.page === id)).map((id) => `page "${id}"`),
      ...[...placed].filter((id) => !scenes.some((s) => 'lab' in s && s.lab === id)).map((id) => `lab "${id}"`),
      ...challenges
        .map((c) => c.id)
        .filter((id) => !scenes.some((s) => 'challenge' in s && s.challenge === id))
        .map((id) => `challenge "${id}"`),
      ...(hasClip && !scenes.some((s) => 'clip' in s) ? ['the 3D clip'] : []),
    ];
    if (leftOut.length > 0) {
      errors.push({ file: file.file, rule: 'video', message: `The script leaves out: ${leftOut.join(', ')}` });
    }

    scenes.forEach((scene, i) => {
      if ('clip' in scene) {
        if (!hasClip) error(i, 'the Lesson has no 3D clip');
        return;
      }
      if ('challenge' in scene) {
        const challenge = challenges.find((c) => c.id === scene.challenge);
        if (!challenge) {
          error(i, `the Lesson has no Challenge "${scene.challenge}"`);
          return;
        }
        const narrated = scene.walkthrough?.choices.length;
        if (challenge.type !== 'scenario') {
          if (narrated !== undefined)
            error(i, `Challenge "${challenge.id}" isn't a Scenario, so it has no walkthrough`);
          return;
        }
        const decisions = bestPath(challenge).length;
        if (narrated === undefined) error(i, `Scenario "${challenge.id}" needs a walkthrough of its best path`);
        else if (narrated !== decisions) {
          error(i, `Scenario "${challenge.id}" has ${decisions} decisions, but the script narrates ${narrated}`);
        }
        return;
      }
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

  const courseScripts = new Map<string, CourseVideoScriptData>();
  for (const file of input.courseVideos ?? []) {
    const { data, error } = courseVideoScriptSchema.safeParse(file.data);
    if (data) courseScripts.set(file.id, data);
    for (const issue of error?.issues ?? []) {
      errors.push({ file: file.file, rule: 'video', message: `${issue.path.join('.')}: ${issue.message}` });
    }
    if (!input.courses.some((c) => c.id === file.id)) {
      errors.push({
        file: file.file,
        rule: 'video',
        message: `there is no Course src/content/courses/${file.id}.yaml`,
      });
    }
  }

  /** What a page needs before it can show its video. */
  const checkShown = (file: string, id: string, script: { approved?: string | Date | undefined } | undefined) => {
    const thumbnail = thumbnailHref(id);
    const error = (message: string) => errors.push({ file, rule: 'video', message });
    if (!script) error(`youtubeId needs a transcript: add the narration script src/content/videos/${id}.yaml`);
    else if (!script.approved) error(`youtubeId is set, but src/content/videos/${id}.yaml isn't approved yet`);
    if (!thumbnails.has(thumbnail)) error(`youtubeId needs a thumbnail: add public${thumbnail}`);
  };
  for (const lesson of input.lessons) {
    const id = `${lesson.course}/${lesson.id}`;
    if (lessonSchema.safeParse(lesson.data).data?.youtubeId) checkShown(lesson.file, id, scripts.get(id));
  }
  for (const course of input.courses) {
    if (courseSchema.safeParse(course.data).data?.youtubeId) {
      checkShown(course.file, course.id, courseScripts.get(course.id));
    }
  }
  return errors;
}
