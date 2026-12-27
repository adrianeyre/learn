import { describe, expect, it } from 'vitest';
import { defaultProgress } from '../../src/lib/progress/schema';
import type { Progress } from '../../src/lib/progress/schema';
import { badgeFor, courseBadgeId } from '../../src/lib/progress/badges';
import {
  bestStreak,
  challengeKey,
  courseQuizId,
  PASS_MARK,
  recordChallenge,
  recordQuizAttempt,
  scorePercent,
  starRating,
  totalPoints,
} from '../../src/lib/quiz/scoring';
import type { QuizAttempt } from '../../src/lib/quiz/scoring';
import { parseInline, parseRichText, plainText } from '../../src/lib/quiz/rich-text';

const LESSONS = ['docker/a', 'docker/b'];
const lessonAttempt = (lessonId: string, answers: boolean[]): QuizAttempt => ({
  course: 'docker',
  courseLessons: LESSONS,
  quiz: { kind: 'lesson', lessonId },
  answers,
});
const courseAttempt = (answers: boolean[]): QuizAttempt => ({
  course: 'docker',
  courseLessons: LESSONS,
  quiz: { kind: 'course' },
  answers,
});
const t = (n: number) => Array<boolean>(n).fill(true);
const f = (n: number) => Array<boolean>(n).fill(false);

describe('score, Star Rating and Streak', () => {
  it('scores as a whole percentage', () => {
    expect(scorePercent(4, 5)).toBe(80);
    expect(scorePercent(2, 3)).toBe(67);
    expect(scorePercent(0, 0)).toBe(0);
  });

  it('gives 1–3 stars', () => {
    expect(starRating(100)).toBe(3);
    expect(starRating(90)).toBe(3);
    expect(starRating(PASS_MARK)).toBe(2);
    expect(starRating(69)).toBe(1);
    expect(starRating(0)).toBe(1);
  });

  it('finds the best Streak', () => {
    expect(bestStreak([true, true, false, true, true, true, false])).toBe(3);
    expect(bestStreak([])).toBe(0);
    expect(bestStreak(f(4))).toBe(0);
  });
});

describe('recordQuizAttempt', () => {
  it('a pass (≥ 70%) marks a Completed Lesson; a fail does not', () => {
    const fail = recordQuizAttempt(defaultProgress(), lessonAttempt('docker/a', [...t(3), ...f(2)]));
    expect(fail.percent).toBe(60);
    expect(fail.passed).toBe(false);
    expect(fail.progress.completedLessons).toEqual([]);

    const pass = recordQuizAttempt(defaultProgress(), lessonAttempt('docker/a', [...t(4), ...f(1)]));
    expect(pass.passed).toBe(true);
    expect(pass.progress.completedLessons).toEqual(['docker/a']);
  });

  it('keeps the best score and best points across unlimited retries', () => {
    let p: Progress = defaultProgress();
    p = recordQuizAttempt(p, lessonAttempt('docker/a', t(5))).progress;
    const worse = recordQuizAttempt(p, lessonAttempt('docker/a', f(5)));
    expect(worse.newBest).toBe(false);
    expect(worse.progress.bestScores['docker/a']).toBe(100);
    expect(worse.progress.quizPoints['docker/a']).toBe(50);
    // A failed retry never un-completes a Lesson.
    expect(worse.progress.completedLessons).toEqual(['docker/a']);
  });

  it('awards points consistently: 10 per correct answer, best Attempt counted once', () => {
    let p: Progress = defaultProgress();
    p = recordQuizAttempt(p, lessonAttempt('docker/a', [...t(3), ...f(2)])).progress;
    p = recordQuizAttempt(p, lessonAttempt('docker/a', [...t(3), ...f(2)])).progress;
    expect(totalPoints(p)).toBe(30);
    p = recordChallenge(p, challengeKey('docker/a', 'order'), 20).progress;
    expect(totalPoints(p)).toBe(50);
  });

  it('awards each Badge once', () => {
    const first = recordQuizAttempt(defaultProgress(), lessonAttempt('docker/a', t(5)));
    expect(first.newBadges.sort()).toEqual(['first-lesson', 'on-a-roll', 'perfect-score']);
    const again = recordQuizAttempt(first.progress, lessonAttempt('docker/b', t(5)));
    expect(again.newBadges).toEqual([]);
    expect(again.progress.badges.filter((b) => b === 'perfect-score')).toHaveLength(1);
  });

  it('records a Completed Course only when every Lesson is completed and the Course Quiz passed', () => {
    let p: Progress = defaultProgress();
    // Course Quiz passed first: not complete yet.
    const quiz = recordQuizAttempt(p, courseAttempt([...t(12), ...f(3)]));
    expect(quiz.progress.passedCourseQuizzes).toEqual(['docker']);
    expect(quiz.courseCompleted).toBe(false);
    p = recordQuizAttempt(quiz.progress, lessonAttempt('docker/a', t(5))).progress;
    expect(p.completedCourses).toEqual([]);
    // The last Lesson completes the Course.
    const last = recordQuizAttempt(p, lessonAttempt('docker/b', [...t(4), false]));
    expect(last.courseCompleted).toBe(true);
    expect(last.progress.completedCourses).toEqual(['docker']);
    expect(last.newBadges).toEqual([courseBadgeId('docker')]);
  });

  it('a failed Course Quiz does not complete the Course', () => {
    let p: Progress = { ...defaultProgress(), completedLessons: [...LESSONS] };
    const result = recordQuizAttempt(p, courseAttempt([...t(10), ...f(5)]));
    expect(result.passed).toBe(false);
    expect(result.progress.completedCourses).toEqual([]);
    p = recordQuizAttempt(result.progress, courseAttempt(t(15))).progress;
    expect(p.completedCourses).toEqual(['docker']);
    expect(p.bestScores[courseQuizId('docker')]).toBe(100);
  });
});

describe('recordChallenge', () => {
  it('keeps the best points, awards the Hands-on Badge once, and never touches Quiz progress', () => {
    const key = challengeKey('docker/a', 'order');
    const first = recordChallenge(defaultProgress(), key, 20);
    expect(first.pointsAdded).toBe(20);
    expect(first.newBadges).toEqual(['hands-on']);
    const retry = recordChallenge(first.progress, key, 20);
    expect(retry.pointsAdded).toBe(0);
    expect(retry.newBadges).toEqual([]);
    expect(retry.progress.challengePoints[key]).toBe(20);
    expect(retry.progress.completedLessons).toEqual([]);
    expect(retry.progress.bestScores).toEqual({});
  });
});

describe('badgeFor', () => {
  it('names Course Badges and copes with unknown ids', () => {
    expect(badgeFor(courseBadgeId('docker'), { docker: 'Docker' }).title).toBe('Docker Course complete');
    expect(badgeFor('perfect-score').title).toBe('Perfect score');
    expect(badgeFor('from-the-future').title).toBe('from-the-future');
  });
});

describe('rich text in Questions', () => {
  it('splits inline code', () => {
    expect(parseInline('Run `docker ps` now')).toEqual([
      { type: 'text', text: 'Run ' },
      { type: 'code', text: 'docker ps' },
      { type: 'text', text: ' now' },
    ]);
  });

  it('splits bold, which may hold code', () => {
    expect(parseInline('A **named `volume`** here')).toEqual([
      { type: 'text', text: 'A ' },
      {
        type: 'strong',
        content: [
          { type: 'text', text: 'named ' },
          { type: 'code', text: 'volume' },
        ],
      },
      { type: 'text', text: ' here' },
    ]);
  });

  it('leaves asterisks that are not bold alone', () => {
    expect(parseInline('`f(**a, **b)` and 2 ** 3 ** 4')).toEqual([
      { type: 'code', text: 'f(**a, **b)' },
      { type: 'text', text: ' and 2 ** 3 ** 4' },
    ]);
  });

  it('parses paragraphs and fenced code blocks', () => {
    expect(parseRichText('What does this do?\n\n```bash\ndocker run --rm hello-world\n```\n')).toEqual([
      { type: 'paragraph', content: [{ type: 'text', text: 'What does this do?' }] },
      { type: 'code', lang: 'bash', code: 'docker run --rm hello-world' },
    ]);
  });

  it('gives plain text for reading aloud', () => {
    expect(plainText('A **new `term`**')).toBe('A new term');
    expect(plainText('Use `ls`:\n\n```\nls -la\n```')).toBe('Use ls: Code example: ls -la');
  });
});
