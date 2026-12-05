import { getCollection } from 'astro:content';
import type { Course } from '../content/catalogue';
import { pickLabScene, type LabScene } from './lab-scene';

/**
 * The Terminal Lab Step a Course's picture shows, from its Lessons' Labs in order (see `pickLabScene`). A Course
 * in a Subject with `terminalLabs: optional` may have no labs files at all (ADR 0019), so read the collection
 * rather than asking for each Lesson's entry.
 */
export async function courseLabScene(course: Course): Promise<LabScene | undefined> {
  const byId = new Map((await getCollection('labs')).map((file) => [file.id, file]));
  const files = course.data.lessons.map((lesson) => byId.get(`${course.id}/${lesson}`));
  return pickLabScene(files.flatMap((file) => file?.data.labs ?? []));
}

/** One sentence describing the picture, for the text beside it (the picture itself is decorative). */
export function describeLabScene(scene: LabScene, courseTitle: string): string {
  const lines = scene.current.output.length;
  return (
    `A Terminal Lab from the ${courseTitle} Course, "${scene.title}", at Step ${scene.step} of ${scene.steps}: ` +
    `you type ${scene.current.command}, the terminal prints ${lines === 1 ? 'one line' : `${lines} lines`} ` +
    `and explains it ("${scene.note}"), and the Step is ticked.`
  );
}
