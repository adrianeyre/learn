import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './choreography-vs-orchestration.meta';

/**
 * Event-Driven Architecture · Choreography vs Orchestration (Sagas) — the till, payments, stock and kitchen in a
 * row. Choreography puts events in the gaps between them; orchestration raises a saga in front with rods to each
 * part; a sold-out croissant sinks the stock room and sends a refund coin back to the till.
 */

const PARTS = [
  { id: 'till', x: -3.6, color: palette.violet },
  { id: 'payments', x: -1.2, color: palette.yellow },
  { id: 'stock', x: 1.2, color: palette.teal },
  { id: 'kitchen', x: 3.6, color: palette.orange },
] as const;
const SAGA: Vec3 = [0, 1, 2.6];
// Blocks can't be rotated, so the saga's rods are drawn as a frame: one rod back from the saga, one along the
// row, and one short rod into each part it commands (payments, stock and kitchen).
const RODS: { position: Vec3; size: Vec3 }[] = [
  { position: [0, 1.6, 1.85], size: [0.06, 0.06, 1.5] },
  { position: [1.2, 1.6, 1.1], size: [4.8, 0.06, 0.06] },
  ...[-1.2, 1.2, 3.6].map((x) => ({ position: [x, 1.6, 0.85] as Vec3, size: [0.06, 0.06, 0.5] as Vec3 })),
];
const EVENT_GAPS = [-2.4, 0, 0.3] as const; // CheckoutStarted, PaymentTaken, StockUnavailable

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const events = stepId === 'choreography' || stepId === 'choosing';
  const saga = stepId === 'orchestration' || stepId === 'choosing';
  const failed = stepId === 'compensating-actions';
  const sunk = (id: string) => failed && (id === 'stock' || id === 'kitchen');

  // The refund coin: resting on payments, then carried back to the till.
  const coinAt: Vec3 = failed ? [-3.6, 1.75, 0] : [-1.2, -0.5, 0];

  return (
    <>
      <Lights />
      <Floor />

      {PARTS.map((part) => (
        <Block
          key={part.id}
          position={[part.x, sunk(part.id) ? 0.25 : 0.7, 0]}
          size={[1.4, 1.4, 1.2]}
          color={part.color}
          highlighted={highlight.has(part.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Choreography: the events in the gaps between the parts */}
      {EVENT_GAPS.map((x, i) => (
        <Block
          key={`event-${i}`}
          position={events ? [x, 0.3, 1 + (i === 2 ? 0.6 : 0)] : [x, -0.5, 1]}
          size={[0.4, 0.4, 0.4]}
          color={palette.pink}
          highlighted={highlight.has('events')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Orchestration: the saga in front, with a rod to each part it commands */}
      <Block
        position={saga ? SAGA : [SAGA[0], -1.2, SAGA[2]]}
        size={[0.9, 2, 0.9]}
        color={palette.slate}
        highlighted={highlight.has('saga')}
        reducedMotion={reducedMotion}
      />
      {saga
        ? RODS.map((rod, i) => (
            <Block
              key={`rod-${i}`}
              position={rod.position}
              size={rod.size}
              color={palette.slate}
              highlighted={highlight.has('saga')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The refund: a compensating action that undoes taking payment */}
      <Block
        position={coinAt}
        size={[0.5, 0.15, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('refund')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
