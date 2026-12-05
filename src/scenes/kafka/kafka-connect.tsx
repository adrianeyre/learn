import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './kafka-connect.meta';

/**
 * Kafka · Kafka Connect — the Kafka platform on the right, the Connect worker
 * in the middle and two files on the left. The sink lane runs along the back
 * (solid line: orders-placed → worker → orders file); the source lane runs
 * along the front (dashed line: menu file → worker → menu topic). Tasks,
 * converters, offset tags and Connect's internal topics appear Step by Step.
 */

const STEPS = [
  'moving-data',
  'workers-and-plugins',
  'sink-connector',
  'connectors-and-tasks',
  'converters',
  'source-connector',
  'connector-offsets',
  'ecosystem-and-tidy-up',
] as const;

const WHITE = '#ffffff';
const FILE_X = -5.2;
const WORKER_X = -1.6;
const KAFKA_X = 2.6;
const TILL_X = 6;
const SINK_Z = -1.3;
const SOURCE_Z = 1.3;
const LINE_Y = 0.5;
/** Partition bars for a topic, centred on a lane. */
const PARTITION_OFFSETS = [-0.6, 0, 0.6] as const;
const TOPIC_LEFT = KAFKA_X - 1.7;
const WORKER_LEFT = WORKER_X - 1;
const WORKER_RIGHT = WORKER_X + 1;
const FILE_RIGHT = FILE_X + 0.1;

/** A straight line along x between two points, solid or dashed. */
function LaneLine({
  from,
  to,
  z,
  dashed,
  lit,
  reducedMotion,
}: {
  from: number;
  to: number;
  z: number;
  dashed: boolean;
  lit: boolean;
  reducedMotion: boolean;
}) {
  if (!dashed) {
    return (
      <Block
        position={[(from + to) / 2, LINE_Y, z]}
        size={[to - from, 0.1, 0.1]}
        color={palette.slate}
        highlighted={lit}
        reducedMotion={reducedMotion}
      />
    );
  }
  const dash = 0.3;
  const count = Math.floor((to - from) / (dash * 2));
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <Block
          key={i}
          position={[from + dash / 2 + i * dash * 2, LINE_Y, z]}
          size={[dash, 0.1, 0.1]}
          color={palette.slate}
          highlighted={lit}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const r = { reducedMotion };
  const lit = (id: string) => highlight.has(id);

  if (index < 0) {
    return (
      <>
        <Lights />
        <Floor />
      </>
    );
  }

  const sink = index >= 2;
  const sinkTask = index >= 3;
  const fanOut = stepId === 'connectors-and-tasks';
  const converters = index >= 4;
  const source = index >= 5;
  const offsets = index >= 6;
  const ecosystem = stepId === 'ecosystem-and-tidy-up';

  return (
    <>
      <Lights />
      <Floor />
      {/* Kafka: the platform, orders-placed (three partitions) and the till */}
      <Block position={[KAFKA_X, 0.15, 0]} size={[3.8, 0.3, 6.4]} color={palette.slate} {...r} />
      {PARTITION_OFFSETS.map((dz) => (
        <Block
          key={`orders-${dz}`}
          position={[KAFKA_X, 0.45, SINK_Z + dz]}
          size={[3.4, 0.3, 0.4]}
          color={palette.pink}
          highlighted={lit('orders-topic')}
          {...r}
        />
      ))}
      <Block position={[TILL_X, 0.6, SINK_Z]} size={[1, 1, 1]} color={palette.yellow} {...r} />
      <Block
        position={[(KAFKA_X + 1.7 + TILL_X - 0.5) / 2, LINE_Y, SINK_Z]}
        size={[TILL_X - 0.5 - (KAFKA_X + 1.7), 0.1, 0.1]}
        color={palette.slate}
        {...r}
      />
      {source
        ? PARTITION_OFFSETS.map((dz) => (
            <Block
              key={`menu-${dz}`}
              position={[KAFKA_X, 0.45, SOURCE_Z + dz]}
              size={[3.4, 0.3, 0.4]}
              color={palette.teal}
              highlighted={lit('menu-topic')}
              {...r}
            />
          ))
        : null}
      {offsets
        ? [KAFKA_X - 1.2, KAFKA_X, KAFKA_X + 1.2].map((x) => (
            <Block
              key={`internal-${x}`}
              position={[x, 0.42, 2.8]}
              size={[1, 0.25, 0.35]}
              color={palette.slate}
              highlighted={lit('internal-topics')}
              {...r}
            />
          ))
        : null}

      {/* The Connect worker */}
      <Block
        position={[WORKER_X, 0.75, 0]}
        size={[2, 1.2, 4.6]}
        color={palette.violet}
        highlighted={lit('worker')}
        {...r}
      />
      {/* Plugins loaded from plugin.path */}
      {index >= 1
        ? [WORKER_X - 0.4, WORKER_X + 0.4].map((x) => (
            <Block
              key={`plugin-${x}`}
              position={[x, 1.55, 0]}
              size={[0.4, 0.4, 0.4]}
              color={WHITE}
              highlighted={lit('plugins')}
              {...r}
            />
          ))
        : null}
      {/* Tasks */}
      {sinkTask ? (
        <Block
          position={[WORKER_X, 1.6, SINK_Z]}
          size={[0.5, 0.5, 0.5]}
          color={palette.orange}
          highlighted={lit('sink-task')}
          {...r}
        />
      ) : null}
      {source ? (
        <Block
          position={[WORKER_X, 1.6, SOURCE_Z]}
          size={[0.5, 0.5, 0.5]}
          color={palette.orange}
          highlighted={lit('source-task')}
          {...r}
        />
      ) : null}
      {/* The one sink task reads all three partitions */}
      {fanOut
        ? PARTITION_OFFSETS.map((dz) => (
            <Block
              key={`fan-${dz}`}
              position={[(WORKER_X + TOPIC_LEFT) / 2, 1.1, SINK_Z + dz / 2]}
              size={[TOPIC_LEFT - WORKER_X, 0.05, 0.05]}
              color={palette.orange}
              highlighted={lit('sink-task')}
              {...r}
            />
          ))
        : null}
      {/* Converters: thin panels on the Kafka-facing side */}
      {converters ? (
        <Block
          position={[WORKER_RIGHT + 0.06, 0.75, SINK_Z]}
          size={[0.1, 0.9, 1]}
          color={WHITE}
          highlighted={lit('converters')}
          {...r}
        />
      ) : null}
      {source ? (
        <Block
          position={[WORKER_RIGHT + 0.06, 0.75, SOURCE_Z]}
          size={[0.1, 0.9, 1]}
          color={WHITE}
          highlighted={lit('converters')}
          {...r}
        />
      ) : null}

      {/* Files: orders at the back, menu at the front; see-through until used */}
      <Block
        position={[FILE_X, 0.85, SINK_Z]}
        size={[0.15, 1.5, 1.2]}
        color={WHITE}
        opacity={sink ? 1 : 0.35}
        highlighted={lit('orders-file')}
        {...r}
      />
      <Block
        position={[FILE_X, 0.85, SOURCE_Z]}
        size={[0.15, 1.5, 1.2]}
        color={WHITE}
        opacity={source ? 1 : 0.35}
        highlighted={lit('menu-file')}
        {...r}
      />

      {/* Sink lane (solid): orders-placed → worker → orders file */}
      {sink ? (
        <>
          <LaneLine from={WORKER_RIGHT} to={TOPIC_LEFT} z={SINK_Z} dashed={false} lit={lit('sink-line')} {...r} />
          <LaneLine from={FILE_RIGHT} to={WORKER_LEFT} z={SINK_Z} dashed={false} lit={lit('sink-line')} {...r} />
        </>
      ) : null}
      {/* Source lane (dashed): menu file → worker → menu topic */}
      {source ? (
        <>
          <LaneLine from={FILE_RIGHT} to={WORKER_LEFT} z={SOURCE_Z} dashed lit={lit('source-line')} {...r} />
          <LaneLine from={WORKER_RIGHT} to={TOPIC_LEFT} z={SOURCE_Z} dashed lit={lit('source-line')} {...r} />
        </>
      ) : null}
      {/* Offset tags on each connector's line */}
      {offsets
        ? [SINK_Z, SOURCE_Z].map((z) => (
            <Block
              key={`tag-${z}`}
              position={[(FILE_RIGHT + WORKER_LEFT) / 2, LINE_Y + 0.3, z]}
              size={[0.4, 0.4, 0.4]}
              color={palette.yellow}
              highlighted={lit('offset-tags')}
              {...r}
            />
          ))
        : null}

      {/* Other systems reached by connector plugins */}
      {ecosystem ? (
        <>
          <Block
            position={[-3.4, 0.7, -3.4]}
            size={[1.2, 1.4, 1.2]}
            color={palette.teal}
            opacity={0.5}
            highlighted={lit('ecosystem')}
            {...r}
          />
          <Block
            position={[-6.2, 0.5, 0]}
            size={[1, 1, 1.4]}
            color={palette.orange}
            opacity={0.5}
            highlighted={lit('ecosystem')}
            {...r}
          />
          <Block
            position={[-3.4, 0.7, 3.4]}
            size={[1.2, 1.4, 1.2]}
            color={palette.violet}
            opacity={0.5}
            highlighted={lit('ecosystem')}
            {...r}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
