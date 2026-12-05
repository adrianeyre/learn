import { defaultProgress, PROGRESS_VERSION } from './schema';
import type { LayoutChoice, LearningPreference, Progress } from './schema';
import { DEFAULT_VOICE, isVoiceId } from '../read-aloud/voices';

/**
 * Migrations from each old schema version to the next. When the shape of
 * Progress changes: bump PROGRESS_VERSION, add `[oldVersion]: (old) => new`
 * here, and add a test. Old data is never thrown away if it can be migrated.
 */
export type Migration = (old: Record<string, unknown>) => Record<string, unknown>;

export const MIGRATIONS: Record<number, Migration> = {
  // v2 adds Completed Courses and Quiz points (Quiz and Points & Badges, #40–#42).
  // v1 kept Challenge points per Lesson; they now live per Challenge, so keep
  // the old totals under the Lesson id rather than losing them.
  1: (v1) => ({ ...v1, version: 2, completedCourses: [], quizPoints: {} }),
  // v3 replaces the device voice name (or null for automatic) with one of six
  // voice choices. Device voice names don't carry across devices, so everyone
  // starts on the default, British male.
  2: (v2) => {
    const prefs = isRecord(v2['preferences']) ? v2['preferences'] : {};
    const readAloud = isRecord(prefs['readAloud']) ? prefs['readAloud'] : {};
    return { ...v2, version: 3, preferences: { ...prefs, readAloud: { ...readAloud, voice: DEFAULT_VOICE } } };
  },
};

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

function numbers(v: unknown): Record<string, number> {
  if (!isRecord(v)) return {};
  return Object.fromEntries(Object.entries(v).filter((e): e is [string, number] => Number.isFinite(e[1])));
}

function texts(v: unknown): Record<string, string> {
  if (!isRecord(v)) return {};
  return Object.fromEntries(Object.entries(v).filter((e): e is [string, string] => typeof e[1] === 'string'));
}

const PREFERENCES: readonly LearningPreference[] = ['visual', 'listening', 'reading-writing', 'hands-on'];
const LAYOUTS: readonly LayoutChoice[] = ['scene-first', 'balanced', 'text-first'];

/** Fills gaps and drops values of the wrong type, so a damaged store never breaks the site. */
export function normalise(value: Record<string, unknown>): Progress {
  const base = defaultProgress();
  const prefs = isRecord(value['preferences']) ? value['preferences'] : {};
  const readAloud = isRecord(prefs['readAloud']) ? prefs['readAloud'] : {};
  const rate = readAloud['rate'];
  return {
    version: PROGRESS_VERSION,
    completedLessons: [...new Set(strings(value['completedLessons']))],
    passedCourseQuizzes: [...new Set(strings(value['passedCourseQuizzes']))],
    completedCourses: [...new Set(strings(value['completedCourses']))],
    bestScores: numbers(value['bestScores']),
    quizPoints: numbers(value['quizPoints']),
    challengePoints: numbers(value['challengePoints']),
    badges: [...new Set(strings(value['badges']))],
    notes: texts(value['notes']),
    preferences: {
      // Kept in the order chosen: the first one chosen decides the layout (PRD §8.4).
      learning: [
        ...new Set(
          strings(prefs['learning']).filter((p): p is LearningPreference =>
            PREFERENCES.includes(p as LearningPreference),
          ),
        ),
      ],
      welcomeSeen: prefs['welcomeSeen'] === true,
      layout: LAYOUTS.includes(prefs['layout'] as LayoutChoice) ? (prefs['layout'] as LayoutChoice) : null,
      readAloud: {
        rate: typeof rate === 'number' && [0.75, 1, 1.25, 1.5].includes(rate) ? rate : base.preferences.readAloud.rate,
        voice: isVoiceId(readAloud['voice']) ? readAloud['voice'] : base.preferences.readAloud.voice,
        autoRead: typeof readAloud['autoRead'] === 'boolean' ? readAloud['autoRead'] : null,
      },
      sound: prefs['sound'] === true,
      theme: prefs['theme'] === 'light' || prefs['theme'] === 'dark' ? prefs['theme'] : 'system',
    },
  };
}

/**
 * Turns whatever was in storage into current-version Progress. Unknown,
 * unversioned or newer-than-supported data falls back to a fresh Progress.
 */
export function migrate(
  raw: unknown,
  migrations: Record<number, Migration> = MIGRATIONS,
  target: number = PROGRESS_VERSION,
): Progress {
  if (!isRecord(raw) || typeof raw['version'] !== 'number' || !Number.isInteger(raw['version'])) {
    return defaultProgress();
  }
  let version = raw['version'];
  if (version > target || version < 1) return defaultProgress();
  let data: Record<string, unknown> = raw;
  while (version < target) {
    const step = migrations[version];
    if (!step) return defaultProgress();
    data = step(data);
    version += 1;
  }
  return normalise(data);
}
