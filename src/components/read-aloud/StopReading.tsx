import { useSyncExternalStore } from 'react';
import { readAloud } from '../../lib/read-aloud/service';

/**
 * A large "Stop reading" button (PRD §7), shown whenever anything on the page
 * is being read aloud (getting the voice ready, playing or paused), so the
 * voice can always be stopped without hunting for the control that started it.
 * On a Lesson it sits at the far right of the Back/Next bar (`placement="bar"`);
 * on other pages it floats in the bottom-right corner, just above the footer.
 * Hidden while nothing is reading.
 */

export interface StopReadingProps {
  placement?: 'floating' | 'bar';
}

const subscribe = (l: () => void) => readAloud().subscribe(l);
const idle = { status: 'idle', owner: null, sentence: -1 } as const;
const noop = () => () => {};

export default function StopReading({ placement = 'floating' }: StopReadingProps) {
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

  // An empty fragment, not null: Astro's React renderer only claims an island that returns a React element.
  if (!supported || state.status === 'idle') return <></>;

  return (
    <div className={`stop-reading stop-reading--${placement}`} data-read-aloud="skip">
      <button
        type="button"
        className="button stop-reading__button"
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          readAloud().stop();
          // The button goes away with the reading; don't drop keyboard focus onto <body>.
          if (hadFocus) document.getElementById('main')?.focus({ preventScroll: true });
        }}
      >
        <span aria-hidden="true">⏹ </span>Stop reading
      </button>
    </div>
  );
}
