import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-data-structures-matter.meta';

/**
 * Data Structures & Algorithms · Why Data Structures Matter — the morning rush. The loyalty cards stand in one long
 * row (a list) and an arrow walks along every card while the queue at the till grows. A workbench with a hand-built
 * block, a built-in block and a stopwatch shows the Course's approach. Then the cards drop into eight pigeonholes (a
 * set), the arrow jumps straight to the right one and the queue shrinks. Last, the orders get a row of their own.
 */

const ORDER = [
  'same-job-two-speeds',
  'build-then-built-in',
  'meet-timeit',
  'a-list-checks-every-card',
  'swap-in-a-set',
  'choose-for-the-job',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const CARDS = 10;
const BUCKETS = 8;
const LAST = CARDS - 1;

function rowPosition(card: number): Vec3 {
  return [-5 + card * 0.6, 0.32, -1.5];
}

function bucketPosition(bucket: number): Vec3 {
  return [-4.4 + (bucket % 4) * 1.2, 0.05, -2.8 + Math.floor(bucket / 4) * 1.2];
}

function cardInBucket(card: number): Vec3 {
  const [x, , z] = bucketPosition(card % BUCKETS);
  return [x + (card >= BUCKETS ? 0.18 : -0.12), 0.42, z];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const rushing = stepId !== null;
  const bench = reached(stepId, 'build-then-built-in');
  const timing = stepId === 'meet-timeit';
  const inSet = reached(stepId, 'swap-in-a-set');
  const ordersRow = stepId === 'choose-for-the-job';
  const queueLength = !rushing ? 3 : inSet ? 2 : 8;

  const pointer: Vec3 = inSet
    ? [cardInBucket(LAST)[0], 1.2, cardInBucket(LAST)[2]]
    : rushing
      ? [rowPosition(LAST)[0], 1, -1.5]
      : [rowPosition(0)[0], 1, -1.5];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The till */}
      <Block
        position={[4, 0.6, -0.5]}
        size={[1.4, 1.2, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />

      {/* The queue of customers at the till */}
      {Array.from({ length: 8 }, (_, i) => (
        <Block
          key={`customer-${i}`}
          position={[4, i < queueLength ? 0.4 : HIDDEN_Y, 0.6 + i * 0.6]}
          size={[0.4, 0.8, 0.4]}
          color={palette.teal}
          highlighted={highlight.has('queue')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The pigeonholes of the set */}
      {Array.from({ length: BUCKETS }, (_, b) => {
        const [x, , z] = bucketPosition(b);
        return (
          <Block
            key={`bucket-${b}`}
            position={[x, inSet ? 0.05 : HIDDEN_Y, z]}
            size={[1, 0.1, 1]}
            color={palette.slate}
            highlighted={highlight.has('buckets')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The loyalty cards: a row (a list), then in their pigeonholes (a set) */}
      {Array.from({ length: CARDS }, (_, card) => (
        <Block
          key={`card-${card}`}
          position={inSet ? cardInBucket(card) : rowPosition(card)}
          size={[0.36, 0.6, 0.08]}
          color={palette.yellow}
          highlighted={highlight.has('cards') || (card === LAST && highlight.has('pointer'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The arrow that does the checking */}
      <Block
        position={pointer}
        size={[0.26, 0.26, 0.26]}
        color={palette.orange}
        highlighted={highlight.has('pointer')}
        reducedMotion={reducedMotion}
      />

      {/* The workbench: built by hand, built in, and the stopwatch */}
      <Block
        position={[-2, bench ? 0.2 : HIDDEN_Y, 2.6]}
        size={[3.4, 0.4, 1.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.1, bench ? 0.65 : HIDDEN_Y, 2.6]}
        size={[0.6, 0.5, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('handmade')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.9, bench ? 0.75 : HIDDEN_Y, 2.6]}
        size={[0.8, 0.7, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('built-in')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-2, bench ? (timing ? 1.5 : 0.65) : HIDDEN_Y, 2.6]}
        size={[0.45, 0.5, 0.16]}
        color={palette.yellow}
        highlighted={highlight.has('stopwatch')}
        reducedMotion={reducedMotion}
      />

      {/* The waiting orders: a row of their own, because order matters */}
      {Array.from({ length: 4 }, (_, i) => (
        <Block
          key={`order-${i}`}
          position={[2.6 + i * 0.5, ordersRow ? 0.2 : HIDDEN_Y, -2.4]}
          size={[0.36, 0.36, 0.36]}
          color={palette.pink}
          highlighted={highlight.has('order-row')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
