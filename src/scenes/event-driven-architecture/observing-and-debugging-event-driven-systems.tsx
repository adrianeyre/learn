import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './observing-and-debugging-event-driven-systems.meta';

/**
 * Event-Driven Architecture · Observing & Debugging Event-Driven Systems — the café's parts behind an event
 * bus. An order event reaches every part but the broken kitchen, whose copy first vanishes, then is caught in a
 * dead-letter tray and retried. Pink tags (correlation ids) and a pink line (causation) tie one order's events.
 */

const BUS_Z = 0.6;
const PART_Z = -1;
const TILL_X = -3.6;
const PARTS = [
  { id: 'kitchen', x: -1.5, color: palette.orange },
  { id: 'screen', x: 0, color: palette.teal },
  { id: 'stock', x: 1.5, color: palette.yellow },
  { id: 'loyalty', x: 3, color: palette.pink },
] as const;
const TRAY: Vec3 = [-1.5, 0.12, 1.8];

const TAGGED = new Set(['correlation-and-causation', 'trace-and-retry', 'observing-for-real']);
const KITCHEN_DOWN = new Set(['a-failure-that-vanishes', 'dead-letters']);
const READY_SHOWN = new Set(['correlation-and-causation', 'trace-and-retry', 'observing-for-real']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const tagged = stepId !== null && TAGGED.has(stepId);
  const kitchenDown = stepId !== null && KITCHEN_DOWN.has(stepId);
  const readyShown = stepId !== null && READY_SHOWN.has(stepId);
  const delivered = stepId !== null;
  const inTray = stepId === 'dead-letters';

  // The OrderPlaced event sits on the bus by the till; OrderReady travels from the kitchen towards the screen.
  const placedAt: Vec3 = [TILL_X + 1.2, 0.3, BUS_Z];
  const readyAt: Vec3 = [-0.75, 0.3, BUS_Z];

  return (
    <>
      <Lights />
      <Floor />

      {/* The event bus and the till */}
      <Block position={[0, 0.08, BUS_Z]} size={[8.4, 0.16, 0.5]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[TILL_X, 0.6, PART_Z]} size={[1, 1.2, 1]} color={palette.violet} reducedMotion={reducedMotion} />

      {/* The parts of the café; the kitchen goes grey while it's down */}
      {PARTS.map((part) => (
        <Block
          key={part.id}
          position={[part.x, 0.6, PART_Z]}
          size={[1, 1.2, 1]}
          color={part.id === 'kitchen' && kitchenDown ? palette.slate : part.color}
          highlighted={highlight.has(part.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The OrderPlaced event, and the copies each working part received */}
      <Block
        position={placedAt}
        size={[0.5, 0.36, 0.36]}
        color={palette.yellow}
        highlighted={highlight.has('event')}
        reducedMotion={reducedMotion}
      />
      {delivered
        ? PARTS.filter((part) => part.id !== 'kitchen' || !kitchenDown).map((part) => (
            <Block
              key={`copy-${part.id}`}
              position={[part.x, 1.4, PART_Z]}
              size={[0.36, 0.26, 0.26]}
              color={palette.yellow}
              highlighted={highlight.has('event')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* Correlation tags on each event */}
      {tagged ? (
        <Block
          position={[placedAt[0], 0.56, BUS_Z]}
          size={[0.22, 0.12, 0.22]}
          color={palette.pink}
          highlighted={highlight.has('tags')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* OrderReady, caused by OrderPlaced: the pink line is its causation id */}
      {readyShown ? (
        <>
          <Block
            position={readyAt}
            size={[0.5, 0.36, 0.36]}
            color={palette.teal}
            highlighted={highlight.has('ready')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[readyAt[0], 0.56, BUS_Z]}
            size={[0.22, 0.12, 0.22]}
            color={palette.pink}
            highlighted={highlight.has('tags')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[(placedAt[0] + readyAt[0]) / 2, 0.7, BUS_Z]}
            size={[readyAt[0] - placedAt[0], 0.06, 0.06]}
            color={palette.pink}
            highlighted={highlight.has('link')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}

      {/* The dead-letter tray in front of the kitchen, and the failed copy caught in it */}
      {stepId === 'dead-letters' || stepId === 'trace-and-retry' || stepId === 'observing-for-real' ? (
        <Block
          position={TRAY}
          size={[1.2, 0.16, 0.8]}
          color={palette.slate}
          highlighted={highlight.has('tray')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {inTray ? (
        <Block
          position={[TRAY[0], 0.38, TRAY[2]]}
          size={[0.5, 0.36, 0.36]}
          color={palette.yellow}
          highlighted={highlight.has('tray')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The monitoring board: dead letters (zero) and consumer lag (small) */}
      {stepId === 'observing-for-real' ? (
        <>
          <Block
            position={[4.6, 1, 0.4]}
            size={[0.14, 2, 1.6]}
            color={palette.violet}
            highlighted={highlight.has('board')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[4.72, 0.4, 0.05]}
            size={[0.06, 0.1, 0.3]}
            color={palette.teal}
            highlighted={highlight.has('board')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[4.72, 0.5, 0.75]}
            size={[0.06, 0.3, 0.3]}
            color={palette.yellow}
            highlighted={highlight.has('board')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
