import { useEffect, useRef, useState } from 'react';
import type { LearningPreference } from '../../lib/progress/schema';
import { progressStore } from '../../lib/progress/store';
import type { PreferenceInfo } from '../../lib/preferences/info';
import { setLearningPreferences, watchPreferences } from '../../lib/preferences/usePreferences';
import { readAloud } from '../../lib/read-aloud/service';
import PreferenceChooser from './PreferenceChooser';

/**
 * The first-visit welcome screen (PRD §8.2): "How do you like to learn?" with
 * the four Learning Preference cards. Shown once; Skip or Escape means
 * Balanced. A native modal `<dialog>`, so focus stays inside it and Escape
 * works; nothing is read aloud unless the Learner presses a 🔊 button.
 */

function storageWorks(): boolean {
  try {
    const key = 'learn:storage-test';
    localStorage.setItem(key, '1');
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export default function WelcomeDialog({ preferences }: { preferences: PreferenceInfo[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const saved = useRef(false);
  const [chosen, setChosen] = useState<LearningPreference[]>([]);

  useEffect(() => {
    watchPreferences();
    // Once only; and not where it can't be remembered, or it would greet the Learner on every page.
    if (progressStore().get().preferences.welcomeSeen || !storageWorks()) return;
    if (location.pathname.startsWith('/learning-preferences')) return;
    dialog.current?.showModal();
  }, []);

  const finish = (learning: LearningPreference[]) => {
    saved.current = true;
    readAloud().stop();
    setLearningPreferences(learning);
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      className="dialog welcome"
      aria-labelledby="welcome-title"
      aria-describedby="welcome-intro"
      // Escape (or any other way of closing) without saving means Balanced.
      onClose={() => {
        if (!saved.current) finish([]);
      }}
    >
      <h2 id="welcome-title">How do you like to learn?</h2>
      <p id="welcome-intro">
        Choose any that sound like you. Every Lesson still has everything in it: your choice only changes what comes
        first. Not sure? Skip, and you’ll get a balanced mix. You can change this at any time in Settings.
      </p>
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault();
          finish(chosen);
        }}
      >
        <PreferenceChooser
          preferences={preferences}
          value={chosen}
          onChange={setChosen}
          idPrefix="welcome"
          legend="Choose any number"
          details
        />
        <p>
          <a href="/learning-preferences/">More about Learning Preferences</a>
        </p>
        <div className="dialog__actions">
          <button type="button" className="button button--secondary" onClick={() => finish([])}>
            Skip
          </button>
          <button type="submit" className="button">
            {chosen.length > 0 ? 'Save my choice' : 'Continue with a balanced mix'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
