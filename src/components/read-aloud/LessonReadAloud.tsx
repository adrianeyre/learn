import { useEffect, useSyncExternalStore } from 'react';
import { readAloud } from '../../lib/read-aloud/service';
import { lessonReader } from '../../lib/read-aloud/lesson';
import { stepStore } from '../../lib/lesson/step-store';
import { useEffects } from '../../lib/preferences/usePreferences';

/**
 * The far right of a Lesson's Back/Next bar (PRD §7): one button in one place.
 * "🔊 Read aloud" reads the Lesson from the page that's showing, moving on page
 * by page (as "Read whole Lesson" does). While anything on the page is being
 * read aloud (getting the voice ready, playing or paused) the same button is
 * "⏹ Stop reading", so the voice can always be stopped from the same spot, and
 * keyboard focus stays put. Filled and prominent for Listening (PRD §8.4);
 * hidden where the browser can't speak at all. It also watches the pages:
 * moving on stops reading, or reads the new page when auto-read (a Read Aloud
 * setting) is on.
 */

const subscribe = (l: () => void) => readAloud().subscribe(l);
const idle = { status: 'idle', owner: null, sentence: -1 } as const;
const noop = () => () => {};

export default function LessonReadAloud() {
  const supported = useSyncExternalStore(
    noop,
    () => readAloud().supported,
    () => false,
  );
  const state = useSyncExternalStore(
    subscribe,
    () => readAloud().get(),
    () => idle,
  );
  const effects = useEffects();

  // The page's watcher: moving to another page stops reading, or reads it when auto-read is on (in Settings).
  useEffect(() => lessonReader().watchSteps(), []);

  // An empty fragment, not null: Astro's React renderer only claims an island that returns a React element.
  if (!supported) return <></>;
  const reading = state.status !== 'idle';

  return (
    <div className="bar-read-aloud" data-read-aloud="skip">
      <button
        type="button"
        className={reading || effects.readWholeLessonProminent ? 'button' : 'button button--secondary'}
        data-reading={reading ? '' : undefined}
        onClick={() => (reading ? readAloud().stop() : lessonReader().readWholeLesson(stepStore.get().index))}
      >
        <span aria-hidden="true">{reading ? '⏹ ' : '🔊 '}</span>
        <span className="bar-read-aloud__text">{reading ? 'Stop reading' : 'Read aloud'}</span>
      </button>
      <span className="visually-hidden" aria-live="polite">
        {reading ? 'Reading aloud. Press Stop reading to stop.' : ''}
      </span>
    </div>
  );
}
