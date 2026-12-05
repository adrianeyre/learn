import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './event-sourcing.meta';

/**
 * Event-Driven Architecture · Event Sourcing — a shelf of events (the event store) and a tower of Ali's points.
 * The tower is rebuilt by replaying the events; a correcting event is added on the end; a snapshot marker shows
 * where a long replay can start.
 */

const SHELF_Y = 0.1;
const STEP_X = 0.9;
const FIRST_X = -4.2;
const TOWER_X = 4;
const BLOCK = 0.4;

// The café's first events: what each one is, and how many tower blocks of points it is worth (one per 4 points).
const EVENTS = [
  { kind: 'order', color: palette.orange, worth: 3 },
  { kind: 'ready', color: palette.teal, worth: 0 },
  { kind: 'order', color: palette.orange, worth: 1 },
  { kind: 'ready', color: palette.teal, worth: 0 },
] as const;
const MORE_EVENTS = 4; // extra events on the long shelf in the last Step

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const stored = stepId !== null && stepId !== 'a-forgetful-cafe';
  const corrected = stepId === 'corrections' || stepId === 'when-to-use-it';
  const long = stepId === 'when-to-use-it';

  const tower = stepId === 'replay' ? 4 : corrected ? 6 : 1; // forgotten: 1 block; replayed: 3 + 1; with goodwill: +2
  const shown = stored ? EVENTS.length + (corrected ? 1 : 0) + (long ? MORE_EVENTS : 0) : 0;

  return (
    <>
      <Lights />
      <Floor />

      {/* The event store: a long shelf */}
      <Block
        position={[-0.6, SHELF_Y - 0.05, 0]}
        size={[8.4, 0.1, 1]}
        color={palette.slate}
        highlighted={highlight.has('store')}
        reducedMotion={reducedMotion}
      />

      {/* The events on the shelf, oldest on the left. Hidden ones wait under the floor at the right-hand end. */}
      {Array.from({ length: EVENTS.length + 1 + MORE_EVENTS }, (_, i) => {
        const event = EVENTS[i];
        const goodwill = i === EVENTS.length;
        const color = event ? event.color : goodwill ? palette.pink : i % 2 ? palette.teal : palette.orange;
        const visible = i < shown;
        const lit = (event?.kind === 'order' && highlight.has('orders')) || (goodwill && highlight.has('goodwill'));
        return (
          <Block
            key={`event-${i}`}
            position={[FIRST_X + i * STEP_X, visible ? SHELF_Y + 0.3 : -0.6, 0]}
            size={[0.6, 0.5, 0.6]}
            color={color}
            highlighted={lit || (visible && highlight.has('store'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A snapshot marker beside the long shelf */}
      <Block
        position={[FIRST_X + 4.5 * STEP_X, long ? 0.6 : -1, 0.8]}
        size={[0.2, 1.2, 0.2]}
        color={palette.violet}
        highlighted={highlight.has('snapshot')}
        reducedMotion={reducedMotion}
      />

      {/* Ali's points: a tower rebuilt from the events */}
      {Array.from({ length: 6 }, (_, i) => (
        <Block
          key={`point-${i}`}
          position={[TOWER_X, i < tower ? BLOCK / 2 + i * BLOCK : -0.5, 1.4]}
          size={[0.6, BLOCK - 0.02, 0.6]}
          color={palette.yellow}
          highlighted={highlight.has('points')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
