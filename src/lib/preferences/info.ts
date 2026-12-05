import type { LearningPreference } from '../progress/schema';

/**
 * The explanation of one Learning Preference (PRD §8.3), authored as MDX in
 * `src/content/learning-preferences/<preference>.mdx` and shown on the
 * welcome screen's "What's this?" expanders and the Learning Preferences page.
 */
export interface PreferenceInfo {
  id: LearningPreference;
  name: string;
  icon: string;
  /** What it means, in one sentence. */
  means: string;
  /** Three "This might be you if…" examples. */
  examples: string[];
  /** What changes on this site (PRD §8.4). */
  changes: string[];
  /** Text alternative for the preview mock-up. */
  preview: string;
}
