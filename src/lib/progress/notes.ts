import type { Progress } from './schema';

/** Sets a Lesson's Notes (PRD §9.2); empty Notes are removed rather than stored. */
export function withNotes(progress: Progress, lessonId: string, text: string): Progress {
  const notes = { ...progress.notes };
  if (text.trim() === '') delete notes[lessonId];
  else notes[lessonId] = text;
  return { ...progress, notes };
}

/** A Lesson that Notes can belong to. */
export interface NoteLesson {
  /** `<course>/<lesson>`. */
  id: string;
  title: string;
  href?: string | undefined;
}

export interface CourseNotes {
  id: string;
  title: string;
  lessons: { id: string; title: string; href?: string | undefined; text: string }[];
}

/**
 * Every Lesson's Notes gathered by Course: Courses and Lessons in the order
 * given (Course order, then Lesson order). Notes for Lessons that aren't
 * listed (e.g. a Course that's no longer released) come last, under their ids,
 * so nothing the Learner wrote is ever hidden.
 */
export function collectNotes(
  notes: Readonly<Record<string, string>>,
  lessons: readonly NoteLesson[],
  courseTitles: Readonly<Record<string, string>> = {},
): CourseNotes[] {
  const written = (id: string) => (notes[id] ?? '').trim() !== '';
  const known = new Set(lessons.map((l) => l.id));
  const ordered = [
    ...lessons.filter((l) => written(l.id)),
    ...Object.keys(notes)
      .filter((id) => written(id) && !known.has(id))
      .sort()
      .map((id) => ({ id, title: id.split('/').slice(1).join('/') || id })),
  ];
  const courses: CourseNotes[] = [];
  for (const lesson of ordered) {
    const course = lesson.id.split('/')[0] ?? lesson.id;
    let entry = courses.find((c) => c.id === course);
    if (!entry) {
      entry = { id: course, title: courseTitles[course] ?? course, lessons: [] };
      courses.push(entry);
    }
    entry.lessons.push({ ...lesson, text: (notes[lesson.id] ?? '').trim() });
  }
  return courses;
}
