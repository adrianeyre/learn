import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './caching-patterns.meta';

/**
 * Redis & Caching · Caching Patterns — an orange customer, the violet menu service and a slate kitchen database in a
 * row, with a pink Redis block beside the service (cache-aside). Yellow request blocks show each pattern's path: to
 * Redis and back on a hit, on to the kitchen on a miss. For read-through Redis slides into the line between service
 * and kitchen; for write-through an orange write lands on the kitchen and Redis together; for write-behind it lands on
 * Redis, and a queue of small teal blocks waits to go to the kitchen later.
 */

const ORDER = [
  'the-patterns',
  'cache-aside',
  'add-cache-aside',
  'measure-the-speed-up',
  'read-through',
  'write-through',
  'write-behind',
  'choosing-a-pattern',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const CUSTOMER_X = -5;
const SERVICE_X = -2;
const KITCHEN_X = 4.5;
/** Redis sits beside the service (cache-aside), or in the line between service and kitchen (read-through). */
const REDIS_ASIDE: Vec3 = [SERVICE_X, 0.6, -2];
const REDIS_INLINE: Vec3 = [1.2, 0.6, 0];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = reached(stepId, 'the-patterns');
  const inline = stepId === 'read-through';
  const writing = stepId === 'write-through' || stepId === 'write-behind';
  const behind = stepId === 'write-behind';
  const hits = stepId === 'measure-the-speed-up' || stepId === 'choosing-a-pattern';
  const missPath = stepId === 'cache-aside';
  const kitchenTrips = reached(stepId, 'measure-the-speed-up') ? 2 : reached(stepId, 'cache-aside') ? 1 : 0;

  const redis = inline ? REDIS_INLINE : REDIS_ASIDE;

  // Yellow requests: on a miss, one waits at the kitchen; on hits, several queue between service and Redis.
  const requests: Vec3[] = [];
  if (missPath) requests.push([SERVICE_X, 1.6, -2], [KITCHEN_X - 1.2, 0.5, 0]);
  if (hits) requests.push([SERVICE_X - 0.4, 0.5, -1], [SERVICE_X, 0.5, -1], [SERVICE_X + 0.4, 0.5, -1]);
  if (inline) requests.push([-0.3, 0.5, 0], [2.7, 0.5, 0]);

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Docker: the platform the café runs on */}
      <Block position={[0, 0.05, -0.6]} size={[12, 0.1, 4.6]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The customer, the menu service and the kitchen's database */}
      <Block
        position={[CUSTOMER_X, shown ? 0.6 : HIDDEN_Y, 0]}
        size={[0.9, 1, 0.9]}
        color={palette.orange}
        highlighted={highlight.has('customer')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SERVICE_X, shown ? 0.7 : HIDDEN_Y, 0]}
        size={[1.6, 1.2, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('service')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[KITCHEN_X, shown ? 0.8 : HIDDEN_Y, 0]}
        size={[1.8, 1.4, 1.6]}
        color={palette.slate}
        highlighted={highlight.has('kitchen')}
        reducedMotion={reducedMotion}
      />

      {/* cache_aside(): a teal block of new code inside the service */}
      <Block
        position={[SERVICE_X, reached(stepId, 'add-cache-aside') ? 1.45 : HIDDEN_Y, 0]}
        size={[0.9, 0.3, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('code')}
        reducedMotion={reducedMotion}
      />

      {/* Redis */}
      <Block
        position={shown ? redis : [redis[0], HIDDEN_Y, redis[2]]}
        size={[1.4, 1, 1.2]}
        color={palette.pink}
        highlighted={highlight.has('redis')}
        reducedMotion={reducedMotion}
      />

      {/* Requests */}
      {[0, 1, 2].map((n) => (
        <Block
          key={`request-${n}`}
          position={requests[n] ?? [SERVICE_X, HIDDEN_Y, 0]}
          size={[0.3, 0.3, 0.3]}
          color={palette.yellow}
          highlighted={highlight.has('requests')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The kitchen's trip count: one slate slab per trip */}
      {[0, 1].map((trip) => (
        <Block
          key={`trip-${trip}`}
          position={[KITCHEN_X + 1.4, trip < kitchenTrips ? 0.2 + trip * 0.22 : HIDDEN_Y, 0.9]}
          size={[0.5, 0.18, 0.5]}
          color={palette.slate}
          highlighted={highlight.has('trips')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A write: on the kitchen and Redis together (write-through), or on Redis only (write-behind) */}
      <Block
        position={writing ? [KITCHEN_X, 1.8, 0] : [KITCHEN_X, HIDDEN_Y, 0]}
        size={[0.5, 0.4, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('write')}
        reducedMotion={reducedMotion}
        opacity={behind ? 0.3 : 1}
      />
      <Block
        position={writing ? [REDIS_ASIDE[0], 1.4, REDIS_ASIDE[2]] : [REDIS_ASIDE[0], HIDDEN_Y, REDIS_ASIDE[2]]}
        size={[0.5, 0.4, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('write')}
        reducedMotion={reducedMotion}
      />

      {/* Write-behind: changes queue up, waiting to go to the kitchen later */}
      {[0, 1, 2].map((n) => (
        <Block
          key={`pending-${n}`}
          position={[REDIS_ASIDE[0] + 1.3 + n * 0.5, behind ? 0.3 : HIDDEN_Y, -2]}
          size={[0.35, 0.35, 0.35]}
          color={palette.teal}
          highlighted={highlight.has('pending')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
