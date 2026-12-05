import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './redis-in-production.meta';

/**
 * Redis & Caching · Redis in Production — a pink primary with two replicas on teal links; the primary sinks and a
 * replica is promoted; yellow Sentinels watch; two more primaries with replicas form a cluster; a teal managed
 * platform and a slate fence appear; and every server turns violet for Valkey.
 */

const ORDER = [
  'one-redis-is-a-risk',
  'replication',
  'failover-by-hand',
  'sentinel',
  'cluster',
  'managed-options',
  'run-it-safely',
  'redis-or-valkey',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const BIG: [number, number, number] = [1.2, 1.4, 1.2];
const SMALL: [number, number, number] = [0.8, 0.9, 0.8];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const primary = reached(stepId, 'one-redis-is-a-risk');
  const replicas = reached(stepId, 'replication');
  const failedOver = reached(stepId, 'failover-by-hand');
  const sentinels = reached(stepId, 'sentinel');
  const cluster = reached(stepId, 'cluster');
  const managed = reached(stepId, 'managed-options');
  const fence = reached(stepId, 'run-it-safely');
  const valkey = reached(stepId, 'redis-or-valkey');
  const server = valkey ? palette.violet : palette.pink;
  const lift = managed ? 0.2 : 0;

  // The first group: the old primary at x = -3, the promoted replica at x = -1.5, the other replica at x = -3, z = 1.6.
  const promotedSize = failedOver ? BIG : SMALL;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Docker, or later the managed platform */}
      <Block position={[0, 0.05, 0]} size={[11, 0.1, 5]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[0, managed ? 0.15 : HIDDEN_Y, 0]}
        size={[10.5, 0.1, 4.6]}
        color={palette.teal}
        highlighted={highlight.has('managed')}
        reducedMotion={reducedMotion}
      />

      {/* The original primary */}
      <Block
        position={[-3, primary && !failedOver ? 0.8 + lift : HIDDEN_Y, -0.6]}
        size={BIG}
        color={server}
        highlighted={highlight.has('primary') || highlight.has('primary-servers')}
        reducedMotion={reducedMotion}
      />

      {/* Two replicas; the first is promoted in a failover */}
      <Block
        position={[-1.4, replicas ? promotedSize[1] / 2 + 0.1 + lift : HIDDEN_Y, -0.6]}
        size={promotedSize}
        color={server}
        highlighted={
          highlight.has('replicas') || highlight.has('promoted') || (failedOver && highlight.has('primary-servers'))
        }
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3, replicas ? 0.55 + lift : HIDDEN_Y, 1.3]}
        size={SMALL}
        color={server}
        highlighted={highlight.has('replicas')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-2.2, replicas && !failedOver ? 0.6 + lift : HIDDEN_Y, -0.6]}
        size={[0.5, 0.08, 0.08]}
        color={palette.teal}
        highlighted={highlight.has('links')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3, replicas && !failedOver ? 0.6 + lift : HIDDEN_Y, 0.35]}
        size={[0.08, 0.08, 0.7]}
        color={palette.teal}
        highlighted={highlight.has('links')}
        reducedMotion={reducedMotion}
      />

      {/* Three Sentinels watching */}
      {(
        [
          [-4.4, -1.8],
          [-0.2, -1.8],
          [-4.4, 1.6],
        ] as const
      ).map(([x, z], n) => (
        <Block
          key={`sentinel-${n}`}
          position={[x, sentinels ? 0.35 + lift : HIDDEN_Y, z]}
          size={[0.4, 0.5, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('sentinels')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Cluster: two more primaries, each with a replica */}
      {[1.5, 3.8].map((x) => (
        <Block
          key={`shard-${x}`}
          position={[x, cluster ? 0.8 + lift : HIDDEN_Y, -0.6]}
          size={BIG}
          color={server}
          highlighted={highlight.has('shards') || highlight.has('primary-servers')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[1.5, 3.8].map((x) => (
        <Block
          key={`shard-replica-${x}`}
          position={[x, cluster ? 0.55 + lift : HIDDEN_Y, 1.3]}
          size={SMALL}
          color={server}
          highlighted={highlight.has('shards')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A fence: private network, password, TLS */}
      {[
        { position: [0, 0.35, -2.45] as [number, number, number], size: [11, 0.5, 0.1] as [number, number, number] },
        { position: [0, 0.35, 2.45] as [number, number, number], size: [11, 0.5, 0.1] as [number, number, number] },
        { position: [-5.45, 0.35, 0] as [number, number, number], size: [0.1, 0.5, 5] as [number, number, number] },
        { position: [5.45, 0.35, 0] as [number, number, number], size: [0.1, 0.5, 5] as [number, number, number] },
      ].map((side, n) => (
        <Block
          key={`fence-${n}`}
          position={[side.position[0], fence ? side.position[1] : HIDDEN_Y, side.position[2]]}
          size={side.size}
          color={palette.slate}
          highlighted={highlight.has('fence')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
