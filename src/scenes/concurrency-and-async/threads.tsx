import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './threads.meta';

/**
 * Concurrency & Async · Threads — one kitchen (a slate outline, the process) with a main thread at the front and six
 * orange barista threads in a row, each with a yellow order. A violet shelf of six slots shows safe sharing; one teal
 * milk counter in the middle shows risky sharing (it sinks by one step, not six). A short stacked timeline compares
 * with the one-at-a-time row.
 */

const ORDER = [
  'what-is-a-thread',
  'start-and-join',
  'a-thread-per-order',
  'measure-the-speed-up',
  'threads-share-memory',
  'shared-memory-is-risky',
  'using-threads-well',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const BARISTAS = [0, 1, 2, 3, 4, 5];
const X = (i: number): number => -3.75 + i * 1.5;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const threads = reached(stepId, 'what-is-a-thread');
  const orders = reached(stepId, 'a-thread-per-order');
  const timeline = reached(stepId, 'measure-the-speed-up');
  const shelf = reached(stepId, 'threads-share-memory');
  const counter = reached(stepId, 'shared-memory-is-risky');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The process: one kitchen floor */}
      <Block position={[0, 0.03, 0]} size={[10, 0.06, 6.4]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The main thread, at the front */}
      <Block
        position={[0, 0.6, 2.6]}
        size={[0.55, 1.2, 0.55]}
        color={palette.orange}
        highlighted={highlight.has('main')}
        reducedMotion={reducedMotion}
      />

      {/* Six barista threads, each with its own order */}
      {BARISTAS.map((i) => (
        <Block
          key={`barista-${i}`}
          position={[X(i), threads ? 0.5 : HIDDEN_Y, 0.6]}
          size={[0.5, 0.9, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('baristas')}
          reducedMotion={reducedMotion}
        />
      ))}
      {BARISTAS.map((i) => (
        <Block
          key={`order-${i}`}
          position={[X(i), orders ? 0.2 : HIDDEN_Y, 1.4]}
          size={[0.6, 0.3, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('orders')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Timeline: the six waits stacked together */}
      {BARISTAS.map((i) => (
        <Block
          key={`wait-${i}`}
          position={[-4.4, timeline ? 0.12 + i * 0.16 : HIDDEN_Y, 3.6]}
          size={[0.9, 0.14, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('timeline')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The shelf: one slot per barista */}
      <Block
        position={[0, shelf ? 1.9 : HIDDEN_Y, -1.6]}
        size={[9.4, 0.12, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('shelf')}
        reducedMotion={reducedMotion}
      />
      {BARISTAS.map((i) => (
        <Block
          key={`slot-${i}`}
          position={[X(i), shelf ? 2.15 : HIDDEN_Y, -1.6]}
          size={[0.4, 0.38, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('shelf')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The shared milk count: it only drops one step */}
      <Block
        position={[0, counter ? 0.75 : HIDDEN_Y, -0.4]}
        size={[0.9, 1.5, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('counter')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
