import type { Progress } from './schema';
import { totalPoints } from './points';

/**
 * Badges (PRD §9.1): awarded once, kept in Progress, and shown as 3D medals on
 * the results screen, the Course page and the Progress page. Every Badge is
 * listed, earned or not, so a Learner can see what there is to aim for. Ids
 * are stable because they are stored; Course Badges are `course-complete:<course>`.
 *
 * Milestone Badges are for things done anywhere on the site; Course Badges are
 * for Completed Courses.
 */

/** The metal of a Badge's rim, from easiest to hardest to earn. */
export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum';
export type BadgeShape = 'medal' | 'hexagon' | 'shield';
/** The picture on a Badge's face. Course Badges show a monogram instead. */
export type BadgeEmblem = 'cap' | 'hundred' | 'flame' | 'puzzle' | 'books' | 'summit' | 'bolt' | 'crown' | 'star';

export interface Badge {
  id: string;
  kind: 'milestone' | 'course';
  /** Decorative; used in short text such as announcements, never alone. */
  icon: string;
  title: string;
  /** What it was awarded for. */
  description: string;
  /** How to earn it, shown while it isn't earned yet. */
  hint: string;
  tier: BadgeTier;
  shape: BadgeShape;
  /** Hue (0–360) of the enamel face. */
  hue: number;
  emblem?: BadgeEmblem;
  /** Up to three letters, for Course Badges. */
  monogram?: string;
}

type MilestoneBadge = Badge & { kind: 'milestone' };

const MILESTONES: readonly MilestoneBadge[] = [
  {
    id: 'first-lesson',
    kind: 'milestone',
    icon: '🎓',
    title: 'First Lesson',
    description: 'Passed your first Lesson Quiz.',
    hint: 'Pass any Lesson Quiz.',
    tier: 'bronze',
    shape: 'medal',
    hue: 262,
    emblem: 'cap',
  },
  {
    id: 'hands-on',
    kind: 'milestone',
    icon: '🧩',
    title: 'Hands-on',
    description: 'Completed your first Challenge.',
    hint: 'Complete any Challenge or Terminal Lab.',
    tier: 'bronze',
    shape: 'hexagon',
    hue: 168,
    emblem: 'puzzle',
  },
  {
    id: 'on-a-roll',
    kind: 'milestone',
    icon: '🔥',
    title: 'On a roll',
    description: 'Answered 5 Questions in a row correctly in one Attempt.',
    hint: 'Answer 5 Questions in a row correctly in one Attempt.',
    tier: 'silver',
    shape: 'shield',
    hue: 16,
    emblem: 'flame',
  },
  {
    id: 'ten-lessons',
    kind: 'milestone',
    icon: '📚',
    title: 'Ten Lessons',
    description: 'Completed 10 Lessons.',
    hint: 'Complete 10 Lessons, in any Courses.',
    tier: 'silver',
    shape: 'medal',
    hue: 212,
    emblem: 'books',
  },
  {
    id: 'ten-challenges',
    kind: 'milestone',
    icon: '⚡',
    title: 'Ten Challenges',
    description: 'Completed 10 Challenges or Terminal Labs.',
    hint: 'Complete 10 Challenges or Terminal Labs.',
    tier: 'silver',
    shape: 'hexagon',
    hue: 190,
    emblem: 'bolt',
  },
  {
    id: 'perfect-score',
    kind: 'milestone',
    icon: '💯',
    title: 'Perfect score',
    description: 'Answered every Question in a Quiz correctly.',
    hint: 'Answer every Question in a Quiz correctly.',
    tier: 'gold',
    shape: 'shield',
    hue: 145,
    emblem: 'hundred',
  },
  {
    id: 'thousand-points',
    kind: 'milestone',
    icon: '⭐',
    title: '1,000 points',
    description: 'Earned 1,000 points.',
    hint: 'Earn 1,000 points from Quizzes, Challenges and Terminal Labs.',
    tier: 'gold',
    shape: 'hexagon',
    hue: 42,
    emblem: 'star',
  },
  {
    id: 'fifty-lessons',
    kind: 'milestone',
    icon: '🏔',
    title: 'Fifty Lessons',
    description: 'Completed 50 Lessons.',
    hint: 'Complete 50 Lessons, in any Courses.',
    tier: 'gold',
    shape: 'medal',
    hue: 228,
    emblem: 'summit',
  },
  {
    id: 'three-courses',
    kind: 'milestone',
    icon: '👑',
    title: 'Three Courses',
    description: 'Completed 3 Courses.',
    hint: 'Complete 3 Courses: every Lesson, and the Course Quiz passed.',
    tier: 'platinum',
    shape: 'shield',
    hue: 288,
    emblem: 'crown',
  },
];

/** Milestones that follow from Progress alone, so they can be awarded (or shown) whenever it qualifies. */
const MILESTONE_RULES: Readonly<Record<string, (p: Progress) => boolean>> = {
  'ten-lessons': (p) => p.completedLessons.length >= 10,
  'fifty-lessons': (p) => p.completedLessons.length >= 50,
  'ten-challenges': (p) => Object.keys(p.challengePoints).length >= 10,
  'three-courses': (p) => p.completedCourses.length >= 3,
  'thousand-points': (p) => totalPoints(p) >= 1000,
};

export const COURSE_COMPLETE_PREFIX = 'course-complete:';

export const courseBadgeId = (course: string) => `${COURSE_COMPLETE_PREFIX}${course}`;

/** The enamel hue for each Subject's Course Badges; others fall back to a rose. */
const SUBJECT_HUES: Readonly<Record<string, number>> = {
  technology: 205,
  'development-fundamentals': 268,
  'leadership-and-management': 24,
};

const SMALL_WORDS = new Set(['a', 'an', 'and', 'the', 'of', 'in', 'to', 'for', 'with', 'on', '&']);

/** "API Design" → "AD", "Kubernetes in the Cloud" → "KC", "Docker" → "D". */
export function monogramFor(title: string): string {
  const words = title
    .split(/[\s/-]+/)
    .map((w) => w.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter((w) => w && !SMALL_WORDS.has(w.toLowerCase()));
  if (words.length === 0) return '★';
  return words
    .slice(0, 3)
    .map((w) => (w[0] ?? '').toUpperCase())
    .join('');
}

/** What a Course Badge needs to know about its Course. */
export interface BadgeCourse {
  id: string;
  title: string;
  subject?: string | undefined;
}

function courseBadge(course: BadgeCourse): Badge {
  const { id, title, subject } = course;
  return {
    id: courseBadgeId(id),
    kind: 'course',
    icon: '🏆',
    title: `${title} Course complete`,
    description: `Completed every Lesson and passed the ${title} Course Quiz.`,
    hint: `Complete every Lesson in ${title} and pass its Course Quiz.`,
    tier: 'gold',
    shape: 'medal',
    hue: (subject ? SUBJECT_HUES[subject] : undefined) ?? 338,
    monogram: monogramFor(title),
  };
}

/**
 * Looks up a Badge by id. `courseTitles` turns `course-complete:docker` into
 * "Docker Course complete" (and `courseSubjects` gives it its Subject's colour); unknown ids (e.g. from a newer progress file) give
 * a generic Badge rather than an error.
 */
export function badgeFor(
  id: string,
  courseTitles: Readonly<Record<string, string>> = {},
  courseSubjects: Readonly<Record<string, string>> = {},
): Badge {
  const known = MILESTONES.find((b) => b.id === id);
  if (known) return known;
  if (id.startsWith(COURSE_COMPLETE_PREFIX)) {
    const course = id.slice(COURSE_COMPLETE_PREFIX.length);
    return courseBadge({ id: course, title: courseTitles[course] ?? course, subject: courseSubjects[course] });
  }
  return {
    id,
    kind: 'milestone',
    icon: '🏅',
    title: id,
    description: 'A Badge you earned.',
    hint: 'A Badge from a newer version of Learn.',
    tier: 'bronze',
    shape: 'medal',
    hue: 250,
    emblem: 'star',
  };
}

export const ALL_MILESTONE_BADGES: readonly Badge[] = MILESTONES;

/** Every Badge there is: the Milestone Badges, then one Course Badge per Course, in the order given. */
export function allBadges(courses: readonly BadgeCourse[]): Badge[] {
  return [...MILESTONES, ...courses.map(courseBadge)];
}

/** Adds any Milestone Badges that Progress now qualifies for. Returns the same object if nothing changed. */
export function withMilestones(progress: Progress): Progress {
  const missing = Object.entries(MILESTONE_RULES)
    .filter(([id, qualifies]) => !progress.badges.includes(id) && qualifies(progress))
    .map(([id]) => id);
  return missing.length === 0 ? progress : { ...progress, badges: [...progress.badges, ...missing] };
}

/**
 * The ids of every Badge the Learner has: the ones stored, plus Milestones
 * their Progress already qualifies for (e.g. Progress from before a Milestone
 * existed).
 */
export function earnedBadgeIds(progress: Progress): Set<string> {
  return new Set(withMilestones(progress).badges);
}
