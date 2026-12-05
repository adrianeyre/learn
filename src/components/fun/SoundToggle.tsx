import { useState } from 'react';
import { progressStore } from '../../lib/progress/store';
import { useProgress } from '../../lib/progress/useProgress';
import { playSound } from '../../lib/fun/sound';

/**
 * Sound effects on/off (PRD §9.1): off on first visit, kept in Progress. A
 * toggle button whose pressed state is part of its accessible name and state,
 * with the change also announced in a live region.
 */
export default function SoundToggle() {
  const { preferences } = useProgress();
  const on = preferences.sound;
  const [announcement, setAnnouncement] = useState('');

  const toggle = () => {
    const next = !on;
    progressStore().update((p) => ({ ...p, preferences: { ...p.preferences, sound: next } }));
    setAnnouncement(next ? 'Sound effects on' : 'Sound effects off');
    // A short confirmation tone, only ever after the Learner turns sound on.
    if (next) playSound('correct');
  };

  return (
    <span className="sound-toggle">
      <button type="button" className="theme-toggle" aria-pressed={on} onClick={toggle}>
        <span aria-hidden="true" className="theme-toggle__icon">
          {on ? '🔔' : '🔕'}
        </span>
        Sound effects
      </button>
      <span className="visually-hidden" aria-live="polite">
        {announcement}
      </span>
    </span>
  );
}
