import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './event-schemas-and-versioning.meta';

/**
 * Event-Driven Architecture · Event Schemas & Versioning — a shelf of stored
 * events, old (one long yellow block: item names) and new (two orange halves:
 * item and price). The dashboard falls over on an old event until an upcaster
 * turns old events into the new shape as they're read.
 */

const SHELF_X = -1;
const NEW_STEPS = new Set([
  'a-breaking-change',
  'safe-and-breaking-changes',
  'versions-and-upcasters',
  'read-old-and-new',
]);
const UPCAST_STEPS = new Set(['versions-and-upcasters', 'read-old-and-new']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const hasNew = stepId !== null && NEW_STEPS.has(stepId);
  const upcasting = stepId !== null && UPCAST_STEPS.has(stepId);
  const fallen = stepId === 'a-breaking-change';
  const dashboard: { position: Vec3; size: Vec3 } = fallen
    ? { position: [3.2, 0.1, 0.8], size: [1.6, 0.15, 1.8] }
    : { position: [3.2, 1, 0], size: [1.6, 1.8, 0.15] };

  return (
    <>
      <Lights />
      <Floor />

      {/* The till, which publishes */}
      <Block position={[-3.6, 0.6, 0]} size={[1.1, 1.2, 1.1]} color={palette.violet} reducedMotion={reducedMotion} />

      {/* The event store: a shelf of old (yellow) and new (orange pairs) events */}
      <Block position={[SHELF_X, 0.1, 0]} size={[2, 0.2, 1.2]} color={palette.slate} reducedMotion={reducedMotion} />
      {[0, 1].map((i) => (
        <Block
          key={`old-${i}`}
          position={[SHELF_X - 0.5 + i * 0.9, 0.38, -0.25]}
          size={[0.8, 0.3, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('old-events')}
          reducedMotion={reducedMotion}
        />
      ))}
      {hasNew
        ? [0, 1].map((i) => (
            <group key={`new-${i}`}>
              <Block
                position={[SHELF_X - 0.7 + i * 0.9, 0.38, 0.3]}
                size={[0.38, 0.3, 0.4]}
                color={palette.orange}
                highlighted={highlight.has('new-events')}
                reducedMotion={reducedMotion}
              />
              <Block
                position={[SHELF_X - 0.3 + i * 0.9, 0.38, 0.3]}
                size={[0.38, 0.3, 0.4]}
                color={palette.orange}
                highlighted={highlight.has('new-events')}
                reducedMotion={reducedMotion}
              />
            </group>
          ))
        : null}
      {stepId === 'safe-and-breaking-changes' ? (
        <Block
          position={[SHELF_X - 0.5, 0.65, 0.3]}
          size={[0.25, 0.2, 0.25]}
          color={palette.pink}
          highlighted={highlight.has('extra')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The upcaster: a gate that old events pass through, coming out as item + unknown price */}
      {upcasting ? (
        <>
          <Block
            position={[0.9, 0.9, 0]}
            size={[0.2, 1.8, 1.4]}
            color={palette.pink}
            highlighted={highlight.has('upcaster')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[1.6, 0.2, 0]}
            size={[0.38, 0.3, 0.4]}
            color={palette.orange}
            reducedMotion={reducedMotion}
          />
          <Block position={[2, 0.2, 0]} size={[0.38, 0.3, 0.4]} color={palette.slate} reducedMotion={reducedMotion} />
        </>
      ) : null}

      {/* The consumers: the dashboard, the kitchen and, from another team, a stranger */}
      <Block
        position={dashboard.position}
        size={dashboard.size}
        color={palette.teal}
        highlighted={highlight.has('dashboard')}
        reducedMotion={reducedMotion}
      />
      <Block position={[3.2, 0.5, -1.6]} size={[1, 1, 1]} color={palette.violet} reducedMotion={reducedMotion} />
      {stepId === 'events-are-a-contract' ? (
        <Block
          position={[3.2, 0.5, 1.8]}
          size={[1, 1, 1]}
          color={palette.slate}
          opacity={0.45}
          highlighted={highlight.has('stranger')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
