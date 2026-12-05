import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './cqrs.meta';

/**
 * Event-Driven Architecture · CQRS — the till and the event store on the
 * write side; a wall; then a projector carrying events to the dashboard, a
 * read model built for questions, on the read side.
 */

const TILL: Vec3 = [-3.2, 0.6, 0];
const STORE_X = -1.6;
const SLAB = 0.22;

const READ_STEPS = new Set(['the-read-model', 'eventual-consistency', 'when-to-use-cqrs']);
const SPLIT_STEPS = new Set(['commands-and-queries', ...READ_STEPS]);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const split = stepId !== null && SPLIT_STEPS.has(stepId);
  const read = stepId !== null && READ_STEPS.has(stepId);
  const newEvent = stepId === 'eventual-consistency' || stepId === 'when-to-use-cqrs';
  const caughtUp = stepId === 'when-to-use-cqrs';
  // Dashboard bars: orders, takings and items sold; they grow once the new event is applied.
  const bars = caughtUp ? [1.1, 1.3, 1.2] : [0.8, 1, 0.9];

  return (
    <>
      <Lights />
      <Floor />

      {/* Write side: the till, a command arriving, and the event store */}
      <Block position={TILL} size={[1.2, 1.2, 1.2]} color={palette.violet} reducedMotion={reducedMotion} />
      <Block
        position={split ? [-3.2, 1.45, 0] : [-3.2, 0.25, 2.5]}
        size={[0.5, 0.5, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('command')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[STORE_X, 1.1, 0]}
        size={[1.1, 2.2, 1.1]}
        color={palette.slate}
        opacity={0.45}
        highlighted={highlight.has('store')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2, 3].map((i) => (
        <Block
          key={`event-${i}`}
          position={[STORE_X, 0.2 + i * (SLAB + 0.08), 0]}
          size={[0.9, SLAB, 0.9]}
          color={palette.yellow}
          reducedMotion={reducedMotion}
        />
      ))}
      {newEvent ? (
        <Block
          position={[STORE_X, 0.2 + 4 * (SLAB + 0.08), 0]}
          size={[0.9, SLAB, 0.9]}
          color={palette.pink}
          highlighted={highlight.has('new-event')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The wall between the two sides: only events cross it */}
      {split ? (
        <Block
          position={[0, 0.3, 0]}
          size={[0.15, 0.6, 4]}
          color={palette.slate}
          highlighted={highlight.has('wall')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Read side: the projector and the dashboard */}
      {read ? (
        <>
          <Block
            position={[0, 0.85, 0.6]}
            size={[0.5, 0.5, 0.5]}
            color={palette.pink}
            highlighted={highlight.has('projector')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[2.6, 1.1, 0]}
            size={[1.8, 2.2, 0.15]}
            color={palette.teal}
            highlighted={highlight.has('dashboard')}
            reducedMotion={reducedMotion}
          />
          {bars.map((height, i) => (
            <Block
              key={`bar-${i}`}
              position={[2.05 + i * 0.55, 0.3 + height / 2, 0.12]}
              size={[0.35, height, 0.08]}
              color={palette.yellow}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}
      {stepId === 'when-to-use-cqrs' ? (
        <Block
          position={[4.3, 0.8, 0]}
          size={[1.2, 1.6, 0.15]}
          color={palette.teal}
          highlighted={highlight.has('second-board')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
