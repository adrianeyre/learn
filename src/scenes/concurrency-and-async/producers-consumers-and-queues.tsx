import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './producers-consumers-and-queues.meta';

/**
 * Concurrency & Async · Producers, Consumers & Queues — two violet tills on the left and two orange baristas on the
 * right. In the middle, first a slate shared counter with orders left behind on it, then a long teal queue carrying
 * yellow orders from left to right. Two pink sentinels join the back of the queue, and a row of finished drinks
 * appears in front of the baristas.
 */

const ORDER = [
  'producers-and-consumers',
  'a-shared-counter',
  'what-went-wrong',
  'queue-queue',
  'the-tills-on-a-queue',
  'clean-shutdown',
  'task-done-and-join',
  'share-by-communicating',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const PAIR = [-1, 1];
const WAITING = [0, 1, 2, 3];
const DRINKS = [0, 1, 2, 3, 4, 5];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const counter = reached(stepId, 'a-shared-counter');
  const leftBehind = reached(stepId, 'what-went-wrong');
  const queue = reached(stepId, 'queue-queue');
  const sentinels = reached(stepId, 'clean-shutdown');
  const made = reached(stepId, 'task-done-and-join');
  const shared = counter && !queue;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Producers: two tills */}
      {PAIR.map((z) => (
        <Block
          key={`till-${z}`}
          position={[-5, 0.5, z]}
          size={[0.9, 1, 0.9]}
          color={palette.violet}
          highlighted={highlight.has('tills')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Consumers: two baristas, who step away early when the flag says "closed" */}
      {PAIR.map((z) => (
        <Block
          key={`barista-${z}`}
          position={[leftBehind && !queue ? 5.8 : 5, 0.5, z]}
          size={[0.5, 1, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('baristas')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The shared counter (a plain list) */}
      <Block
        position={[0, shared ? 0.4 : HIDDEN_Y, 0]}
        size={[3, 0.8, 2]}
        color={palette.slate}
        highlighted={highlight.has('counter')}
        reducedMotion={reducedMotion}
      />

      {/* The queue */}
      <Block
        position={[0, queue ? 0.2 : HIDDEN_Y, 0]}
        size={[8, 0.4, 1]}
        color={palette.teal}
        highlighted={highlight.has('queue')}
        reducedMotion={reducedMotion}
      />

      {/* Orders: on the shared counter, or travelling down the queue */}
      {WAITING.map((i) => (
        <Block
          key={`order-${i}`}
          position={queue ? [-1.5 + i * 1.2, 0.6, 0] : [-1 + (i % 2) * 2, counter ? 1 : HIDDEN_Y, i < 2 ? -0.5 : 0.5]}
          size={[0.6, 0.4, 0.6]}
          color={palette.yellow}
          highlighted={highlight.has('left-behind')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Sentinels: one CLOSED note per barista, at the back */}
      {[0, 1].map((i) => (
        <Block
          key={`sentinel-${i}`}
          position={[-3.4 + i * 0.7, sentinels ? 0.6 : HIDDEN_Y, 0]}
          size={[0.4, 0.5, 0.6]}
          color={palette.pink}
          highlighted={highlight.has('sentinels')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Every order made */}
      {DRINKS.map((i) => (
        <Block
          key={`made-${i}`}
          position={[2 + i * 0.7, made ? 0.25 : HIDDEN_Y, 2.4]}
          size={[0.4, 0.5, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('made')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
