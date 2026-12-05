import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './metrics.meta';

/**
 * Observability · Metrics — a counter (a stack of blocks that only grows), a gauge (a column that rises and falls)
 * and a histogram (six latency buckets that fill as orders are timed), standing on one meter. At the end, labelling
 * by customer splits the counter into a crowd of small stacks: a cardinality explosion.
 */

const HIDDEN_Y = -2;
const CUBE = 0.42;
const GAP = 0.46;
const COUNTER_X = -4;
const GAUGE_X = 0;
const BUCKET_X = [2, 2.7, 3.4, 4.1, 4.8, 5.5];
const BUCKET_FULL = [3, 1, 3, 1, 7, 5]; // ≤ 25, ≤ 50, ≤ 75, ≤ 100, ≤ 250, ≤ 500 ms: the 20 orders from the Lab
const BUCKET_SOME = [1, 0, 1, 0, 2, 1];
const COUNTER_MAX = 8;
const GAUGE_MAX = 4;
const BUCKET_MAX = 7;

const stackY = (level: number): number => CUBE / 2 + 0.25 + level * GAP;

function counterFor(stepId: string | null): number {
  switch (stepId) {
    case 'counting-orders':
    case 'timing-orders':
    case 'orders-in-progress':
      return 6;
    case 'reading-the-metrics':
    case 'cardinality':
      return 8;
    default:
      return 3;
  }
}

function gaugeFor(stepId: string | null): number {
  switch (stepId) {
    case 'orders-in-progress':
      return 4;
    case 'reading-the-metrics':
    case 'cardinality':
      return 0;
    default:
      return 2;
  }
}

function bucketsFor(stepId: string | null): number[] {
  switch (stepId) {
    case 'timing-orders':
    case 'orders-in-progress':
    case 'reading-the-metrics':
    case 'cardinality':
      return BUCKET_FULL;
    case 'three-kinds-of-number':
    case 'meters-and-instruments':
    case 'counting-orders':
      return BUCKET_SOME;
    default:
      return [0, 0, 0, 0, 0, 0];
  }
}

/** One small stack per customer, behind the counter, for the cardinality explosion. */
const CUSTOMERS = Array.from({ length: 15 }, (_, i) => ({
  x: COUNTER_X - 2 + (i % 5) * 1,
  z: -1.5 - Math.floor(i / 5) * 1,
  height: 1 + ((i * 7) % 3),
}));

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const counter = counterFor(stepId);
  const gauge = gaugeFor(stepId);
  const buckets = bucketsFor(stepId);
  const meterShown = stepId !== null && stepId !== 'three-kinds-of-number';
  const exploded = stepId === 'cardinality';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The meter, cafe.orders, that all three instruments come from */}
      <Block
        position={meterShown ? [0.5, 0.1, 0] : [0.5, HIDDEN_Y, 0]}
        size={[11.5, 0.2, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('meter')}
        reducedMotion={reducedMotion}
      />

      {/* The counter, cafe.orders: a stack that only grows */}
      {Array.from({ length: COUNTER_MAX }, (_, level) => (
        <Block
          key={`counter-${level}`}
          position={level < counter ? [COUNTER_X, stackY(level), 0] : [COUNTER_X, HIDDEN_Y, 0]}
          size={[CUBE, CUBE, CUBE]}
          color={palette.violet}
          highlighted={highlight.has('counter')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The gauge, cafe.orders.in_progress: rises and falls */}
      {Array.from({ length: GAUGE_MAX }, (_, level) => (
        <Block
          key={`gauge-${level}`}
          position={level < gauge ? [GAUGE_X, stackY(level), 0] : [GAUGE_X, HIDDEN_Y, 0]}
          size={[CUBE, CUBE, CUBE]}
          color={palette.teal}
          highlighted={highlight.has('gauge')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The histogram, cafe.order.duration: six buckets, each a floor tile with its orders stacked on it */}
      {BUCKET_X.map((x, bucket) => (
        <group key={`bucket-${bucket}`}>
          <Block
            position={[x, 0.05, 0]}
            size={[0.6, 0.1, 0.9]}
            color={palette.slate}
            highlighted={highlight.has('histogram')}
            reducedMotion={reducedMotion}
          />
          {Array.from({ length: BUCKET_MAX }, (_, level) => (
            <Block
              key={`bucket-${bucket}-${level}`}
              position={level < (buckets[bucket] ?? 0) ? [x, stackY(level), 0] : [x, HIDDEN_Y, 0]}
              size={[CUBE, CUBE, CUBE]}
              color={bucket >= 4 ? palette.orange : palette.yellow}
              highlighted={highlight.has('histogram')}
              reducedMotion={reducedMotion}
            />
          ))}
        </group>
      ))}

      {/* The exporter's line of JSON, written every 2 seconds */}
      <Block
        position={stepId === 'reading-the-metrics' ? [0.5, 0.2, 2.2] : [0.5, HIDDEN_Y, 2.2]}
        size={[9, 0.3, 0.6]}
        color={palette.slate}
        highlighted={highlight.has('export')}
        reducedMotion={reducedMotion}
      />

      {/* A counter per customer: the cardinality explosion */}
      {CUSTOMERS.flatMap((customer, i) =>
        Array.from({ length: customer.height }, (_, level) => (
          <Block
            key={`customer-${i}-${level}`}
            position={exploded ? [customer.x, stackY(level), customer.z] : [customer.x, HIDDEN_Y, customer.z]}
            size={[0.3, 0.3, 0.3]}
            color={palette.pink}
            highlighted={highlight.has('explosion')}
            reducedMotion={reducedMotion}
          />
        )),
      )}
    </>
  );
}

export default defineScene({ ...meta, Model });
