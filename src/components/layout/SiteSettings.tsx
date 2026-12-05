import { useEffect, useRef, useState } from 'react';
import { useProgress } from '../../lib/progress/useProgress';
import type { PreferenceInfo } from '../../lib/preferences/info';
import { describePreferences } from '../../lib/preferences/effects';
import { setLearningPreferences, watchPreferences } from '../../lib/preferences/usePreferences';
import PreferenceChooser from '../preferences/PreferenceChooser';
import ReadAloudSettings from '../read-aloud/ReadAloudSettings';
import type { Theme } from '../../lib/progress/schema';
import { progressStore } from '../../lib/progress/store';
import { applyTheme, THEME_CHOICES } from '../../lib/theme';

const setTheme = (theme: Theme) => progressStore().update((p) => ({ ...p, preferences: { ...p.preferences, theme } }));

/**
 * The header's Settings (PRD §7, §8.2): change Learning Preference, the theme
 * (System, Light or Dark; System by default, and only here) and the Read Aloud speed, voice and auto-read at any time. A disclosure: the button
 * shows and hides the panel, and Escape closes it and returns focus.
 */
export default function SiteSettings({ preferences }: { preferences: PreferenceInfo[] }) {
  const progress = useProgress();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const learning = progress.preferences.learning;
  const theme = progress.preferences.theme;

  useEffect(watchPreferences, []);
  // The boot script sets the saved theme before first paint; this keeps it in step after a change here or in another tab.
  useEffect(() => applyTheme(theme), [theme]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    <div className="site-settings">
      <button
        ref={button}
        type="button"
        className="theme-toggle"
        aria-expanded={open}
        aria-controls="site-settings-panel"
        onClick={() => setOpen((o) => !o)}
        // Focus stays on this button after opening the panel, so Escape closes it from here too.
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation();
            close();
          }
        }}
      >
        <span aria-hidden="true" className="theme-toggle__icon">
          ⚙️
        </span>
        Settings
      </button>
      {/* Escape is a shortcut for the Close button. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <section
        id="site-settings-panel"
        className="site-settings__panel"
        aria-labelledby="site-settings-title"
        hidden={!open}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            close();
          }
        }}
      >
        <h2 id="site-settings-title" className="site-settings__title">
          Settings
        </h2>
        <PreferenceChooser
          preferences={preferences}
          value={learning}
          onChange={setLearningPreferences}
          idPrefix="settings-preference"
          legend={`Learning Preference: ${describePreferences(learning)}`}
        />
        <p className="settings__note">
          Choose any number, or none for a balanced mix. It only changes what comes first; nothing is ever hidden.{' '}
          <a href="/learning-preferences/">What do these mean?</a>
        </p>
        <fieldset className="segmented settings__field">
          <legend className="settings__label">Theme</legend>
          <div className="segmented__options">
            {THEME_CHOICES.map((c) => (
              <label key={c.id} className="segmented__option">
                <input
                  type="radio"
                  name="settings-theme"
                  value={c.id}
                  checked={theme === c.id}
                  onChange={() => setTheme(c.id)}
                />
                <span>
                  <span aria-hidden="true" className="segmented__icon">
                    {c.icon}
                  </span>
                  {c.label}
                </span>
              </label>
            ))}
          </div>
          <p className="settings__note">System follows your device’s light or dark setting.</p>
        </fieldset>
        <ReadAloudSettings idPrefix="settings-read-aloud" />
        <div className="dialog__actions">
          <button type="button" className="button button--secondary" onClick={close}>
            Close
          </button>
        </div>
      </section>
    </div>
  );
}
