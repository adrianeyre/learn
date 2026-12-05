import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './idempotency-ordering-and-delivery.meta';

/**
 * Event-Driven Architecture · Idempotency, Ordering & Delivery — a belt from the
 * broker to the kitchen. A duplicate event makes two lattes until the kitchen's
 * inbox skips it; a late event would turn the screen back until it is ignored.
 */

const BELT_Y = 0.15;
const EVENT_Y = 0.45;
const CUP = [0.35, 0.5, 0.35] as Vec3;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const duplicate = stepId === 'duplicates' || stepId === 'idempotent-consumers' || stepId === 'try-the-fix';
  const inbox = stepId === 'idempotent-consumers' || stepId === 'try-the-fix';
  const screen = stepId === 'ordering' || stepId === 'try-the-fix';
  const lattes = stepId === 'duplicates' ? 2 : duplicate ? 1 : 0;
  // The copy rides the belt until an inbox skips it, then it is pushed off to the side.
  const copyAt: Vec3 = inbox ? [1.6, 0.25, 1.4] : [0.4, EVENT_Y, 0];

  return (
    <>
      <Lights />
      <Floor />

      {/* The broker, the belt and the kitchen */}
      <Block position={[-3.6, 0.8, 0]} size={[1, 1.6, 1.2]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[0, BELT_Y, 0]} size={[6.2, 0.3, 0.8]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[3.6, 0.7, 0]} size={[1.2, 1.4, 1.2]} color={palette.violet} reducedMotion={reducedMotion} />

      {/* The event, and its acknowledgement going back */}
      <Block
        position={[stepId === 'delivery-guarantees' ? 2.4 : 1.4, EVENT_Y, 0]}
        size={[0.5, 0.3, 0.5]}
        color={palette.yellow}
        reducedMotion={reducedMotion}
      />
      {stepId === 'delivery-guarantees' ? (
        <Block
          position={[-1, 0.25, -0.75]}
          size={[0.35, 0.3, 0.35]}
          color={palette.teal}
          highlighted={highlight.has('ack')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {duplicate ? (
        <Block
          position={copyAt}
          size={[0.5, 0.3, 0.5]}
          color={palette.yellow}
          highlighted={highlight.has('copy')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Lattes made by the kitchen */}
      {Array.from({ length: lattes }, (_, i) => (
        <Block
          key={`latte-${i}`}
          position={[4.6 + i * 0.5, 0.25, 0.6]}
          size={CUP}
          color={palette.orange}
          highlighted={highlight.has('lattes')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The inbox: a tray of handled ids */}
      {inbox ? (
        <>
          <Block
            position={[3.2, 0.2, 1.2]}
            size={[1, 0.2, 0.7]}
            color={palette.teal}
            highlighted={highlight.has('inbox')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[3.2, 0.35, 1.2]}
            size={[0.3, 0.1, 0.3]}
            color={palette.yellow}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* Ordering: ready overtakes a late placed event; the screen shows the order's stage */}
      {stepId === 'ordering' ? (
        <>
          <Block
            position={[-0.4, EVENT_Y, 0]}
            size={[0.5, 0.3, 0.5]}
            color={palette.teal}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[-2, EVENT_Y, 0]}
            size={[0.5, 0.3, 0.5]}
            color={palette.pink}
            highlighted={highlight.has('late')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
      {stepId === 'try-the-fix' ? (
        <Block position={[1.6, 0.25, -1.4]} size={[0.5, 0.3, 0.5]} color={palette.pink} reducedMotion={reducedMotion} />
      ) : null}
      {screen ? (
        <>
          <Block
            position={[3.6, 1.6, -1.4]}
            size={[1.8, 1.4, 0.15]}
            color={palette.teal}
            highlighted={highlight.has('screen')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[3.6, 1.6, -1.3]}
            size={[1.2, 0.3, 0.06]}
            color={stepId === 'try-the-fix' ? palette.yellow : palette.pink}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
