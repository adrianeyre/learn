import type { Progress } from '../progress/schema';
import { courseBadgeId, withMilestones } from '../progress/badges';
export { totalPoints } from '../progress/points';

/**
 * Quiz and Challenge scoring (PRD §6.3, §6.4, §9.1). Pure functions over
 * Progress, so every rule is unit tested and the components stay thin.
 */

/** Pass Mark: a Lesson Quiz at or above this marks a Completed Lesson. */
export const PASS_MARK = 70;
export const LESSON_QUIZ_SIZE = 5;
export const COURSE_QUIZ_SIZE = 15;
/** Points for each correct answer. */
export const POINTS_PER_CORRECT = 10;
/** Correct answers in a row needed for the "On a roll" Badge. */
export const STREAK_BADGE_LENGTH = 5;

export const courseQuizId = (course: string) => `course:${course}`;

/** Score as a whole percentage. */
export function scorePercent(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 100);
}

export const passed = (percent: number) => percent >= PASS_MARK;

/** Star Rating for an Attempt: 3 stars at 90%+, 2 at the Pass Mark, otherwise 1. */
export function starRating(percent: number): 1 | 2 | 3 {
  if (percent >= 90) return 3;
  if (percent >= PASS_MARK) return 2;
  return 1;
}

/** Longest run of correct answers in an Attempt. */
export function bestStreak(answers: readonly boolean[]): number {
  let best = 0;
  let run = 0;
  for (const correct of answers) {
    run = correct ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

export type QuizKind = { kind: 'lesson'; lessonId: string } | { kind: 'course' };

export interface QuizAttempt {
  /** The Course the Quiz belongs to, and every Lesson id in it (for Completed Course). */
  course: string;
  courseLessons: readonly string[];
  quiz: QuizKind;
  /** Right/wrong for each Question, in the order answered. */
  answers: readonly boolean[];
}

export interface AttemptResult {
  progress: Progress;
  correct: number;
  total: number;
  percent: number;
  stars: 1 | 2 | 3;
  streak: number;
  passed: boolean;
  points: number;
  /** True when this Attempt beat the previous best score. */
  newBest: boolean;
  /** Badges awarded by this Attempt (each is awarded only once, ever). */
  newBadges: string[];
  /** True when this Attempt made the Course a Completed Course. */
  courseCompleted: boolean;
}

const addUnique = (list: readonly string[], item: string) => (list.includes(item) ? [...list] : [...list, item]);

/** Records a Completed Course, and its Badge, when every Lesson is done and the Course Quiz passed. */
function withCourseCompletion(progress: Progress, course: string, courseLessons: readonly string[]): Progress {
  const complete =
    progress.passedCourseQuizzes.includes(course) &&
    courseLessons.length > 0 &&
    courseLessons.every((l) => progress.completedLessons.includes(l));
  if (!complete || progress.completedCourses.includes(course)) return progress;
  return {
    ...progress,
    completedCourses: [...progress.completedCourses, course],
    badges: addUnique(progress.badges, courseBadgeId(course)),
  };
}

function awardBadges(before: Progress, after: Progress): string[] {
  return after.badges.filter((b) => !before.badges.includes(b));
}

/**
 * Records a finished Quiz Attempt: best score and points are kept, a pass
 * marks a Completed Lesson (or a passed Course Quiz), and Badges are awarded.
 */
export function recordQuizAttempt(progress: Progress, attempt: QuizAttempt): AttemptResult {
  const total = attempt.answers.length;
  const correct = attempt.answers.filter(Boolean).length;
  const percent = scorePercent(correct, total);
  const streak = bestStreak(attempt.answers);
  const points = correct * POINTS_PER_CORRECT;
  const didPass = passed(percent);
  const quizId = attempt.quiz.kind === 'lesson' ? attempt.quiz.lessonId : courseQuizId(attempt.course);
  const previousBest = progress.bestScores[quizId];

  let next: Progress = {
    ...progress,
    bestScores: { ...progress.bestScores, [quizId]: Math.max(previousBest ?? 0, percent) },
    quizPoints: { ...progress.quizPoints, [quizId]: Math.max(progress.quizPoints[quizId] ?? 0, points) },
  };

  if (didPass) {
    if (attempt.quiz.kind === 'lesson') {
      next = {
        ...next,
        completedLessons: addUnique(next.completedLessons, attempt.quiz.lessonId),
        badges: addUnique(next.badges, 'first-lesson'),
      };
    } else {
      next = { ...next, passedCourseQuizzes: addUnique(next.passedCourseQuizzes, attempt.course) };
    }
  }
  if (total > 0 && correct === total) next = { ...next, badges: addUnique(next.badges, 'perfect-score') };
  if (streak >= STREAK_BADGE_LENGTH) next = { ...next, badges: addUnique(next.badges, 'on-a-roll') };

  const wasComplete = next.completedCourses.includes(attempt.course);
  next = withMilestones(withCourseCompletion(next, attempt.course, attempt.courseLessons));

  return {
    progress: next,
    correct,
    total,
    percent,
    stars: starRating(percent),
    streak,
    passed: didPass,
    points,
    newBest: previousBest === undefined || percent > previousBest,
    newBadges: awardBadges(progress, next),
    courseCompleted: !wasComplete && next.completedCourses.includes(attempt.course),
  };
}

export const challengeKey = (lessonId: string, challengeId: string) => `${lessonId}/${challengeId}`;

/**
 * Records a completed Challenge. Challenges earn points only; they never
 * change Lesson completion or Quiz scores (PRD §5.5). The best result is kept,
 * so retrying never loses points.
 */
export function recordChallenge(
  progress: Progress,
  key: string,
  points: number,
): { progress: Progress; newBadges: string[]; pointsAdded: number } {
  const previous = progress.challengePoints[key] ?? 0;
  const next: Progress = withMilestones({
    ...progress,
    challengePoints: { ...progress.challengePoints, [key]: Math.max(previous, points) },
    badges: addUnique(progress.badges, 'hands-on'),
  });
  return { progress: next, newBadges: awardBadges(progress, next), pointsAdded: Math.max(0, points - previous) };
}
