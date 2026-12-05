import { useState, useSyncExternalStore } from 'react';
import type { AnimationEvent } from 'react';
import { prefersReducedMotion } from '../../lib/scene/environment';

/**
 * Confetti for a correct answer (PRD §9.1, §11.1). Decorative only: the
 * result is always given as text and an icon too. Pieces fall and fade once,
 * with no flashing or strobing (2.3.1), and nothing renders at all under
 * `prefers-reduced-motion`.
 */

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
      query?.addEventListener('change', onChange);
      return () => query?.removeEventListener('change', onChange);
    },
    prefersReducedMotion,
    () => true,
  );
}

const COLOURS = ['#7c5cff', '#ff8a3d', '#1fb5a5', '#ff5d8f', '#ffc93c'];
const PIECES = 28;

/** Bursts confetti each time `burst` changes to a new non-zero value. */
export function Confetti({ burst }: { burst: number }) {
  const reduced = useReducedMotion();
  const [finished, setFinished] = useState(0);
  if (!burst || reduced || finished === burst) return null;
  return (
    <div className="confetti" aria-hidden="true" key={burst}>
      {Array.from({ length: PIECES }, (_, i) => (
        <span
          key={i}
          className="confetti__piece"
          onAnimationEnd={i === PIECES - 1 ? () => setFinished(burst) : undefined}
          style={{
            left: `${(i * 37) % 100}%`,
            background: COLOURS[i % COLOURS.length],
            animationDelay: `${(i % 7) * 40}ms`,
            ['--drift' as string]: `${((i * 53) % 120) - 60}px`,
            ['--spin' as string]: `${(i * 97) % 360}deg`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * A one-off shake for a wrong answer. Spread the result onto the element to
 * shake; nothing happens under reduced motion.
 */
export function useShake(trigger: number): {
  className: string | undefined;
  onAnimationEnd(event: AnimationEvent): void;
} {
  const reduced = useReducedMotion();
  const [settled, setSettled] = useState(0);
  return {
    className: trigger && !reduced && settled !== trigger ? 'shake' : undefined,
    onAnimationEnd(event) {
      if (event.animationName === 'shake') setSettled(trigger);
    },
  };
}
