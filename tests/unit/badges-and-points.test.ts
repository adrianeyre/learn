import { describe, expect, it } from 'vitest';
import { defaultProgress } from '../../src/lib/progress/schema';
import type { Progress } from '../../src/lib/progress/schema';
import {
  ALL_MILESTONE_BADGES,
  allBadges,
  badgeFor,
  courseBadgeId,
  earnedBadgeIds,
  monogramFor,
  withMilestones,
} from '../../src/lib/progress/badges';
import { LEVELS, courseOfKey, formatPoints, levelFor, pointsBreakdown } from '../../src/lib/progress/points';
import { challengeKey, recordChallenge, recordQuizAttempt } from '../../src/lib/quiz/scoring';
import { collectNotes } from '../../src/lib/progress/notes';

const withProgress = (change: Partial<Progress>): Progress => ({ ...defaultProgress(), ...change });
const lessons = (n: number) => Array.from({ length: n }, (_, i) => `docker/l${i}`);

describe('the Badge catalogue', () => {
  it('has unique ids, and every Badge says how to earn it', () => {
    const every = allBadges([
      { id: 'docker', title: 'Docker', subject: 'technology' },
      { id: 'git', title: 'Git' },
    ]);
    expect(new Set(every.map((b) => b.id)).size).toBe(every.length);
    for (const badge of every) expect(badge.hint).not.toBe('');
    expect(every.slice(-2).map((b) => b.id)).toEqual([courseBadgeId('docker'), courseBadgeId('git')]);
  });

  it('keeps the original four Badge ids, as they are stored in Progress files', () => {
    const ids = ALL_MILESTONE_BADGES.map((b) => b.id);
    expect(ids).toEqual(expect.arrayContaining(['first-lesson', 'perfect-score', 'on-a-roll', 'hands-on']));
  });

  it('colours Course Badges by Subject and gives them a monogram and ribbon', () => {
    const tech = badgeFor(courseBadgeId('docker'), { docker: 'Docker' }, { docker: 'technology' });
    const lead = badgeFor(courseBadgeId('x'), { x: 'Becoming a Manager' }, { x: 'leadership-and-management' });
    expect(tech.kind).toBe('course');
    expect(tech.monogram).toBe('D');
    expect(lead.monogram).toBe('BM');
    expect(tech.hue).not.toBe(lead.hue);
  });

  it('makes monograms from the main words of a title', () => {
    expect(monogramFor('API Design')).toBe('AD');
    expect(monogramFor('Kubernetes in the Cloud')).toBe('KC');
    expect(monogramFor('Money & Metrics for Managers')).toBe('MMM');
    expect(monogramFor('Building High-Performing Teams')).toBe('BHP');
    expect(monogramFor('')).toBe('★');
  });
});

describe('Milestone Badges', () => {
  it('are awarded once Progress qualifies, and not before', () => {
    expect(withMilestones(withProgress({ completedLessons: lessons(9) })).badges).toEqual([]);
    expect(withMilestones(withProgress({ completedLessons: lessons(10) })).badges).toEqual(['ten-lessons']);
    expect(withMilestones(withProgress({ completedLessons: lessons(50) })).badges).toEqual([
      'ten-lessons',
      'fifty-lessons',
    ]);
    expect(withMilestones(withProgress({ completedCourses: ['a', 'b', 'c'] })).badges).toEqual(['three-courses']);
    expect(
      withMilestones(withProgress({ quizPoints: { 'docker/a': 600 }, challengePoints: { k: 400 } })).badges,
    ).toEqual(['thousand-points']);
  });

  it('returns the same Progress when nothing new qualifies', () => {
    const progress = withProgress({ completedLessons: lessons(10), badges: ['ten-lessons'] });
    expect(withMilestones(progress)).toBe(progress);
  });

  it('count as earned for older Progress that already qualifies', () => {
    const earned = earnedBadgeIds(withProgress({ completedLessons: lessons(12), badges: ['first-lesson'] }));
    expect([...earned]).toEqual(['first-lesson', 'ten-lessons']);
  });

  it('are announced as new Badges by the Attempt or Challenge that earns them', () => {
    const almost = withProgress({ completedLessons: lessons(9), badges: ['first-lesson'] });
    const result = recordQuizAttempt(almost, {
      course: 'docker',
      courseLessons: [...lessons(9), 'docker/l9'],
      quiz: { kind: 'lesson', lessonId: 'docker/l9' },
      answers: [true, true, true, true, false],
    });
    expect(result.newBadges).toEqual(['ten-lessons']);

    const nine = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`docker/l/c${i}`, 10]));
    const challenge = recordChallenge(
      withProgress({ challengePoints: nine, badges: ['hands-on'] }),
      challengeKey('docker/l', 'c9'),
      10,
    );
    expect(challenge.newBadges).toEqual(['ten-challenges']);
  });
});

describe('Levels', () => {
  it('start at Level 1 and climb with points', () => {
    expect(levelFor(0)).toMatchObject({ current: { level: 1, title: 'Newcomer' }, toNext: 100, fraction: 0 });
    expect(levelFor(150)).toMatchObject({ current: { level: 2 }, next: { level: 3 }, toNext: 150, fraction: 0.25 });
    expect(levelFor(300).current.title).toBe('Explorer');
  });

  it('stop at the top Level', () => {
    const top = LEVELS[LEVELS.length - 1];
    expect(levelFor(1_000_000)).toEqual({ current: top, toNext: 0, fraction: 1 });
  });

  it('are in increasing order', () => {
    for (let i = 1; i < LEVELS.length; i++) expect(LEVELS[i]!.min).toBeGreaterThan(LEVELS[i - 1]!.min);
  });
});

describe('points breakdown', () => {
  it('finds the Course of every Quiz and Challenge key', () => {
    expect(courseOfKey('course:docker')).toBe('docker');
    expect(courseOfKey('docker/why-containers')).toBe('docker');
    expect(courseOfKey('git/branches/merge-it')).toBe('git');
  });

  it('splits points by source and by Course, most first', () => {
    const breakdown = pointsBreakdown(
      withProgress({
        quizPoints: { 'docker/a': 50, 'course:docker': 150, 'git/a': 40, 'sql/a': 0 },
        challengePoints: { 'git/a/c': 300 },
      }),
    );
    expect(breakdown).toMatchObject({ total: 540, quiz: 240, challenge: 300 });
    expect(breakdown.byCourse).toEqual([
      { course: 'git', quiz: 40, challenge: 300, total: 340 },
      { course: 'docker', quiz: 200, challenge: 0, total: 200 },
    ]);
  });

  it('formats points with thousands separators', () => {
    expect(formatPoints(12345)).toBe('12,345');
  });
});

describe('collectNotes', () => {
  const lessons = [
    { id: 'git/basics', title: 'Basics', href: '/courses/git/basics/' },
    { id: 'docker/why', title: 'Why Containers?' },
    { id: 'docker/images', title: 'Images' },
  ];
  const titles = { git: 'Git', docker: 'Docker' };

  it('merges Notes under Course and Lesson headings, in Course then Lesson order', () => {
    const courses = collectNotes(
      { 'docker/images': 'Layers', 'git/basics': ' Snapshots \n', 'docker/why': 'Deps' },
      lessons,
      titles,
    );
    expect(courses).toEqual([
      {
        id: 'git',
        title: 'Git',
        lessons: [{ id: 'git/basics', title: 'Basics', href: '/courses/git/basics/', text: 'Snapshots' }],
      },
      {
        id: 'docker',
        title: 'Docker',
        lessons: [
          { id: 'docker/why', title: 'Why Containers?', text: 'Deps' },
          { id: 'docker/images', title: 'Images', text: 'Layers' },
        ],
      },
    ]);
  });

  it('skips empty Notes and keeps Notes for Lessons it does not know, last', () => {
    const courses = collectNotes({ 'docker/why': '   ', 'old/gone': 'Kept' }, lessons, titles);
    expect(courses).toEqual([{ id: 'old', title: 'old', lessons: [{ id: 'old/gone', title: 'gone', text: 'Kept' }] }]);
  });
});
