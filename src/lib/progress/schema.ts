/**
 * The Learner's Progress (PRD §9.2, ADR 0003), stored in the browser only.
 * Bump `PROGRESS_VERSION` and add a migration in `migrate.ts` whenever the
 * shape changes.
 */

export const PROGRESS_VERSION = 3;
export const PROGRESS_STORAGE_KEY = 'learn:progress';

import { DEFAULT_VOICE } from '../read-aloud/voices';
import type { VoiceId } from '../read-aloud/voices';

export type LearningPreference = 'visual' | 'listening' | 'reading-writing' | 'hands-on';
export type Theme = 'system' | 'light' | 'dark';
/** The Lesson's Scene/text split (PRD §5.4, §8.4). */
export type LayoutChoice = 'scene-first' | 'balanced' | 'text-first';

export interface ProgressV3 {
  version: 3;
  /** Lesson ids (`<course>/<lesson>`) whose Lesson Quiz has been passed. */
  completedLessons: string[];
  /** Course slugs whose Course Quiz has been passed. */
  passedCourseQuizzes: string[];
  /** Course slugs that are Completed Courses: every Lesson completed and the Course Quiz passed. */
  completedCourses: string[];
  /** Quiz id (a Lesson id, or `course:<course>`) → best score as a percentage (0–100). */
  bestScores: Record<string, number>;
  /** Quiz id → best points from one Attempt. */
  quizPoints: Record<string, number>;
  /** Challenge key (`<course>/<lesson>/<challenge>`) → best points earned. */
  challengePoints: Record<string, number>;
  /** Badge ids earned. */
  badges: string[];
  /** Lesson id → the Learner's own Notes. */
  notes: Record<string, string>;
  preferences: {
    /** Empty means Balanced. */
    learning: LearningPreference[];
    /** Whether the welcome screen has been seen (chosen or skipped). */
    welcomeSeen: boolean;
    /** The Learner's own layout choice from the layout toggle; null follows the Learning Preference. */
    layout: LayoutChoice | null;
    /**
     * `voice` is one of the six voice choices (British male by default).
     * `autoRead` null follows the Learning Preference (on for Listening).
     */
    readAloud: { rate: number; voice: VoiceId; autoRead: boolean | null };
    sound: boolean;
    theme: Theme;
  };
}

export type Progress = ProgressV3;

export function defaultProgress(): Progress {
  return {
    version: PROGRESS_VERSION,
    completedLessons: [],
    passedCourseQuizzes: [],
    completedCourses: [],
    bestScores: {},
    quizPoints: {},
    challengePoints: {},
    badges: [],
    notes: {},
    preferences: {
      learning: [],
      welcomeSeen: false,
      layout: null,
      readAloud: { rate: 1, voice: DEFAULT_VOICE, autoRead: null },
      sound: false,
      theme: 'system',
    },
  };
}
