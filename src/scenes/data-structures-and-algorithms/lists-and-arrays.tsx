import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './lists-and-arrays.meta';

/**
 * Data Structures & Algorithms · Lists & Arrays — a row of numbered slots. Four orders fill a block of four; a
 * marker jumps straight to slot 2. A fifth order arrives at a full block, so a block of eight appears and the orders
 * move across. A rush order goes in at the front and every order shuffles one slot along. Two timer bars compare
 * the hand-made array with Python's list, a marker indexes slot 5 and a slice copies three orders into a new row.
 */

const ORDER = [
  'numbered-slots',
  'build-a-dynamic-array',
  'appending-is-fast',
  'inserting-at-the-front',
  'compare-with-list',
  'indexing-and-slicing',
  'using-lists-well',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const SMALL_Z = 0.8;
const BIG_Z = -1;
const ORDER_Y = 0.35;
const slotX = (slot: number) => -3.5 + slot;
const hidden = (x: number, z: number): Vec3 => [x, HIDDEN_Y, z];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const filled = reached(stepId, 'numbered-slots');
  const full = reached(stepId, 'build-a-dynamic-array');
  const moved = reached(stepId, 'appending-is-fast');
  const rushed = reached(stepId, 'inserting-at-the-front');
  const timed = stepId === 'compare-with-list';
  const indexing = stepId === 'numbered-slots' || stepId === 'indexing-and-slicing';
  const sliced = stepId === 'indexing-and-slicing';
  const ends = stepId === 'using-lists-well';

  // Where order n (0 to 3) sits: in the small block, then the big one, then one slot along after the rush order.
  const orderAt = (n: number): Vec3 => {
    if (!filled) return hidden(slotX(n), SMALL_Z);
    if (!moved) return [slotX(n), ORDER_Y, SMALL_Z];
    return [slotX(rushed ? n + 1 : n), ORDER_Y, BIG_Z];
  };
  const newOrder: Vec3 = !full
    ? hidden(slotX(5), SMALL_Z)
    : !moved
      ? [slotX(4) + 0.4, ORDER_Y, SMALL_Z + 0.9]
      : [slotX(rushed ? 5 : 4), ORDER_Y, BIG_Z];
  const rush: Vec3 = rushed ? [slotX(0), ORDER_Y, BIG_Z] : hidden(slotX(0) - 1.5, BIG_Z);
  const pointerSlot = stepId === 'numbered-slots' ? 2 : 5;
  const pointerZ = stepId === 'numbered-slots' ? SMALL_Z : BIG_Z;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The small block: four slots */}
      {[0, 1, 2, 3].map((slot) => (
        <Block
          key={`small-${slot}`}
          position={moved ? hidden(slotX(slot), SMALL_Z) : [slotX(slot), 0.06, SMALL_Z]}
          size={[0.9, 0.12, 0.9]}
          color={palette.slate}
          highlighted={highlight.has('small-block')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The big block: eight slots, twice the size */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((slot) => (
        <Block
          key={`big-${slot}`}
          position={full ? [slotX(slot), 0.06, BIG_Z] : hidden(slotX(slot), BIG_Z)}
          size={[0.9, 0.12, 0.9]}
          color={palette.slate}
          highlighted={highlight.has('big-block')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Orders 0 to 3 */}
      {[0, 1, 2, 3].map((n) => (
        <Block
          key={`order-${n}`}
          position={orderAt(n)}
          size={[0.55, 0.5, 0.55]}
          color={palette.teal}
          highlighted={highlight.has(`order-${n}`)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The fifth order, appended */}
      <Block
        position={newOrder}
        size={[0.55, 0.5, 0.55]}
        color={palette.teal}
        highlighted={highlight.has('new-order')}
        reducedMotion={reducedMotion}
      />

      {/* The rush order, inserted at the front */}
      <Block
        position={rush}
        size={[0.55, 0.5, 0.55]}
        color={palette.pink}
        highlighted={highlight.has('rush')}
        reducedMotion={reducedMotion}
      />

      {/* The index marker: straight down onto one slot */}
      <Block
        position={indexing ? [slotX(pointerSlot), 1.3, pointerZ] : hidden(slotX(pointerSlot), pointerZ)}
        size={[0.3, 0.6, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('pointer')}
        reducedMotion={reducedMotion}
      />

      {/* The slice: copies of the first three items, in a new row in front */}
      {[0, 1, 2].map((slot) => (
        <Block
          key={`slice-${slot}`}
          position={sliced ? [slotX(slot), 0.25, 1.6] : hidden(slotX(slot), 1.6)}
          size={[0.45, 0.4, 0.45]}
          color={slot === 0 ? palette.pink : palette.teal}
          highlighted={highlight.has('slice')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Timer bars: the hand-made array (tall, orange) and Python's list (short, teal) */}
      <Block
        position={timed ? [5, 1.4, -1.5] : [5, HIDDEN_Y, -1.5]}
        size={[0.6, 2.8, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('timer-hand')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={timed ? [6, 0.35, -1.5] : [6, HIDDEN_Y, -1.5]}
        size={[0.6, 0.7, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('timer-list')}
        reducedMotion={reducedMotion}
      />

      {/* Markers at the two ends: quick at the end, slow at the front */}
      <Block
        position={ends ? [slotX(6), 0.5, BIG_Z] : hidden(slotX(6), BIG_Z)}
        size={[0.25, 1, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('end-marker')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={ends ? [slotX(0) - 0.7, 0.5, BIG_Z] : hidden(slotX(0) - 0.7, BIG_Z)}
        size={[0.25, 1, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('front-marker')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
