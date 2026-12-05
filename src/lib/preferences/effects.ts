import type { LayoutChoice, LearningPreference, Progress } from '../progress/schema';

/**
 * What each Learning Preference changes (PRD §8.4, ADR 0011). Preferences only
 * change emphasis and defaults: nothing here ever hides content or changes a
 * Quiz. Several preferences combine; for the Scene/text split the first one
 * chosen wins, and the Learner's own layout toggle beats both.
 */

export const LEARNING_PREFERENCES = [
  'visual',
  'listening',
  'reading-writing',
  'hands-on',
] as const satisfies readonly LearningPreference[];

export const PREFERENCE_LABELS: Record<LearningPreference, string> = {
  visual: 'Visual',
  listening: 'Listening',
  'reading-writing': 'Reading & Writing',
  'hands-on': 'Hands-on',
};

/** The Scene/text split each preference asks for; null means no opinion. */
export const PREFERENCE_LAYOUT: Record<LearningPreference, LayoutChoice | null> = {
  visual: 'scene-first',
  listening: null,
  'reading-writing': 'text-first',
  'hands-on': null,
};

export const LAYOUT_LABELS: Record<LayoutChoice, string> = {
  'scene-first': 'Scene first',
  balanced: 'Balanced',
  'text-first': 'Text first',
};

/**
 * The Lesson layout: the Learner's own toggle if set, otherwise the first
 * chosen preference that has a layout, otherwise Balanced (50/50).
 */
export function layoutFor(learning: readonly LearningPreference[], manual: LayoutChoice | null): LayoutChoice {
  if (manual) return manual;
  for (const preference of learning) {
    const layout = PREFERENCE_LAYOUT[preference];
    if (layout) return layout;
  }
  return 'balanced';
}

export interface Effects {
  layout: LayoutChoice;
  // 👀 Visual: key terms labelled in the "How it fits together" clip
  keyTermLabel: boolean;
  // 👂 Listening
  autoRead: boolean;
  readWholeLessonProminent: boolean;
  // 📝 Reading & Writing
  keyPointsEmphasised: boolean;
  notesProminent: boolean;
  cheatsheetsAtTop: boolean;
  // 🖐 Hands-on
  tryItExpanded: boolean;
  /** Preference Blocks shown expanded; every other block is collapsed, never hidden. */
  expandedBlocks: LearningPreference[];
}

export type PreferenceSettings = Pick<Progress['preferences'], 'learning' | 'layout'> & {
  readAloud: Pick<Progress['preferences']['readAloud'], 'autoRead'>;
};

export function effectsFor(preferences: PreferenceSettings): Effects {
  const has = (p: LearningPreference) => preferences.learning.includes(p);
  const visual = has('visual');
  const listening = has('listening');
  const readingWriting = has('reading-writing');
  const handsOn = has('hands-on');
  return {
    layout: layoutFor(preferences.learning, preferences.layout),
    keyTermLabel: visual,
    // On by default for Listening, but always switchable on or off on its own.
    autoRead: preferences.readAloud.autoRead ?? listening,
    readWholeLessonProminent: listening,
    keyPointsEmphasised: readingWriting,
    notesProminent: readingWriting,
    cheatsheetsAtTop: readingWriting,
    tryItExpanded: handsOn,
    expandedBlocks: LEARNING_PREFERENCES.filter(has),
  };
}

/** "Visual and Hands-on", or "Balanced" when nothing is chosen. */
export function describePreferences(learning: readonly LearningPreference[]): string {
  if (learning.length === 0) return 'Balanced';
  const names = learning.map((p) => PREFERENCE_LABELS[p]);
  return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

/** Adds or removes a preference, keeping the order they were chosen in. */
export function togglePreference(
  learning: readonly LearningPreference[],
  preference: LearningPreference,
  on: boolean,
): LearningPreference[] {
  const without = learning.filter((p) => p !== preference);
  return on ? [...without, preference] : without;
}
