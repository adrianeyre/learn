import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './searching-and-sorting.meta';

/**
 * Data Structures & Algorithms · Searching & Sorting — a binary search over sixteen receipts. The slips stand in a
 * row, each a little taller than the last because they're sorted. A linear search checks ten of them before finding
 * the eleventh. Then binary search looks at the middle (the ninth), throws away the left half, looks at the
 * thirteenth, throws away the right end, and lands on the eleventh in three looks. Finally the whole row comes back
 * to show the sorted order that makes halving safe.
 */

const ORDER = [
  'look-at-every-receipt',
  'open-in-the-middle',
  'throw-away-half',
  'halve-again',
  'land-on-the-receipt',
  'sorted-makes-it-work',
] as const;
type Shot = (typeof ORDER)[number];

function reached(stepId: string | null, step: Shot): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as Shot) >= ORDER.indexOf(step);
}

const COUNT = 16;
const TARGET = 10;
const HIDDEN_Y = -2;
const SPACING = 0.95;

/** The x position of slip i, centred on the counter. */
const slipX = (i: number) => (i - (COUNT - 1) / 2) * SPACING;
/** Sorted: each slip is a little taller than the one before. */
const slipHeight = (i: number) => 0.6 + i * 0.09;

/** Which slips binary search has thrown away by this shot. */
function discarded(stepId: string | null, i: number): boolean {
  if (stepId === 'sorted-makes-it-work') return false;
  if (reached(stepId, 'land-on-the-receipt')) return i !== TARGET;
  if (reached(stepId, 'halve-again')) return i <= 8 || i >= 12;
  if (reached(stepId, 'throw-away-half')) return i <= 8;
  return false;
}

/** The slip the pointer is over in this shot, or null when it's put away. */
function pointerAt(stepId: string | null): number | null {
  switch (stepId) {
    case 'look-at-every-receipt':
      return TARGET;
    case 'open-in-the-middle':
      return 8;
    case 'throw-away-half':
      return 12;
    case 'halve-again':
      return TARGET;
    default:
      return null;
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const linear = stepId === 'look-at-every-receipt';
  const found = stepId === 'land-on-the-receipt';
  const pointer = pointerAt(stepId);

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The counter the receipts stand on */}
      <Block
        position={[0, 0.05, 0]}
        size={[COUNT * SPACING + 0.6, 0.1, 1.2]}
        color={palette.floor}
        reducedMotion={reducedMotion}
      />

      {Array.from({ length: COUNT }, (_, i) => {
        const h = slipHeight(i);
        const checked = linear && i < TARGET;
        const looking = pointer === i && !linear;
        const isFound = found && i === TARGET;
        const y = discarded(stepId, i) ? HIDDEN_Y : isFound ? h / 2 + 0.6 : checked ? h / 2 - 0.2 : h / 2 + 0.1;
        const color = isFound ? palette.yellow : looking ? palette.orange : checked ? palette.slate : palette.teal;
        const position: Vec3 = [slipX(i), y, 0];
        return (
          <Block
            key={i}
            position={position}
            size={[0.7, h, 0.12]}
            color={color}
            highlighted={highlight.has(`receipt-${i}`)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The pointer: where the search is looking now */}
      <Block
        position={pointer === null ? [0, HIDDEN_Y, 0] : [slipX(pointer), slipHeight(pointer) + 0.6, 0]}
        size={[0.35, 0.35, 0.35]}
        color={palette.violet}
        highlighted={highlight.has('pointer')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
