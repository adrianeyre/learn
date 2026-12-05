import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './cache-invalidation.meta';

/**
 * Redis & Caching · Cache Invalidation — a teal kitchen, a violet menu service and a pink Redis on a slate Docker
 * platform. Redis holds two copies of the price, menu:item:2 and menu:all: yellow when right, orange when stale. They
 * expire, are deleted on change, and come back fresh; then ten small request blocks stampede to the kitchen, until a
 * slate lock on Redis lets only one through while nine wait beside Redis.
 */

const ORDER = [
  'stale-data',
  'ttl-invalidation',
  'explicit-invalidation',
  'every-copy',
  'choose',
  'cache-stampede',
  'stampede-lock',
  'other-ways',
] as const;

type StepId = (typeof ORDER)[number];

const HIDDEN_Y = -2;
const KITCHEN_X = -3.5;
const SERVICE_X = 0;
const REDIS_X = 3.5;

/** What each copy looks like at each Step: hidden, fresh (yellow) or stale (orange). */
type Copy = 'hidden' | 'fresh' | 'stale';
const COPIES: Record<StepId, { item: Copy; all: Copy }> = {
  'stale-data': { item: 'stale', all: 'stale' },
  'ttl-invalidation': { item: 'hidden', all: 'stale' },
  'explicit-invalidation': { item: 'hidden', all: 'hidden' },
  'every-copy': { item: 'fresh', all: 'stale' },
  choose: { item: 'fresh', all: 'fresh' },
  'cache-stampede': { item: 'hidden', all: 'hidden' },
  'stampede-lock': { item: 'hidden', all: 'hidden' },
  'other-ways': { item: 'fresh', all: 'fresh' },
};

const REQUESTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Where request block n stands: hidden, all at the kitchen (stampede), or one at the kitchen and nine at Redis. */
function requestPosition(stepId: StepId | null, n: number): [number, number, number] {
  const z = 2 + (n % 5) * 0.45 - 0.9;
  const row = n < 5 ? 0 : 0.5;
  if (stepId === 'cache-stampede') return [KITCHEN_X - 0.25 + row, 0.35, z + 0.6];
  if (stepId === 'stampede-lock') {
    if (n === 0) return [KITCHEN_X, 0.35, 1.6];
    return [REDIS_X - 0.25 + (n < 5 ? 0 : 0.5), 0.35, 2 + (n % 5) * 0.45 - 0.9 + 0.6];
  }
  return [SERVICE_X, HIDDEN_Y, 2];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = (ORDER as readonly string[]).includes(stepId ?? '') ? (stepId as StepId) : null;
  const copies = step ? COPIES[step] : { item: 'hidden' as Copy, all: 'hidden' as Copy };
  const copyColor = (copy: Copy): string => (copy === 'stale' ? palette.orange : palette.yellow);
  const locked = step === 'stampede-lock';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Docker: the platform the café runs on */}
      <Block position={[0, 0.05, 0]} size={[10, 0.1, 5]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The kitchen, the menu service and Redis, joined by cables */}
      <Block
        position={[KITCHEN_X, 0.8, -0.5]}
        size={[2, 1.4, 1.6]}
        color={palette.teal}
        highlighted={highlight.has('kitchen')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SERVICE_X, 0.6, -0.5]}
        size={[1.6, 1, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('service')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[REDIS_X, 0.8, -0.5]}
        size={[2.2, 1.4, 1.6]}
        color={palette.pink}
        highlighted={highlight.has('redis')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.65, 0.3, -0.5]}
        size={[1.7, 0.08, 0.08]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block position={[1.6, 0.3, -0.5]} size={[1.4, 0.08, 0.08]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The two copies of the flat white's price, on top of Redis */}
      <Block
        position={[REDIS_X - 0.5, copies.item === 'hidden' ? HIDDEN_Y : 1.75, -0.5]}
        size={[0.7, 0.5, 0.7]}
        color={copyColor(copies.item)}
        highlighted={highlight.has('copy-item')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[REDIS_X + 0.5, copies.all === 'hidden' ? HIDDEN_Y : 1.75, -0.5]}
        size={[0.7, 0.5, 0.7]}
        color={copyColor(copies.all)}
        highlighted={highlight.has('copy-all')}
        reducedMotion={reducedMotion}
      />

      {/* The lock: lock:menu:all, made with SET NX EX 5 */}
      <Block
        position={[REDIS_X, locked ? 1.7 : HIDDEN_Y, 0.4]}
        size={[0.5, 0.4, 0.3]}
        color={palette.slate}
        highlighted={highlight.has('lock')}
        reducedMotion={reducedMotion}
      />

      {/* Ten requests for the menu */}
      {REQUESTS.map((n) => (
        <Block
          key={`request-${n}`}
          position={requestPosition(step, n)}
          size={[0.35, 0.35, 0.35]}
          color={palette.violet}
          highlighted={highlight.has('requests') || (n === 0 && highlight.has('winner'))}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
