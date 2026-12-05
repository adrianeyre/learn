import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './stream-processing.meta';

/**
 * Kafka · Stream Processing — events flow left to right: the input topic, the
 * Kafka Streams app (a stateless panel, a count block and its state store)
 * and the output topic. Later Steps add the changelog and repartition topics,
 * tumbling and hopping windows above the input, and a stream–table join.
 */

const STEPS = [
  'what-is-stream-processing',
  'stateless-transforms',
  'counting',
  'kstream-and-ktable',
  'state-stores-and-changelogs',
  'windowing',
  'joins-and-other-tools',
  'tidy-up',
] as const;

const WHITE = '#ffffff';
const INPUT_X = -4;
const APP_X = 0.4;
const OUTPUT_X = 4.6;
const EVENT_XS = [-5.6, -4.6, -3.6, -2.6] as const;
const WINDOW = 1.4;

/** Answer cubes on the output topic: [x, height]. */
const STREAM_RESULTS: readonly [number, number][] = [
  [3, 0.3],
  [3.6, 0.6],
  [4.2, 0.9],
  [4.8, 0.3],
  [5.4, 0.3],
];
const TABLE_RESULTS: readonly [number, number][] = [
  [3.4, 0.9],
  [4.4, 0.3],
  [5.4, 0.3],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const r = { reducedMotion };
  const lit = (id: string) => highlight.has(id);

  if (index < 0 || stepId === 'tidy-up') {
    return (
      <>
        <Lights />
        <Floor />
      </>
    );
  }

  const join = stepId === 'joins-and-other-tools';
  const stateless = index >= 1 && !join;
  const stateful = index >= 2 && !join;
  const results = !join && index >= 2 ? (index === 2 ? STREAM_RESULTS : TABLE_RESULTS) : [];
  const changelog = stepId === 'state-stores-and-changelogs' || stepId === 'windowing';
  const windows = stepId === 'windowing';

  return (
    <>
      <Lights />
      <Floor />
      {/* Input topic with its events */}
      <Block
        position={[INPUT_X, 0.15, 0]}
        size={[4.4, 0.3, 1.4]}
        color={palette.slate}
        highlighted={lit('input-topic')}
        {...r}
      />
      {EVENT_XS.map((x) => (
        <Block key={x} position={[x, 0.6, 0]} size={[0.6, 0.6, 0.6]} color={palette.pink} {...r} />
      ))}

      {/* The Kafka Streams app */}
      <Block position={[APP_X, 0.15, 0]} size={[4, 0.3, 4]} color={palette.violet} highlighted={lit('app')} {...r} />
      {stateless ? (
        <>
          <Block
            position={[-1.2, 0.85, 0]}
            size={[0.15, 1.1, 1.4]}
            color={WHITE}
            highlighted={lit('stateless-step')}
            {...r}
          />
          {/* Words split out of each line */}
          {(
            [
              [-0.7, -0.3],
              [-0.7, 0.3],
              [-0.25, 0],
            ] as const
          ).map(([x, z]) => (
            <Block
              key={`${x}-${z}`}
              position={[x, 0.45, z]}
              size={[0.3, 0.3, 0.3]}
              color={palette.pink}
              highlighted={lit('stateless-step')}
              {...r}
            />
          ))}
        </>
      ) : null}
      {stateful ? (
        <>
          <Block
            position={[0.6, 0.75, 0]}
            size={[0.9, 0.9, 0.9]}
            color={palette.orange}
            highlighted={lit('count-step')}
            {...r}
          />
          <Block
            position={[1, 0.6, -1.2]}
            size={[0.9, 0.6, 0.9]}
            color={palette.teal}
            highlighted={lit('state-store')}
            {...r}
          />
        </>
      ) : null}

      {/* Output topic */}
      <Block
        position={[OUTPUT_X, 0.15, 0]}
        size={[4, 0.3, 1.4]}
        color={palette.slate}
        highlighted={lit('results')}
        {...r}
      />
      {results.map(([x, h]) => (
        <Block
          key={x}
          position={[x, 0.3 + h / 2, 0]}
          size={[0.45, h, 0.45]}
          color={palette.yellow}
          highlighted={lit('results')}
          {...r}
        />
      ))}

      {/* Changelog topic (back) and repartition topic (front) */}
      {changelog ? (
        <>
          <Block
            position={[1, 0.4, -2.55]}
            size={[0.4, 0.2, 1.8]}
            color={palette.slate}
            highlighted={lit('changelog')}
            {...r}
          />
          <Block
            position={[1, 0.4, -3.7]}
            size={[3.2, 0.3, 0.5]}
            color={palette.slate}
            highlighted={lit('changelog')}
            {...r}
          />
          <Block
            position={[0, 0.45, 1.6]}
            size={[1.6, 0.2, 0.4]}
            color={palette.slate}
            highlighted={lit('repartition')}
            {...r}
          />
        </>
      ) : null}

      {/* Windows above the input: tumbling (low, end to end) and hopping (high, overlapping) */}
      {windows ? (
        <>
          {[0, 1, 2].map((i) => (
            <Block
              key={`tumbling-${i}`}
              position={[-5.6 + WINDOW / 2 + i * WINDOW, 1.25, 0]}
              size={[WINDOW - 0.06, 0.5, 1.4]}
              color={palette.yellow}
              opacity={0.45}
              highlighted={lit('tumbling')}
              {...r}
            />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <Block
              key={`hopping-${i}`}
              position={[-5.6 + WINDOW / 2 + (i * WINDOW) / 2, 2.05 + (i % 2) * 0.15, 0]}
              size={[WINDOW, 0.4, 1.2]}
              color={palette.yellow}
              opacity={0.35}
              highlighted={lit('hopping')}
              {...r}
            />
          ))}
        </>
      ) : null}

      {/* Stream–table join: customers table, the join, and badged orders on the output */}
      {join ? (
        <>
          <Block
            position={[-3.6, 0.1, -1.9]}
            size={[3.2, 0.2, 1.6]}
            color={palette.teal}
            highlighted={lit('customers-table')}
            {...r}
          />
          <Block position={[-1.4, 0.8, 0]} size={[0.6, 1, 0.6]} color={WHITE} highlighted={lit('join')} {...r} />
          {[3.4, 4.4, 5.4].map((x) => (
            <group key={x}>
              <Block position={[x, 0.6, 0]} size={[0.6, 0.6, 0.6]} color={palette.pink} {...r} />
              <Block
                position={[x, 1.05, 0]}
                size={[0.3, 0.3, 0.3]}
                color={palette.yellow}
                highlighted={lit('badges')}
                {...r}
              />
            </group>
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
