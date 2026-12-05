import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './producers.meta';

/**
 * Kafka · Producers — the till (a producer) on the left, a hash block in the
 * middle and the orders-placed topic on the right as three partition lanes.
 * Records are cubes: tall pink for Ali's key, tall teal for Bea's, tall
 * yellow for other customers and flat grey for records with no key. Each
 * Step adds the records the Lesson really sent, in the lanes they landed in.
 */

const WHITE = '#ffffff';
const TILL: [number, number, number] = [-4.5, 0.7, 0];
const CONSOLE: [number, number, number] = [-4.5, 0.6, 2.4];
const HASH_X = -2.4;
/** Partition 0 at the back, 1 in the middle, 2 at the front. */
const laneZ = (partition: number) => -1.6 + partition * 1.6;
const LANE_START = -0.9;
const LANE_LENGTH = 7.2;
const slotX = (offset: number) => -0.6 + offset * 0.52;

type Kind = 'ali' | 'bea' | 'other' | 'none';

const KIND_COLOUR: Record<Kind, string> = {
  ali: palette.pink,
  bea: palette.teal,
  other: palette.yellow,
  none: palette.slate,
};

/** The records the Lesson sends, in order, on partitions 0, 1 and 2. */
type Lanes = [Kind[], Kind[], Kind[]];
const P0_SENT: Kind[] = ['other', 'bea'];
const P2_SENT: Kind[] = ['ali', 'ali', 'other', 'other'];
const P0_KEYED: Kind[] = [...P0_SENT, 'bea', 'bea', 'bea'];
const P2_KEYED: Kind[] = [...P2_SENT, 'ali', 'ali', 'ali'];
const P1_NO_KEY: Kind[] = ['none', 'none', 'none'];
const P2_NO_KEY: Kind[] = [...P2_KEYED, 'none', 'none', 'none'];
const SENT: Lanes = [P0_SENT, [], P2_SENT];
const KEYED: Lanes = [P0_KEYED, [], P2_KEYED];
const NO_KEY: Lanes = [P0_KEYED, P1_NO_KEY, P2_NO_KEY];
const CONSOLE_SENT: Lanes = [P0_KEYED, P1_NO_KEY, [...P2_NO_KEY, 'bea', 'other', 'bea']];

function recordsFor(stepId: string | null): Lanes {
  switch (stepId) {
    case 'send-from-the-till':
    case 'read-the-records':
      return SENT;
    case 'key-chooses-partition':
      return KEYED;
    case 'no-key':
      return NO_KEY;
    case 'console-producer':
      return CONSOLE_SENT;
    default:
      return [[], [], []];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const r = { reducedMotion };
  if (stepId === 'tidy-up') {
    return (
      <>
        <Lights />
        <Floor />
      </>
    );
  }
  const lanes = recordsFor(stepId);
  const showRecord = stepId === 'what-is-a-record';
  const showReceipt = stepId === 'send-from-the-till';
  const showConsole = stepId === 'console-producer';

  return (
    <>
      <Lights />
      <Floor />
      {/* The till: the producer */}
      <Block position={TILL} size={[1.2, 1.4, 1.2]} color={palette.pink} highlighted={highlight.has('till')} {...r} />
      {/* The hash every keyed record passes through */}
      <Block
        position={[HASH_X, 0.45, 0]}
        size={[0.7, 0.9, 0.7]}
        color={palette.slate}
        highlighted={highlight.has('hash')}
        {...r}
      />
      {/* The orders-placed topic: three partition lanes */}
      {[0, 1, 2].map((p) => (
        <Block
          key={p}
          position={[LANE_START + LANE_LENGTH / 2, 0.1, laneZ(p)]}
          size={[LANE_LENGTH, 0.2, 1]}
          color={palette.violet}
          opacity={0.45}
          highlighted={highlight.has(`partition-${p}`)}
          {...r}
        />
      ))}
      {lanes.map((records, p) =>
        records.map((kind, offset) => {
          const height = kind === 'none' ? 0.18 : 0.42;
          return (
            <Block
              key={`${p}-${offset}`}
              position={[slotX(offset), 0.2 + height / 2, laneZ(p)]}
              size={[0.4, height, 0.4]}
              color={KIND_COLOUR[kind]}
              {...r}
            />
          );
        }),
      )}
      {showRecord ? (
        <>
          {/* One record: timestamp, headers, value and key, bottom to top */}
          <Block position={[-3, 0.1, 0]} size={[1.1, 0.16, 1.1]} color={palette.teal} {...r} />
          <Block position={[-3, 0.26, 0]} size={[1.1, 0.12, 1.1]} color={WHITE} {...r} />
          <Block
            position={[-3, 0.72, 0]}
            size={[1.1, 0.8, 1.1]}
            color={palette.yellow}
            highlighted={highlight.has('record')}
            {...r}
          />
          <Block
            position={[-3, 1.34, 0]}
            size={[0.5, 0.4, 0.5]}
            color={palette.pink}
            highlighted={highlight.has('record')}
            {...r}
          />
        </>
      ) : null}
      {showReceipt ? (
        <Block
          position={[TILL[0] + 1, 0.3, 0.9]}
          size={[0.5, 0.08, 0.35]}
          color={WHITE}
          highlighted={highlight.has('receipt')}
          {...r}
        />
      ) : null}
      {showConsole ? (
        <Block
          position={CONSOLE}
          size={[1, 1.2, 1]}
          color={palette.violet}
          highlighted={highlight.has('console')}
          {...r}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
