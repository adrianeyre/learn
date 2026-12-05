import { useEffect, useRef, useSyncExternalStore } from 'react';
import { readAloud } from '../../lib/read-aloud/service';
import { readingFor } from '../../lib/read-aloud/reading';
import { voiceSettings } from '../../lib/read-aloud/lesson';
import { announcement, primaryButton } from './button-state';

/**
 * 🔊 controls for one block of text (PRD §7): Read aloud, then Pause/Resume
 * and Stop while reading (with "Getting voice…" and its progress while a voice
 * downloads the first time). Hidden where the browser can't speak at all,
 * and never starts until the Learner presses the button. The sentence being
 * read is highlighted; changing Step (see `lib/read-aloud/lesson.ts`) or
 * leaving the page stops reading. Speed and voice come from the settings.
 */
export interface ReadAloudControlsProps {
  /** Id of the element whose text is read. */
  target: string;
  /** What is read, for the button's accessible name, e.g. the Step title. */
  label: string;
}

const subscribe = (l: () => void) => readAloud().subscribe(l);
const idle = { status: 'idle', owner: null, sentence: -1 } as const;
const noop = () => () => {};

export default function ReadAloudControls({ target, label }: ReadAloudControlsProps) {
  // False on the server and before hydration, so controls never flash up where unsupported.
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
  const mine = state.owner === target;
  const playButton = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  const wasMine = useRef(false);

  // Stop removes the button that had focus; put focus back on "Read aloud".
  useEffect(() => {
    if (!mine && wasMine.current && refocus.current) playButton.current?.focus();
    wasMine.current = mine;
    refocus.current = false;
  }, [mine]);

  // An empty fragment, not null: Astro's React renderer only claims an island that returns a React element.
  // With null it falls through to the MDX renderer, which calls this outside React ("Invalid hook call").
  if (!supported) return <></>;

  const button = primaryButton(state, mine, 'Read aloud');
  const play = () => {
    const element = document.getElementById(target);
    if (!element) return;
    readAloud().speak(target, readingFor(element), { settings: voiceSettings });
  };

  return (
    <div className="read-aloud" role="group" aria-label={`Read aloud: ${label}`} data-read-aloud="skip">
      {/* One stable primary button (Read aloud → Pause → Resume), so keyboard focus stays put. */}
      <button
        ref={playButton}
        type="button"
        className="read-aloud__button"
        onClick={
          button.action === 'play'
            ? play
            : button.action === 'pause'
              ? () => readAloud().pause()
              : button.action === 'resume'
                ? () => readAloud().resume()
                : undefined
        }
        aria-disabled={button.action === 'wait' ? true : undefined}
        aria-label={!mine ? `Read aloud: ${label}` : undefined}
      >
        <span aria-hidden="true">{button.icon} </span>
        {button.text}
      </button>
      {mine ? (
        <button
          type="button"
          className="read-aloud__button"
          onClick={() => {
            refocus.current = true;
            readAloud().stop();
          }}
        >
          <span aria-hidden="true">⏹ </span>Stop
        </button>
      ) : null}
      <span className="visually-hidden" aria-live="polite">
        {announcement(state, mine, 'Reading aloud')}
      </span>
    </div>
  );
}
