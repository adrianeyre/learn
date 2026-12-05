import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './how-services-talk.meta';

/**
 * Software Architecture Styles · How Services Talk — two groups side by side. On the left, a synchronous chain:
 * till, router, cafe and Loyalty in a row, with a request that travels to Loyalty and waits. On the right, the cafe
 * service drops a message onto a long bus, which carries it to Loyalty. Step by step, Loyalty on the left goes down
 * (an error travels back to the till), gets slow (requests pile up behind it), is called with timeouts and retries
 * (one stamp, not three), and is covered by a fallback (pending stamps), before the bus on the right lights up.
 */

const GREY = '#8a8fa0';
const HIDDEN_Y = -1.5;
const SERVICE: Vec3 = [1.2, 1, 1];
const TOKEN: Vec3 = [0.35, 0.35, 0.35];

const TILL_X = -6.4;
const ROUTER_X = -4.8;
const CAFE_X = -3.2;
const LOYALTY_X = -1.6;
const ASYNC_CAFE_X = 1.4;
const BUS_START = 2.3;
const BUS_END = 5.9;
const ASYNC_LOYALTY_X = 6.8;

interface Part {
  id: string;
  x: number;
  color: string;
  /** Highlight ids that light this part. */
  lights: string[];
}

const SYNC_CHAIN: Part[] = [
  { id: 'till', x: TILL_X, color: palette.pink, lights: ['sync', 'till'] },
  { id: 'router', x: ROUTER_X, color: palette.slate, lights: ['sync', 'router'] },
  { id: 'cafe-sync', x: CAFE_X, color: palette.orange, lights: ['sync', 'cafe-sync'] },
];

// The links between the blocks in the chain, as thin rods.
const SYNC_LINKS: number[] = [(TILL_X + ROUTER_X) / 2, (ROUTER_X + CAFE_X) / 2, (CAFE_X + LOYALTY_X) / 2];

// Requests waiting behind a slow Loyalty: stacked above the cafe service and the router.
const QUEUE: Vec3[] = [
  [CAFE_X, 1.3, 0],
  [CAFE_X, 1.75, 0],
  [CAFE_X, 2.2, 0],
  [CAFE_X, 2.65, 0],
  [ROUTER_X, 1.3, 0],
  [ROUTER_X, 1.75, 0],
];

// Three tries from the cafe service to Loyalty, with a bigger gap (backoff) before the last.
const TRIES: Vec3[] = [
  [-2.8, 0.5, 0],
  [-2.5, 0.5, 0],
  [-2.05, 0.5, 0],
];

function hidden(position: Vec3): Vec3 {
  return [position[0], HIDDEN_Y, position[2]];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const loyaltyDown = stepId === 'when-loyalty-is-down' || stepId === 'a-fallback';
  const queueShown = stepId === 'when-loyalty-is-slow';
  const triesShown = stepId === 'timeouts-retries-and-idempotency';
  const messageArrived = stepId === 'going-asynchronous';

  // The request on the left: waiting at Loyalty, an error back at the till, or an order back at the till.
  const tokenAtTill = stepId === 'when-loyalty-is-down' || stepId === 'a-fallback';
  const tokenAtLoyalty = stepId === null || stepId === 'two-ways-to-talk';
  const tokenAt: Vec3 = tokenAtTill ? [TILL_X, 1.3, 0] : [LOYALTY_X, 1.3, 0];
  const tokenColor = stepId === 'when-loyalty-is-down' ? palette.pink : palette.orange;

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* Left: the synchronous chain */}
      {SYNC_CHAIN.map((part) => (
        <Block
          key={part.id}
          position={[part.x, 0.5, 0]}
          size={SERVICE}
          color={part.color}
          highlighted={part.lights.some((id) => highlight.has(id))}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[LOYALTY_X, loyaltyDown ? -1.2 : 0.5, 0]}
        size={SERVICE}
        color={palette.teal}
        highlighted={highlight.has('sync') || highlight.has('loyalty-sync')}
        reducedMotion={reducedMotion}
      />
      {SYNC_LINKS.map((x) => (
        <Block
          key={`link-${x}`}
          position={[x, 0.5, 0]}
          size={[0.4, 0.07, 0.07]}
          color={palette.slate}
          highlighted={highlight.has('sync')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={tokenAtTill || tokenAtLoyalty ? tokenAt : hidden(tokenAt)}
        size={TOKEN}
        color={tokenColor}
        highlighted={highlight.has('sync') || highlight.has('error') || highlight.has('till')}
        reducedMotion={reducedMotion}
      />
      {QUEUE.map((position) => (
        <Block
          key={`queue-${position.join(',')}`}
          position={queueShown ? position : hidden(position)}
          size={[0.5, 0.35, 0.5]}
          color={GREY}
          highlighted={highlight.has('queue')}
          reducedMotion={reducedMotion}
        />
      ))}
      {TRIES.map((position) => (
        <Block
          key={`try-${position.join(',')}`}
          position={triesShown ? position : hidden(position)}
          size={[0.18, 0.18, 0.18]}
          color={palette.violet}
          highlighted={highlight.has('tries')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={triesShown ? [LOYALTY_X, 1.15, 0] : hidden([LOYALTY_X, 0, 0])}
        size={[0.4, 0.3, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('stamp')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={stepId === 'a-fallback' ? [CAFE_X, 0.25, 1.1] : hidden([CAFE_X, 0, 1.1])}
        size={[0.8, 0.5, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('pending')}
        reducedMotion={reducedMotion}
      />

      {/* Right: a message dropped onto a bus */}
      <Block
        position={[ASYNC_CAFE_X, 0.5, 0]}
        size={SERVICE}
        color={palette.orange}
        highlighted={highlight.has('async')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[(BUS_START + BUS_END) / 2, 0.08, 0]}
        size={[BUS_END - BUS_START, 0.16, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('async')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ASYNC_LOYALTY_X, 0.5, 0]}
        size={SERVICE}
        color={palette.teal}
        highlighted={highlight.has('async')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[messageArrived ? BUS_END - 0.4 : BUS_START + 0.4, 0.34, 0]}
        size={TOKEN}
        color={palette.yellow}
        highlighted={highlight.has('async')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
