import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './async-and-await.meta';

/**
 * Concurrency & Async · async and await — one orange barista (the event loop) in the middle of a ring of six yellow
 * cups (coroutines), with a teal clock beside it and a teal milk count behind. On the blocking Step a pink bar drops
 * over the barista and the clock sinks; on the fix Step the bar lifts and the cups rise together.
 */

const ORDER = [
  'one-barista-many-drinks',
  'coroutines',
  'the-event-loop',
  'the-async-kitchen',
  'blocking-freezes-the-loop',
  'await-the-machine',
  'sharing-without-locks',
  'when-to-use-async',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const CUPS = [0, 1, 2, 3, 4, 5];
const RING = 2.2;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const cups = reached(stepId, 'one-barista-many-drinks');
  const clock = reached(stepId, 'the-async-kitchen');
  const blocked = stepId === 'blocking-freezes-the-loop';
  const awaited = reached(stepId, 'await-the-machine');
  const milk = reached(stepId, 'sharing-without-locks');

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The event loop: one barista on one thread */}
      <Block
        position={[0, 0.65, 0]}
        size={[0.6, 1.3, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('loop')}
        reducedMotion={reducedMotion}
      />

      {/* Six coroutines in a ring; they rise together once the waits overlap */}
      {CUPS.map((i) => {
        const angle = (i / CUPS.length) * Math.PI * 2;
        const height = awaited ? 0.7 : 0.4;
        return (
          <Block
            key={`cup-${i}`}
            position={[Math.sin(angle) * RING, cups ? height / 2 : HIDDEN_Y, Math.cos(angle) * RING]}
            size={[0.5, height, 0.5]}
            color={palette.yellow}
            highlighted={highlight.has('cups')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The clock on the loop: it sinks while the loop is blocked */}
      <Block
        position={[1.2, clock ? (blocked ? 0.1 : 0.5) : HIDDEN_Y, 0.9]}
        size={[0.5, blocked ? 0.2 : 1, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('clock')}
        reducedMotion={reducedMotion}
      />

      {/* time.sleep: a bar that blocks the barista */}
      <Block
        position={[0, blocked ? 1.5 : HIDDEN_Y, 0]}
        size={[1.6, 0.25, 1.2]}
        color={palette.pink}
        highlighted={highlight.has('blocked')}
        reducedMotion={reducedMotion}
      />

      {/* The shared milk count */}
      <Block
        position={[-1, milk ? 0.6 : HIDDEN_Y, -1]}
        size={[0.6, 1.2, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('milk')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
