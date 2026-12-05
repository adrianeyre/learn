import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './event-streaming-explained.meta';

/**
 * Kafka · Event Streaming Explained — first the till calls the kitchen
 * directly (two bars: request and reply, with the till waiting). Then the
 * bars go, and the till writes yellow events onto the end of a long violet
 * rail, the log. Readers stand in front of it under pink bookmark flags. A
 * grey broker platform carries the log, with two more behind for a cluster.
 */

const TILL: [number, number, number] = [-5, 0.6, 0];
const KITCHEN_CALL: [number, number, number] = [-1.5, 0.6, 0];
const READER_Z = 1.8;
const EVENT_Y = 0.62;
const RAIL_Y = 0.27;
/** The x position of each log slot (offset 0–8). */
const slotX = (offset: number) => -3.6 + offset * 0.85;
const RAIL_X = (slotX(0) - 0.5 + slotX(8) + 0.5) / 2;
const RAIL_LENGTH = slotX(8) - slotX(0) + 1;

interface StepState {
  events: number;
  call: boolean;
  rail: boolean;
  broker: boolean;
  cluster: boolean;
  /** Reader offsets (undefined = not shown); flags only shows bookmarks without readers. */
  kitchen?: number | 'call';
  stock?: number;
  console?: number;
  flags?: number[];
}

function stateFor(stepId: string | null): StepState | null {
  const base = { call: false, rail: true, broker: false, cluster: false };
  switch (stepId) {
    case 'calls-or-events':
      return { ...base, events: 0, call: true, rail: false, kitchen: 'call' };
    case 'events':
      return { ...base, events: 1, rail: false, kitchen: 'call' };
    case 'the-log':
      return { ...base, events: 6, flags: [2, 4] };
    case 'producers-and-consumers':
      return { ...base, events: 6, kitchen: 4, stock: 2 };
    case 'kafka':
      return { ...base, events: 6, kitchen: 4, stock: 2, broker: true, cluster: true };
    case 'start-the-cafe':
      return { ...base, events: 9, kitchen: 8, broker: true };
    case 'read-the-log':
      return { ...base, events: 9, kitchen: 8, console: 0, broker: true };
    default:
      return null;
  }
}

function Flag({ offset, lit, reducedMotion }: { offset: number; lit: boolean; reducedMotion: boolean }) {
  const x = slotX(offset);
  return (
    <>
      <Block position={[x, 1.35, 0.55]} size={[0.06, 0.7, 0.06]} color={palette.pink} reducedMotion={reducedMotion} />
      <Block
        position={[x + 0.17, 1.6, 0.55]}
        size={[0.3, 0.2, 0.04]}
        color={palette.pink}
        highlighted={lit}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const r = { reducedMotion };
  const state = stateFor(stepId);
  if (!state) {
    return (
      <>
        <Lights />
        <Floor />
      </>
    );
  }
  const kitchenPos: [number, number, number] | null =
    state.kitchen === 'call'
      ? KITCHEN_CALL
      : state.kitchen === undefined
        ? null
        : [slotX(state.kitchen), 0.6, READER_Z];
  const readerFlags = [state.kitchen, state.stock, state.console].filter(
    (offset): offset is number => typeof offset === 'number',
  );
  const flags = state.flags ?? readerFlags;

  return (
    <>
      <Lights />
      <Floor />
      {/* The till: the producer */}
      <Block position={TILL} size={[0.9, 0.9, 0.9]} color={palette.orange} highlighted={highlight.has('till')} {...r} />
      {state.call ? (
        <>
          {/* Request (front bar) and reply (back bar) between the till and the kitchen */}
          <Block
            position={[(TILL[0] + KITCHEN_CALL[0]) / 2, 0.75, 0.18]}
            size={[KITCHEN_CALL[0] - TILL[0] - 0.9, 0.08, 0.08]}
            color={palette.slate}
            highlighted={highlight.has('call')}
            {...r}
          />
          <Block
            position={[(TILL[0] + KITCHEN_CALL[0]) / 2, 0.55, -0.18]}
            size={[KITCHEN_CALL[0] - TILL[0] - 0.9, 0.08, 0.08]}
            color={palette.slate}
            highlighted={highlight.has('call')}
            {...r}
          />
          {/* The till, stuck waiting for its answer */}
          <Block position={[TILL[0] + 1, 1, 0]} size={[0.3, 0.3, 0.3]} color={palette.orange} {...r} />
        </>
      ) : null}
      {state.broker ? (
        <Block
          position={[RAIL_X, 0.1, 0]}
          size={[RAIL_LENGTH + 0.8, 0.2, 1.6]}
          color={palette.slate}
          highlighted={highlight.has('broker')}
          {...r}
        />
      ) : null}
      {state.cluster ? (
        <>
          <Block
            position={[RAIL_X, 0.1, -2.2]}
            size={[RAIL_LENGTH + 0.8, 0.2, 1.6]}
            color={palette.slate}
            opacity={0.4}
            highlighted={highlight.has('cluster')}
            {...r}
          />
          <Block
            position={[RAIL_X, 0.1, -4.2]}
            size={[RAIL_LENGTH + 0.8, 0.2, 1.6]}
            color={palette.slate}
            opacity={0.4}
            highlighted={highlight.has('cluster')}
            {...r}
          />
        </>
      ) : null}
      {state.rail ? (
        <Block
          position={[RAIL_X, RAIL_Y, 0]}
          size={[RAIL_LENGTH, 0.1, 1]}
          color={palette.violet}
          highlighted={highlight.has('log')}
          {...r}
        />
      ) : null}
      {Array.from({ length: state.events }, (_, offset) => (
        <Block
          key={offset}
          position={[slotX(offset), EVENT_Y, 0]}
          size={[0.6, 0.6, 0.6]}
          color={palette.yellow}
          highlighted={highlight.has(`event-${offset}`)}
          {...r}
        />
      ))}
      {kitchenPos ? (
        <Block
          position={kitchenPos}
          size={[0.9, 0.9, 0.9]}
          color={palette.teal}
          highlighted={highlight.has('kitchen')}
          {...r}
        />
      ) : null}
      {state.stock !== undefined ? (
        <Block
          position={[slotX(state.stock), 0.5, READER_Z]}
          size={[0.7, 0.7, 0.7]}
          color={palette.pink}
          highlighted={highlight.has('stock')}
          {...r}
        />
      ) : null}
      {state.console !== undefined ? (
        <Block
          position={[slotX(state.console), 0.5, READER_Z]}
          size={[0.7, 0.7, 0.7]}
          color={palette.pink}
          highlighted={highlight.has('console')}
          {...r}
        />
      ) : null}
      {state.rail
        ? flags.map((offset) => (
            <Flag key={offset} offset={offset} lit={highlight.has('log')} reducedMotion={reducedMotion} />
          ))
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
