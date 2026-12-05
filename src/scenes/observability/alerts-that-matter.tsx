import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './alerts-that-matter.meta';

/**
 * Observability · Alerts That Matter — the café's 20 orders as columns as tall as each order took, a 500 ms
 * threshold across them, an error budget bar that drains when orders 9 and 17 fail, and an alarm that lights up on
 * the symptom while the causes at the back (the oven, the oat milk) stay grey.
 */

/** How long each of the usual 20 orders took, in ms, from a real run of python load.py at lesson-9-done. */
const ORDER_MS = [446, 60, 202, 108, 403, 108, 409, 158, 27, 104, 159, 19, 104, 410, 106, 369, 14, 65, 73, 67];
/** Orders 9 and 17, the blueberry muffins, fail with 502 Bad Gateway. */
const FAILED = new Set([8, 16]);
/** 250 ms per unit of height, so the 500 ms threshold sits at 2. */
const MS_PER_UNIT = 250;
const THRESHOLD_Y = 500 / MS_PER_UNIT;
const SPACING = 0.5;
const COLUMN_WIDTH = 0.34;

const BUDGET_X = -6.6;
const BUDGET: Vec3 = [0.9, 2.4, 0.9];
const ALARM_X = 6.6;

function columnX(i: number): number {
  return (i - (ORDER_MS.length - 1) / 2) * SPACING;
}

/** How much of the budget bar is left above the floor: 1 is full, 0 is gone (sunk below the floor). */
function budgetLeft(stepId: string | null): number {
  switch (stepId) {
    case 'check-against-the-metrics':
    case 'alert-on-symptoms':
      return 0;
    case 'burn-rate':
      return 0.33;
    default:
      return 1;
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const checked = stepId === 'check-against-the-metrics' || stepId === 'alert-on-symptoms' || stepId === 'burn-rate';
  const showThreshold = stepId !== null && stepId !== 'what-customers-feel' && stepId !== 'objectives-and-budgets';
  const alarmOn = stepId === 'alert-on-symptoms' || stepId === 'burn-rate';
  const left = budgetLeft(stepId);
  // The bar keeps its size and sinks into the floor as the budget is spent.
  const budgetY = BUDGET[1] / 2 - (1 - left) * (BUDGET[1] + 0.2);

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The orders: one column each, as tall as the order took */}
      {ORDER_MS.map((ms, i) => {
        const failed = checked && FAILED.has(i);
        const height = Math.max(0.08, ms / MS_PER_UNIT);
        return (
          <Block
            key={`order-${i}`}
            position={[columnX(i), height / 2, 0]}
            size={[COLUMN_WIDTH, height, COLUMN_WIDTH]}
            color={failed ? palette.pink : palette.teal}
            highlighted={highlight.has('orders') || (failed && highlight.has('failed'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The 500 ms threshold: a thin see-through bar across every column */}
      <Block
        position={showThreshold ? [0, THRESHOLD_Y, 0] : [0, -2, 0]}
        size={[ORDER_MS.length * SPACING + 0.3, 0.05, 0.7]}
        color={palette.yellow}
        opacity={0.75}
        highlighted={highlight.has('threshold')}
        reducedMotion={reducedMotion}
      />

      {/* The error budget: a bar that sinks into the floor as it's spent */}
      <Block
        position={[BUDGET_X, budgetY, 0]}
        size={BUDGET}
        color={palette.violet}
        highlighted={highlight.has('budget')}
        reducedMotion={reducedMotion}
      />
      {/* Overspent: a pink stub where the budget was */}
      <Block
        position={left === 0 ? [BUDGET_X, 0.1, 0] : [BUDGET_X, -1, 0]}
        size={[BUDGET[0] + 0.1, 0.2, BUDGET[2] + 0.1]}
        color={palette.pink}
        highlighted={left === 0 && highlight.has('budget')}
        reducedMotion={reducedMotion}
      />

      {/* The alarm, on a post: lit only when a symptom fires it */}
      <Block
        position={[ALARM_X, 0.7, 0]}
        size={[0.25, 1.4, 0.25]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ALARM_X, 1.75, 0]}
        size={[0.9, 0.7, 0.9]}
        color={alarmOn ? palette.orange : palette.slate}
        highlighted={alarmOn && highlight.has('alarm')}
        reducedMotion={reducedMotion}
      />

      {/* The causes, at the back: the oven and the oat milk. Never alarmed. */}
      <Block position={[2.5, 0.6, -2.6]} size={[1.6, 1.2, 1]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[4.3, 0.4, -2.6]} size={[0.6, 0.8, 0.6]} color={palette.slate} reducedMotion={reducedMotion} />
    </>
  );
}

export default defineScene({ ...meta, Model });
