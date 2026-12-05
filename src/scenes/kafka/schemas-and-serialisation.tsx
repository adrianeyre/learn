import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './schemas-and-serialisation.meta';

/**
 * Kafka · Schemas & Serialisation — the till, a Kafka log and the kitchen,
 * first with long JSON records, then with a schema registry behind them and
 * short Avro records that carry a schema-id cap. Later Steps add version 2
 * of the schema, a refused version, and records with two different ids.
 */

const STEPS = [
  'bytes-on-the-wire',
  'schemas-as-a-contract',
  'schema-registry',
  'schema-id-in-the-record',
  'compatibility',
  'evolve-the-order',
] as const;

const TILL_X = -4.5;
const KITCHEN_X = 4.5;
const LANE_Z = 0.5;
const REGISTRY_Z = -2.5;
const RECORD_Y = 0.45;
const WHITE = '#ffffff';

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : STEPS.indexOf(stepId as (typeof STEPS)[number]);
  const lit = (id: string) => highlight.has(id);
  const r = { reducedMotion };

  if (index < 0) {
    return (
      <>
        <Lights />
        <Floor />
      </>
    );
  }

  const json = index <= 2;
  const contractCard = stepId === 'schemas-as-a-contract';
  const registry = index >= 2;
  const v2 = index >= 4;
  const refused = stepId === 'compatibility';
  const twoRecords = stepId === 'evolve-the-order';

  return (
    <>
      <Lights />
      <Floor />
      {/* Till, Kafka log and kitchen */}
      <Block position={[TILL_X, 0.5, LANE_Z]} size={[1.2, 1, 1.2]} color={palette.orange} {...r} />
      <Block position={[0, 0.15, LANE_Z]} size={[6, 0.3, 1]} color={palette.slate} {...r} />
      <Block position={[KITCHEN_X, 0.5, LANE_Z]} size={[1.2, 1, 1.2]} color={palette.teal} {...r} />

      {/* JSON records: long, because every field name is written out */}
      {json
        ? [-1.3, 1.3].map((x) => (
            <Block
              key={x}
              position={[x, RECORD_Y, LANE_Z]}
              size={[2.2, 0.3, 0.6]}
              color={palette.yellow}
              highlighted={lit('json-records')}
              {...r}
            />
          ))
        : null}

      {/* The schema as a contract, floating between till and kitchen */}
      {contractCard ? (
        <Block
          position={[0, 1.6, LANE_Z]}
          size={[1, 0.9, 0.06]}
          color={WHITE}
          highlighted={lit('schema-card')}
          {...r}
        />
      ) : null}

      {registry ? (
        <>
          {/* The schema registry, with its schema cards */}
          <Block
            position={[0, 0.3, REGISTRY_Z]}
            size={[3.4, 0.6, 1.6]}
            color={palette.violet}
            highlighted={lit('registry')}
            {...r}
          />
          <Block
            position={[v2 ? -0.6 : 0, 1.05, REGISTRY_Z]}
            size={[0.9, 0.9, 0.06]}
            color={WHITE}
            highlighted={lit('schema-v1')}
            {...r}
          />
          {v2 ? (
            <Block
              position={[0.6, 1.05, REGISTRY_Z]}
              size={[0.9, 0.9, 0.06]}
              color={WHITE}
              highlighted={lit('schema-v2')}
              {...r}
            />
          ) : null}
          {/* Links from the till and the kitchen to the registry */}
          {[TILL_X, KITCHEN_X].map((x) => (
            <group key={x}>
              <Block position={[x, 0.1, -1.3]} size={[0.08, 0.08, 2.4]} color={palette.slate} {...r} />
              <Block
                position={[x / 2 + Math.sign(x) * 0.85, 0.1, REGISTRY_Z]}
                size={[Math.abs(x) - 1.7, 0.08, 0.08]}
                color={palette.slate}
                {...r}
              />
            </group>
          ))}
        </>
      ) : null}

      {refused ? (
        <>
          {/* The refused version 2, outside the registry behind a low barrier */}
          <Block position={[2.5, 0.2, REGISTRY_Z - 1]} size={[0.1, 0.4, 1.4]} color={palette.slate} {...r} />
          <Block
            position={[3.4, 0.6, REGISTRY_Z - 1]}
            size={[0.9, 0.9, 0.06]}
            color={WHITE}
            opacity={0.35}
            highlighted={lit('rejected-card')}
            {...r}
          />
        </>
      ) : null}

      {/* Avro records: short, with a schema-id cap on the front */}
      {index >= 3 ? (
        <>
          <Block position={[-0.6, RECORD_Y, LANE_Z]} size={[0.8, 0.3, 0.6]} color={palette.yellow} {...r} />
          <Block
            position={[-1.06, RECORD_Y + 0.05, LANE_Z]}
            size={[0.12, 0.4, 0.6]}
            color={palette.violet}
            highlighted={lit('schema-id-cap')}
            {...r}
          />
        </>
      ) : null}
      {twoRecords ? (
        <>
          <Block
            position={[0.8, RECORD_Y, LANE_Z]}
            size={[0.9, 0.3, 0.6]}
            color={palette.yellow}
            highlighted={lit('v2-record')}
            {...r}
          />
          <Block
            position={[0.29, RECORD_Y + 0.15, LANE_Z]}
            size={[0.12, 0.6, 0.6]}
            color={palette.pink}
            highlighted={lit('v2-record')}
            {...r}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
