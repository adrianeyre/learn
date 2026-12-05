import type { Progress } from './schema';

/**
 * Points (PRD §9.1): the Learner's best points for each Quiz plus best points
 * for each Challenge or Terminal Lab. Points climb through Levels, each with a
 * name, so a total always says how far there is to go next.
 */

const sum = (r: Readonly<Record<string, number>>) => Object.values(r).reduce((a, b) => a + b, 0);

/** Total points: best points for each Quiz plus best points for each Challenge. */
export function totalPoints(progress: Progress): number {
  return sum(progress.quizPoints) + sum(progress.challengePoints);
}

export interface Level {
  /** 1-based. */
  level: number;
  title: string;
  /** Points needed to reach this Level. */
  min: number;
}

/** The Levels, lowest first. Each roughly doubles the one before. */
export const LEVELS: readonly Level[] = [
  { level: 1, title: 'Newcomer', min: 0 },
  { level: 2, title: 'Apprentice', min: 100 },
  { level: 3, title: 'Explorer', min: 300 },
  { level: 4, title: 'Practitioner', min: 600 },
  { level: 5, title: 'Specialist', min: 1000 },
  { level: 6, title: 'Expert', min: 2000 },
  { level: 7, title: 'Master', min: 4000 },
  { level: 8, title: 'Grandmaster', min: 8000 },
  { level: 9, title: 'Legend', min: 15000 },
];

export interface LevelProgress {
  current: Level;
  /** Undefined at the top Level. */
  next?: Level;
  /** Points still needed for the next Level (0 at the top). */
  toNext: number;
  /** How far through the current Level, 0–1 (1 at the top). */
  fraction: number;
}

export function levelFor(points: number): LevelProgress {
  const safe = Math.max(0, points);
  let index = 0;
  for (let i = 0; i < LEVELS.length; i++) if (safe >= (LEVELS[i] as Level).min) index = i;
  const current = LEVELS[index] as Level;
  const next: Level | undefined = LEVELS[index + 1];
  if (!next) return { current, toNext: 0, fraction: 1 };
  return { current, next, toNext: next.min - safe, fraction: (safe - current.min) / (next.min - current.min) };
}

/** The Course a Quiz or Challenge key belongs to: `course:<c>`, `<c>/<lesson>` or `<c>/<lesson>/<challenge>`. */
export function courseOfKey(key: string): string {
  return key.startsWith('course:') ? key.slice('course:'.length) : (key.split('/')[0] as string);
}

export interface CoursePoints {
  course: string;
  quiz: number;
  challenge: number;
  total: number;
}

export interface PointsBreakdown {
  total: number;
  quiz: number;
  challenge: number;
  /** Courses with any points, most points first (ties by Course id). */
  byCourse: CoursePoints[];
}

export function pointsBreakdown(progress: Progress): PointsBreakdown {
  const courses = new Map<string, CoursePoints>();
  const add = (key: string, value: number, kind: 'quiz' | 'challenge') => {
    const course = courseOfKey(key);
    const entry = courses.get(course) ?? { course, quiz: 0, challenge: 0, total: 0 };
    entry[kind] += value;
    entry.total += value;
    courses.set(course, entry);
  };
  for (const [key, value] of Object.entries(progress.quizPoints)) add(key, value, 'quiz');
  for (const [key, value] of Object.entries(progress.challengePoints)) add(key, value, 'challenge');
  const quiz = sum(progress.quizPoints);
  const challenge = sum(progress.challengePoints);
  return {
    total: quiz + challenge,
    quiz,
    challenge,
    byCourse: [...courses.values()]
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total || a.course.localeCompare(b.course)),
  };
}

/** Points as the Learner reads them, e.g. "1,240". */
export const formatPoints = (points: number) => points.toLocaleString('en-GB');
