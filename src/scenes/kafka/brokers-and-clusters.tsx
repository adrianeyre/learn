import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './brokers-and-clusters.meta';

/**
 * Kafka · Brokers & Clusters (KRaft) — three broker blocks in a row on a
 * platform, each with a flat KRaft controller slab on top (the active one is
 * raised). Small partition cubes stand in front of the brokers that hold
 * them, and the till's lines run along the floor to its bootstrap server or
 * to the partition leaders it writes to. When kafka-2 stops it turns
 * see-through and the active controller moves to kafka-1.
 */

const BROKER_X = [-3, 0, 3] as const;
const BROKER_Y = 1.0;
const BROKER_SIZE: [number, number, number] = [2, 1.4, 1.6];
const SLAB_Y = 1.82;
const ACTIVE_SLAB_Y = 2.25;
const PARTITION_Z = 1.3;
const PARTITION_Y = 0.55;
const TILL: [number, number, number] = [0, 0.75, 3.4];
const LINE_Y = 0.4;
const LINE_W = 0.08;
/** Which broker (0–2) holds each table-bookings partition, as in the Lesson's output. */
const BOOKINGS: readonly { broker: number; offset: number }[] = [
  { broker: 1, offset: -0.45 }, // partition 0 on kafka-2
  { broker: 2, offset: -0.45 }, // partition 1 on kafka-3
  { broker: 0, offset: -0.45 }, // partition 2 on kafka-1
  { broker: 2, offset: 0.45 }, // partition 3 on kafka-3
  { broker: 0, offset: 0.45 }, // partition 4 on kafka-1
  { broker: 1, offset: 0.45 }, // partition 5 on kafka-2
];

/** A thin bar along the floor between two points that share an x or a z. */
function FloorLine({
  from,
  to,
  color,
  highlighted,
  reducedMotion,
}: {
  from: [number, number];
  to: [number, number];
  color: string;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  const [x1, z1] = from;
  const [x2, z2] = to;
  const size: [number, number, number] = [
    Math.max(Math.abs(x2 - x1), LINE_W),
    LINE_W,
    Math.max(Math.abs(z2 - z1), LINE_W),
  ];
  return (
    <Block
      position={[(x1 + x2) / 2, LINE_Y, (z1 + z2) / 2]}
      size={size}
      color={color}
      highlighted={highlighted}
      reducedMotion={reducedMotion}
    />
  );
}

/** An L-shaped line from the till to the front of one broker's partitions. */
function TillLine({
  broker,
  id,
  highlight,
  reducedMotion,
}: {
  broker: number;
  id: string;
  highlight: ReadonlySet<string>;
  reducedMotion: boolean;
}) {
  const x = BROKER_X[broker] ?? 0;
  const on = highlight.has(id);
  return (
    <>
      <FloorLine
        from={[TILL[0], TILL[2]]}
        to={[x, TILL[2]]}
        color={palette.yellow}
        highlighted={on}
        reducedMotion={reducedMotion}
      />
      <FloorLine
        from={[x, TILL[2]]}
        to={[x, PARTITION_Z + 0.3]}
        color={palette.yellow}
        highlighted={on}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const r = { reducedMotion };
  if (stepId === null || stepId === 'tidy-up') {
    return (
      <>
        <Lights />
        <Floor />
        <Block position={[0, 0.15, 0]} size={[10, 0.3, 7]} color={palette.slate} {...r} />
      </>
    );
  }

  const oneBroker = stepId === 'one-broker';
  const lost = stepId === 'lose-a-controller';
  const showControllers = [
    'kraft-controllers',
    'spread-partitions',
    'orders-on-the-cluster',
    'lose-a-controller',
  ].includes(stepId);
  const showBookings = stepId === 'spread-partitions';
  const showOrders = stepId === 'orders-on-the-cluster' || lost;
  const activeController = lost ? 0 : 1;
  const brokers = oneBroker ? [0] : [0, 1, 2];

  return (
    <>
      <Lights />
      <Floor />
      <Block position={[0, 0.15, 0]} size={[10, 0.3, 7]} color={palette.slate} {...r} />
      {brokers.map((b) => {
        const x = BROKER_X[b] ?? 0;
        const stopped = lost && b === 1;
        const active = b === activeController;
        return (
          <group key={b}>
            <Block
              position={[x, BROKER_Y, 0]}
              size={BROKER_SIZE}
              color={palette.violet}
              opacity={stopped ? 0.3 : 1}
              highlighted={highlight.has(`broker-${b + 1}`)}
              {...r}
            />
            {showControllers ? (
              <Block
                position={[x, stopped ? 0.9 : active ? ACTIVE_SLAB_Y : SLAB_Y, 0]}
                size={[1.6, 0.22, 1.2]}
                color={palette.teal}
                opacity={stopped ? 0.3 : 1}
                highlighted={highlight.has(`controller-${b + 1}`)}
                {...r}
              />
            ) : null}
          </group>
        );
      })}
      {showControllers ? (
        <>
          {/* The metadata quorum: thin bars joining the controllers */}
          <Block
            position={[-1.5, SLAB_Y, 0]}
            size={[1.4, 0.06, 0.06]}
            color={palette.teal}
            opacity={lost ? 0.3 : 1}
            {...r}
          />
          <Block
            position={[1.5, SLAB_Y, 0]}
            size={[1.4, 0.06, 0.06]}
            color={palette.teal}
            opacity={lost ? 0.3 : 1}
            {...r}
          />
        </>
      ) : null}
      {showBookings
        ? BOOKINGS.map((p, i) => (
            <Block
              key={i}
              position={[(BROKER_X[p.broker] ?? 0) + p.offset, PARTITION_Y, PARTITION_Z]}
              size={[0.5, 0.5, 0.5]}
              color={palette.pink}
              highlighted={highlight.has(`partition-${i}`)}
              {...r}
            />
          ))
        : null}
      {showOrders
        ? BROKER_X.map((x, b) => (
            <Block
              key={b}
              position={[x, PARTITION_Y, PARTITION_Z]}
              size={[0.55, 0.55, 0.55]}
              color={palette.orange}
              opacity={lost && b === 1 ? 0.3 : 1}
              highlighted={highlight.has(`order-partition-${b}`)}
              {...r}
            />
          ))
        : null}
      {/* The till (and, with one broker, the kitchen) */}
      {oneBroker ? (
        <>
          <Block position={[-4, 0.75, 3]} size={[0.9, 0.9, 0.9]} color={palette.yellow} {...r} />
          <Block position={[-2, 0.75, 3]} size={[0.9, 0.9, 0.9]} color={palette.teal} {...r} />
          <FloorLine from={[-4, 2.55]} to={[-4, 0.8]} color={palette.yellow} highlighted={false} {...r} />
          <FloorLine from={[-2, 2.55]} to={[-2, 0.8]} color={palette.teal} highlighted={false} {...r} />
        </>
      ) : (
        <Block
          position={TILL}
          size={[0.9, 0.9, 0.9]}
          color={palette.yellow}
          highlighted={highlight.has('till')}
          {...r}
        />
      )}
      {stepId === 'bootstrap-servers' ? <TillLine broker={0} id="bootstrap-line" highlight={highlight} {...r} /> : null}
      {showOrders ? (
        <>
          <TillLine broker={0} id="order-line-1" highlight={highlight} {...r} />
          <TillLine broker={2} id="order-line-3" highlight={highlight} {...r} />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
