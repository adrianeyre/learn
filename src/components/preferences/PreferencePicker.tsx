import { useEffect } from 'react';
import { useProgress } from '../../lib/progress/useProgress';
import type { PreferenceInfo } from '../../lib/preferences/info';
import { describePreferences } from '../../lib/preferences/effects';
import { setLearningPreferences, watchPreferences } from '../../lib/preferences/usePreferences';
import PreferenceChooser from './PreferenceChooser';

/** Choose Learning Preferences on the Learning Preferences page; saved straight away. */
export default function PreferencePicker({ preferences }: { preferences: PreferenceInfo[] }) {
  const { preferences: current } = useProgress();
  useEffect(watchPreferences, []);
  return (
    <>
      <PreferenceChooser
        preferences={preferences}
        value={current.learning}
        onChange={setLearningPreferences}
        idPrefix="page-preference"
        legend="Choose any number, or none for a balanced mix"
      />
      <p className="settings__note" aria-live="polite">
        You’ve chosen: <strong>{describePreferences(current.learning)}</strong>. Saved in this browser.
      </p>
    </>
  );
}
