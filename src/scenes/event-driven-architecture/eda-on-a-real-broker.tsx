import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './eda-on-a-real-broker.meta';

/**
 * Event-Driven Architecture · EDA on a Real Broker — the café's five parts, first together on one slab (one
 * program) with a thin in-process bus, then each on its own pad (one container each) around Kafka, a tall
 * block with two topic shelves. The parts themselves never change. A stopped kitchen leaves its event waiting.
 */

const PART_Z = -1.4;
const PARTS = [
  { id: 'till', color: palette.violet },
  { id: 'kitchen', color: palette.orange },
  { id: 'screen', color: palette.teal },
  { id: 'stock', color: palette.yellow },
  { id: 'loyalty', color: palette.pink },
] as const;
const TOGETHER_X = [-2.4, -1.2, 0, 1.2, 2.4];
const APART_X = [-4, -2, 0, 2, 4];

const ON_KAFKA = new Set([
  'a-bus-with-the-same-shape',
  'one-part-per-container',
  'when-a-part-stops',
  'what-you-have-built',
]);
const APART = new Set(['one-part-per-container', 'when-a-part-stops', 'what-you-have-built']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const onKafka = stepId !== null && ON_KAFKA.has(stepId);
  const apart = stepId !== null && APART.has(stepId);
  const kitchenStopped = stepId === 'when-a-part-stops';
  const xs = apart ? APART_X : TOGETHER_X;

  return (
    <>
      <Lights />
      <Floor />

      {/* One slab under every part (one program), or one pad each (one container each) */}
      {apart ? (
        xs.map((x) => (
          <Block
            key={`pad-${x}`}
            position={[x, 0.08, PART_Z]}
            size={[1.4, 0.16, 1.4]}
            color={palette.slate}
            highlighted={highlight.has('pads')}
            reducedMotion={reducedMotion}
          />
        ))
      ) : (
        <Block
          position={[0, 0.08, PART_Z]}
          size={[6.4, 0.16, 1.6]}
          color={palette.slate}
          highlighted={highlight.has('slab')}
          reducedMotion={reducedMotion}
        />
      )}

      {/* The café's parts: the same blocks throughout. Only the kitchen goes grey while it's stopped. */}
      {PARTS.map((part, i) => (
        <Block
          key={part.id}
          position={[xs[i]!, 0.76, PART_Z]}
          size={[0.9, 1.2, 0.9]}
          color={part.id === 'kitchen' && kitchenStopped ? palette.slate : part.color}
          highlighted={highlight.has('parts') || highlight.has(part.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The in-process bus, or Kafka with its two topic shelves */}
      {onKafka ? (
        <>
          <Block
            position={[0, 1, 1.2]}
            size={[1.4, 2, 1]}
            color={palette.slate}
            highlighted={highlight.has('broker')}
            reducedMotion={reducedMotion}
          />
          {[0, 1].map((shelf) => (
            <Block
              key={`topic-${shelf}`}
              position={[0, 0.7 + shelf * 0.8, 1.85]}
              size={[2.4, 0.12, 0.5]}
              color={palette.yellow}
              highlighted={highlight.has('topics')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : (
        <Block
          position={[0, 0.1, 0.2]}
          size={[6.4, 0.2, 0.4]}
          color={palette.slate}
          highlighted={highlight.has('bus')}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Events resting on the topics: an order on cafe.OrderPlaced, and later OrderReady on cafe.OrderReady */}
      {apart && stepId !== 'what-you-have-built' ? (
        <Block
          position={[-0.6, 0.94, 1.85]}
          size={[0.4, 0.36, 0.36]}
          color={palette.orange}
          highlighted={highlight.has('topics')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {kitchenStopped ? (
        <Block
          position={[0.2, 0.94, 1.85]}
          size={[0.4, 0.36, 0.36]}
          color={palette.orange}
          highlighted={highlight.has('waiting')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {stepId === 'what-you-have-built' ? (
        <Block
          position={[0.4, 1.74, 1.85]}
          size={[0.4, 0.36, 0.36]}
          color={palette.teal}
          highlighted={highlight.has('broker')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
