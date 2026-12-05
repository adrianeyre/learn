import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './rate-limiting-counters.meta';

/**
 * Redis & Caching · Rate Limiting & Counters — a pink Redis on a slate Docker platform with a yellow counter that
 * stacks up with each INCR, two orange tills counting into it, and a teal TTL clock. Then a violet menu service with a
 * slate gate: requests line up, five pass and two are stopped; two windows show the burst at their edge; and a
 * timeline of request blocks with a teal frame over the last 10 seconds is the sliding window.
 */

const ORDER = [
  'count-with-incr',
  'why-incr-is-safe',
  'counters-that-expire',
  'why-rate-limit',
  'fixed-window',
  'edge-burst',
  'sliding-window',
  'choose-a-limiter',
] as const;

type StepId = (typeof ORDER)[number];

const HIDDEN_Y = -2;
const REDIS_X = 3;
const COUNTER_HEIGHT: Partial<Record<StepId, number>> = {
  'count-with-incr': 3,
  'why-incr-is-safe': 5,
  'counters-that-expire': 1,
  'choose-a-limiter': 3,
};
const REQUESTS = [0, 1, 2, 3, 4, 5, 6];
/** Request times on the sliding window's timeline, in seconds before "now"; the frame covers the last 10. */
const TIMELINE = [14, 12, 8, 5, 0];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = (ORDER as readonly string[]).includes(stepId ?? '') ? (stepId as StepId) : null;
  const counter = step ? (COUNTER_HEIGHT[step] ?? 0) : 0;
  const tills = step === 'why-incr-is-safe';
  const clock = step === 'counters-that-expire';
  const gate = step === 'why-rate-limit' || step === 'fixed-window';
  const windows = step === 'edge-burst';
  const timeline = step === 'sliding-window' || step === 'choose-a-limiter';

  /** Where request n stands: queued before the gate, through it, or hidden. */
  const requestPosition = (n: number): [number, number, number] => {
    if (step === 'why-rate-limit') return [-3.8 + n * 0.5, 0.3, 1.6];
    if (step === 'fixed-window') return n < 5 ? [-0.2 + n * 0.5, 0.3, 1.6] : [-3.4 + (n - 5) * 0.5, 0.3, 1.6];
    return [0, HIDDEN_Y, 1.6];
  };

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Docker: the platform the café runs on */}
      <Block position={[0, 0.05, 0]} size={[10, 0.1, 5]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* Redis, with a counter that stacks up as INCR runs */}
      <Block
        position={[REDIS_X, 0.8, -1]}
        size={[2.2, 1.4, 1.6]}
        color={palette.pink}
        highlighted={highlight.has('redis')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2, 3, 4].map((level) => (
        <Block
          key={`count-${level}`}
          position={[REDIS_X - 0.5, level < counter ? 1.7 + level * 0.32 : HIDDEN_Y, -1]}
          size={[0.6, 0.28, 0.6]}
          color={palette.yellow}
          highlighted={highlight.has('counter')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[REDIS_X + 0.55, clock ? 1.75 : HIDDEN_Y, -1]}
        size={[0.5, 0.5, 0.2]}
        color={palette.teal}
        highlighted={highlight.has('ttl')}
        reducedMotion={reducedMotion}
      />

      {/* Two tills, both counting a sale */}
      {[-1.6, -3.4].map((x) => (
        <Block
          key={`till-${x}`}
          position={[x, tills ? 0.5 : HIDDEN_Y, -1]}
          size={[1, 0.8, 0.8]}
          color={palette.orange}
          highlighted={highlight.has('tills')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The menu service and its gate, the rate limiter */}
      <Block
        position={[0, gate ? 0.6 : HIDDEN_Y, -1]}
        size={[1.6, 1, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('service')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.65, gate ? 0.5 : HIDDEN_Y, 1.6]}
        size={[0.15, 0.9, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />
      {REQUESTS.map((n) => (
        <Block
          key={`request-${n}`}
          position={requestPosition(n)}
          size={[0.35, 0.35, 0.35]}
          color={step === 'fixed-window' && n >= 5 ? palette.orange : palette.violet}
          highlighted={(n < 5 && highlight.has('allowed')) || (n >= 5 && highlight.has('refused'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Two fixed windows side by side, with five requests either side of their edge */}
      {[-1.6, 1.6].map((x) => (
        <Block
          key={`window-${x}`}
          position={[x, windows ? 0.15 : HIDDEN_Y, 1.4]}
          size={[3, 0.1, 1.2]}
          color={x < 0 ? palette.teal : palette.yellow}
          highlighted={highlight.has('windows')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
        <Block
          key={`burst-${n}`}
          position={[n < 5 ? -1.1 + (n % 5) * 0.22 - 0.1 : 0.1 + (n % 5) * 0.22, windows ? 0.4 : HIDDEN_Y, 1.4]}
          size={[0.18, 0.35, 0.35]}
          color={palette.violet}
          highlighted={highlight.has('burst')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The sliding window: request times on a timeline, with a frame over the last 10 seconds */}
      <Block
        position={[-1, timeline ? 0.15 : HIDDEN_Y, 1.6]}
        size={[5, 0.1, 0.6]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.5, timeline ? 0.25 : HIDDEN_Y, 1.6]}
        size={[2.1, 0.1, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('frame')}
        reducedMotion={reducedMotion}
      />
      {TIMELINE.map((ago) => (
        <Block
          key={`at-${ago}`}
          position={[1.5 - ago * 0.2, timeline ? 0.5 : HIDDEN_Y, 1.6]}
          size={[0.3, 0.35, 0.35]}
          color={ago <= 10 ? palette.violet : palette.slate}
          highlighted={highlight.has('members')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
