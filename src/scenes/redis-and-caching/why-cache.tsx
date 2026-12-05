import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-cache.meta';

/**
 * Redis & Caching · Why Cache? — an orange customer, the violet menu service and a slate kitchen database at the end
 * of a long track. Yellow requests travel the track; a stack of slate blocks counts the kitchen's trips. A pink Redis
 * block appears beside the service and the requests turn back there; a teal Valkey block joins it at the end.
 */

const ORDER = [
  'slow-menu',
  'latency-and-load',
  'what-a-cache-is',
  'what-is-cacheable',
  'where-caches-sit',
  'meet-redis',
  'licence-and-valkey',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const CUSTOMER_X = -5;
const SERVICE_X = -2.5;
const KITCHEN_X = 5;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const cached = reached(stepId, 'what-a-cache-is');
  const allHits = reached(stepId, 'meet-redis');
  const valkey = stepId === 'licence-and-valkey';
  const trips = stepId === null || stepId === 'slow-menu' ? 3 : 13;
  const crowd = stepId === 'latency-and-load';

  // Where each request is: on the track to the kitchen, or turned back at Redis.
  const requests: Vec3[] = Array.from({ length: crowd ? 10 : 3 }, (_, i) => {
    if (stepId === null) return [CUSTOMER_X, HIDDEN_Y, 0];
    const lane = (i - (crowd ? 4.5 : 1)) * 0.28;
    if (allHits || (cached && i > 0)) return [SERVICE_X - 0.9, 0.3, -1.4 + lane];
    return [SERVICE_X + 1.5 + (i % 5) * 1.3, 0.3, lane];
  });

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The long track from the menu service to the kitchen */}
      <Block position={[1.2, 0.03, 0]} size={[7.4, 0.06, 1.2]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The customer */}
      <Block
        position={[CUSTOMER_X, 0.6, 0]}
        size={[0.7, 1.2, 0.7]}
        color={palette.orange}
        highlighted={highlight.has('customer')}
        reducedMotion={reducedMotion}
      />

      {/* The menu service */}
      <Block
        position={[SERVICE_X, 0.5, 0]}
        size={[1.4, 1, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('service')}
        reducedMotion={reducedMotion}
      />

      {/* The kitchen's database, far away */}
      <Block
        position={[KITCHEN_X, 0.9, 0]}
        size={[1.8, 1.8, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('kitchen')}
        reducedMotion={reducedMotion}
      />

      {/* The kitchen's trips, stacked */}
      {Array.from({ length: 13 }, (_, i) => (
        <Block
          key={`trip-${i}`}
          position={[KITCHEN_X + 1.6, i < trips ? 0.12 + i * 0.22 : HIDDEN_Y, 1.4]}
          size={[0.5, 0.18, 0.5]}
          color={palette.slate}
          highlighted={highlight.has('trips')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Requests */}
      {requests.map((position, i) => (
        <Block
          key={`request-${i}`}
          position={position}
          size={[0.25, 0.25, 0.25]}
          color={palette.yellow}
          highlighted={highlight.has('request')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Redis, the cache, next to the menu service */}
      <Block
        position={[SERVICE_X, cached ? 0.4 : HIDDEN_Y, -1.6]}
        size={[1.2, 0.8, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('redis')}
        reducedMotion={reducedMotion}
      />

      {/* Valkey, the fork: the same shape */}
      <Block
        position={[SERVICE_X + 1.5, valkey ? 0.4 : HIDDEN_Y, -1.6]}
        size={[1.2, 0.8, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('valkey')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
