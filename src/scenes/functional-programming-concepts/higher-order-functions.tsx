import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './higher-order-functions.meta';

/**
 * Functional Programming Concepts · Higher-Order Functions — a conveyor of teal orders passes three stations: a
 * violet map arch that prices every order (they turn violet), an orange filter gate that lets only discounted orders
 * through, and a yellow reduce till that combines what's left into one total. Beside it, a pink module-level total
 * doubles when the report runs twice, then sinks away; two equal totals show the same answer every run, and a second,
 * shorter conveyor with one teal box shows a comprehension doing map and filter in one go.
 */

const ORDER = [
  'what-is-a-higher-order-function',
  'the-running-total-bug',
  'map',
  'filter',
  'reduce',
  'totals-without-an-accumulator',
  'map-or-comprehension',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const MAP_X = -2.4;
const FILTER_X = 0.4;
const REDUCE_X = 3.4;
// One order every 0.9 along the belt; true where the order had a discount code.
const ORDERS = [true, false, true, false, true, true, false, true, false];
const START_X = -4.8;
const GAP = 0.9;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const belt = reached(stepId, 'what-is-a-higher-order-function');
  const runningTotal = stepId === 'the-running-total-bug';
  const mapped = reached(stepId, 'map');
  const filtered = reached(stepId, 'filter');
  const reduced = reached(stepId, 'reduce');
  const noAccumulator = reached(stepId, 'totals-without-an-accumulator');
  const comprehension = stepId === 'map-or-comprehension';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The conveyor belt */}
      <Block
        position={[0, belt ? 0.1 : HIDDEN_Y, 0]}
        size={[10.6, 0.2, 1]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* The orders on the belt: raw before map, priced after it, only discounted ones after filter */}
      {ORDERS.map((discounted, i) => {
        const x = START_X + i * GAP;
        const pastMap = mapped && x > MAP_X;
        const pastFilter = filtered && x > FILTER_X;
        const pastReduce = reduced && x > REDUCE_X - 0.5;
        const visible = belt && !(pastFilter && !discounted) && !pastReduce;
        return (
          <Block
            key={`order-${i}`}
            position={[x, visible ? 0.45 : HIDDEN_Y, 0]}
            size={[0.5, 0.5, 0.5]}
            color={pastMap ? palette.violet : palette.teal}
            highlighted={
              pastFilter ? highlight.has('kept') : pastMap ? highlight.has('mapped') : highlight.has('orders')
            }
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Stations: a map arch, a filter gate and a reduce till */}
      <Block
        position={[MAP_X, belt ? 1.3 : HIDDEN_Y, 0]}
        size={[0.3, 0.25, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('map')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[MAP_X, belt ? 0.7 : HIDDEN_Y, -0.65]}
        size={[0.3, 1.2, 0.1]}
        color={palette.violet}
        highlighted={highlight.has('map')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FILTER_X, belt ? 0.7 : HIDDEN_Y, -0.65]}
        size={[0.2, 1.2, 0.2]}
        color={palette.orange}
        highlighted={highlight.has('filter')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FILTER_X, belt ? 0.7 : HIDDEN_Y, 0.65]}
        size={[0.2, 1.2, 0.2]}
        color={palette.orange}
        highlighted={highlight.has('filter')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[REDUCE_X + 0.6, belt ? 0.6 : HIDDEN_Y, 0]}
        size={[1, 1.2, 1.2]}
        color={palette.yellow}
        highlighted={highlight.has('reduce')}
        reducedMotion={reducedMotion}
      />

      {/* The one total that comes out of reduce, and a second, equal one when the report runs again */}
      <Block
        position={[REDUCE_X + 1.9, reduced ? 0.8 : HIDDEN_Y, 0]}
        size={[0.6, 1.6, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('total')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[REDUCE_X + 1.9, noAccumulator ? 0.8 : HIDDEN_Y, 1]}
        size={[0.6, 1.6, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('total')}
        reducedMotion={reducedMotion}
      />

      {/* A module-level running total, doubled by the second run */}
      <Block
        position={[REDUCE_X + 1.9, runningTotal ? 1.6 : HIDDEN_Y, -1.6]}
        size={[0.6, 3.2, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('running-total')}
        reducedMotion={reducedMotion}
      />

      {/* A comprehension: a second belt with one box doing map and filter together */}
      <Block
        position={[-1.2, comprehension ? 0.1 : HIDDEN_Y, -2.6]}
        size={[6, 0.2, 0.8]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.2, comprehension ? 0.7 : HIDDEN_Y, -2.6]}
        size={[1.4, 1, 1]}
        color={palette.teal}
        highlighted={highlight.has('comprehension')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
