import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './topics-partitions-and-offsets.meta';

/**
 * Kafka · Topics, Partitions & Offsets — the orders-placed topic is a violet
 * platform holding three rows, one per partition, each filling with yellow
 * events from its own left-hand end (partition 1 stays empty). Pink markers
 * show each row's end offset; a teal reader reads partition 2 from offset 2.
 * A smaller table-bookings topic behind it gets Ali's two bookings in one row
 * and Dee's in the other. Under retention, the oldest events fade away.
 */

const STEPS = [
  'describe-the-topic',
  'partitions',
  'offsets',
  'read-a-partition',
  'create-a-topic',
  'keys',
  'retention',
  'tidy-up',
] as const;

const slotX = (offset: number) => -3.6 + offset * 0.85;
const EVENT_Y = 0.6;
/** Orders topic: the z position of partitions 0, 1 and 2, and how many events each holds. */
const ORDER_ROWS = [
  { z: 1.6, events: 7 },
  { z: 0.6, events: 0 },
  { z: -0.4, events: 5 },
] as const;
const ORDERS_X = (slotX(0) - 0.5 + slotX(8) + 0.5) / 2;
const ORDERS_WIDTH = slotX(8) - slotX(0) + 1.2;
/** Bookings topic: the z position of partitions 0 and 1. */
const BOOKING_ROWS = [-2.4, -3.2] as const;
const BOOKINGS_X = (slotX(0) - 0.5 + slotX(3) + 0.5) / 2;
const BOOKINGS_WIDTH = slotX(3) - slotX(0) + 1.2;
/** Events older than this many offsets are gone after retention. */
const EXPIRED = 2;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const r = { reducedMotion };
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  if (index < 0 || stepId === 'tidy-up') {
    return (
      <>
        <Lights />
        <Floor />
      </>
    );
  }
  const showEnds = stepId === 'offsets';
  const reading = stepId === 'read-a-partition';
  const bookings = index >= STEPS.indexOf('create-a-topic');
  const keyed = index >= STEPS.indexOf('keys');
  const retention = stepId === 'retention';

  return (
    <>
      <Lights />
      <Floor />
      {/* The orders-placed topic */}
      <Block
        position={[ORDERS_X, 0.1, 0.6]}
        size={[ORDERS_WIDTH, 0.2, 3.2]}
        color={palette.violet}
        opacity={0.35}
        highlighted={highlight.has('orders-topic')}
        {...r}
      />
      {ORDER_ROWS.map((row, partition) => (
        <group key={partition}>
          <Block
            position={[ORDERS_X, 0.25, row.z]}
            size={[ORDERS_WIDTH - 0.3, 0.1, 0.75]}
            color={palette.violet}
            highlighted={highlight.has(`partition-${partition}`)}
            {...r}
          />
          {Array.from({ length: row.events }, (_, offset) => (
            <Block
              key={offset}
              position={[slotX(offset), EVENT_Y, row.z]}
              size={[0.6, 0.6, 0.6]}
              color={palette.yellow}
              opacity={retention && offset < EXPIRED ? 0.25 : 1}
              highlighted={highlight.has(`p${partition}-${offset}`)}
              {...r}
            />
          ))}
          {showEnds ? (
            <Block
              position={[slotX(row.events) - 0.1, 0.7, row.z]}
              size={[0.08, 0.8, 0.7]}
              color={palette.pink}
              highlighted={highlight.has(`end-${partition}`)}
              {...r}
            />
          ) : null}
        </group>
      ))}
      {reading ? (
        <Block
          position={[slotX(2), 0.55, -1.35]}
          size={[0.7, 0.7, 0.7]}
          color={palette.teal}
          highlighted={highlight.has('reader')}
          {...r}
        />
      ) : null}
      {retention ? (
        <Block
          position={[slotX(EXPIRED) - 0.45, 0.6, 0.6]}
          size={[0.08, 0.9, 3]}
          color={palette.slate}
          highlighted={highlight.has('retention')}
          {...r}
        />
      ) : null}
      {bookings ? (
        <>
          {/* The table-bookings topic, with two partitions */}
          <Block
            position={[BOOKINGS_X, 0.1, (BOOKING_ROWS[0] + BOOKING_ROWS[1]) / 2]}
            size={[BOOKINGS_WIDTH, 0.2, 1.8]}
            color={palette.violet}
            opacity={0.35}
            highlighted={highlight.has('bookings-topic')}
            {...r}
          />
          {BOOKING_ROWS.map((z) => (
            <Block
              key={z}
              position={[BOOKINGS_X, 0.25, z]}
              size={[BOOKINGS_WIDTH - 0.3, 0.1, 0.7]}
              color={palette.violet}
              highlighted={highlight.has('bookings-topic')}
              {...r}
            />
          ))}
        </>
      ) : null}
      {keyed ? (
        <>
          {/* Ali's two bookings in partition 0; Dee's in partition 1 */}
          <Block
            position={[slotX(0), EVENT_Y, BOOKING_ROWS[0]]}
            size={[0.6, 0.6, 0.6]}
            color={palette.orange}
            highlighted={highlight.has('booking-ali-0')}
            {...r}
          />
          <Block
            position={[slotX(1), EVENT_Y, BOOKING_ROWS[0]]}
            size={[0.6, 0.6, 0.6]}
            color={palette.orange}
            highlighted={highlight.has('booking-ali-1')}
            {...r}
          />
          <Block
            position={[slotX(0), EVENT_Y, BOOKING_ROWS[1]]}
            size={[0.6, 0.6, 0.6]}
            color={palette.teal}
            highlighted={highlight.has('booking-dee-0')}
            {...r}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
