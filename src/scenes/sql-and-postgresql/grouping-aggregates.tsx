import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './grouping-aggregates.meta';

/**
 * SQL & PostgreSQL · Grouping & Aggregates — twelve orders as small blocks coloured by channel (teal counter,
 * violet app, pink phone; three walk-ins turn to glass for the NULL shot). Aggregates show as towers in front;
 * GROUP BY stacks the blocks into a bucket per channel with a count tower each, and HAVING drops the phone bucket.
 * The daily takings are seven orange bars for the first week, with yellow running-total bars climbing behind.
 */

const HIDDEN = -1.5;
const CUBE = 0.38;
const BACK_Z = -1.6;

type Channel = 'counter' | 'app' | 'phone';

const CHANNELS: Record<Channel, { color: string; x: number }> = {
  counter: { color: palette.teal, x: -2.6 },
  app: { color: palette.violet, x: 0 },
  phone: { color: palette.pink, x: 2.6 },
};

/** Twelve orders, six in ten at the counter, three in ten on the app and one in ten (rounded up) by phone. */
const ORDERS: { channel: Channel; walkIn: boolean }[] = Array.from({ length: 12 }, (_, i) => ({
  channel: i < 7 ? 'counter' : i < 10 ? 'app' : 'phone',
  walkIn: i === 1 || i === 4 || i === 6,
}));

/** The first week of January's takings, from the café's database. */
const TAKINGS = [3428.75, 3352.65, 4823.2, 4359.05, 3731.55, 3685.3, 3120.2];
const RUNNING = TAKINGS.map((_, d) => TAKINGS.slice(0, d + 1).reduce((a, b) => a + b, 0));

const GROUPED = new Set(['group-by', 'having']);
const DAYS = new Set(['daily-takings', 'window-functions']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const grouped = GROUPED.has(step);
  const showOrders = !DAYS.has(step);
  const showNulls = step === 'count-star-vs-column';
  const dropPhone = step === 'having';
  const showDays = DAYS.has(step);
  const showRunning = step === 'window-functions';

  // Each order's place within its channel's bucket, for stacking.
  const slot = ORDERS.map((o, i) => ORDERS.slice(0, i).filter((p) => p.channel === o.channel).length);
  const counts: Record<Channel, number> = { counter: 7, app: 3, phone: 2 };

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The orders: a row at the back, or stacked in one bucket per channel */}
      {ORDERS.map((o, i) => {
        const hidden = !showOrders || (dropPhone && o.channel === 'phone');
        const x = grouped ? CHANNELS[o.channel].x + ((slot[i] ?? 0) % 2) * 0.44 - 0.22 : (i - 5.5) * 0.55;
        const y = grouped ? 0.2 + Math.floor((slot[i] ?? 0) / 2) * (CUBE + 0.04) : 0.2;
        return (
          <Block
            key={`order-${i}`}
            position={[x, hidden ? HIDDEN : y, BACK_Z]}
            size={[CUBE, CUBE, CUBE]}
            color={CHANNELS[o.channel].color}
            opacity={showNulls && o.walkIn ? 0.3 : 1}
            highlighted={(highlight.has('nulls') && o.walkIn) || (highlight.has('buckets') && grouped && !hidden)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* One value: the single aggregate */}
      <Block
        position={[0, step === 'aggregate-functions' ? 0.5 : HIDDEN, 1]}
        size={[1, 1, 1]}
        color={palette.yellow}
        highlighted={highlight.has('single')}
        reducedMotion={reducedMotion}
      />

      {/* count(*) is 12; count(customer_id) skips the three walk-ins and is 9 */}
      {[
        { id: 'star', x: -0.8, n: 12, color: palette.yellow },
        { id: 'column', x: 0.8, n: 9, color: palette.orange },
      ].map((tower) => {
        const h = tower.n * 0.14;
        return (
          <Block
            key={`count-${tower.id}`}
            position={[tower.x, showNulls ? h / 2 : HIDDEN, 1]}
            size={[0.9, h, 0.9]}
            color={tower.color}
            highlighted={highlight.has('counts')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* sum is one tall tower; avg is a small block beside it */}
      <Block
        position={[-0.6, step === 'sum-and-avg-takings' ? 1.1 : HIDDEN, 1]}
        size={[0.9, 2.2, 0.9]}
        color={palette.orange}
        highlighted={highlight.has('sum')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.6, step === 'sum-and-avg-takings' ? 0.2 : HIDDEN, 1]}
        size={[0.9, 0.4, 0.9]}
        color={palette.yellow}
        reducedMotion={reducedMotion}
      />

      {/* One count tower per bucket, in front of it */}
      {(Object.keys(CHANNELS) as Channel[]).map((channel) => {
        const h = counts[channel] * 0.22;
        const shown = grouped && !(dropPhone && channel === 'phone');
        return (
          <Block
            key={`bucket-count-${channel}`}
            position={[CHANNELS[channel].x, shown ? h / 2 : HIDDEN, 0.6]}
            size={[0.8, h, 0.8]}
            color={CHANNELS[channel].color}
            highlighted={highlight.has('buckets') && shown}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The first week: a bar per day, and the running total rising behind */}
      {TAKINGS.map((t, d) => {
        const h = (t / 1000) * 0.55;
        return (
          <Block
            key={`day-${d}`}
            position={[(d - 3) * 0.95, showDays ? h / 2 : HIDDEN, 0.6]}
            size={[0.7, h, 0.7]}
            color={palette.orange}
            highlighted={highlight.has('days')}
            reducedMotion={reducedMotion}
          />
        );
      })}
      {RUNNING.map((r, d) => {
        const h = (r / 26500.7) * 3.6;
        return (
          <Block
            key={`running-${d}`}
            position={[(d - 3) * 0.95, showRunning ? h / 2 : HIDDEN, -0.4]}
            size={[0.7, h, 0.7]}
            color={palette.yellow}
            highlighted={highlight.has('running')}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
