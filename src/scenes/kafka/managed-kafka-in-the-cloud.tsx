import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './managed-kafka-in-the-cloud.meta';

/**
 * Kafka · Managed Kafka in the Cloud — first one self-run platform of brokers,
 * then the provider's side behind a see-through wall with your topics and till
 * in front, then four service platforms side by side: Confluent Cloud, Amazon
 * MSK, Azure Event Hubs (a gate, no brokers) and Google Cloud.
 */

const STEPS = [
  'running-kafka-yourself',
  'shared-responsibility',
  'four-services',
  'serverless-vs-provisioned',
  'event-hubs-kafka-endpoint',
  'signing-in',
  'point-the-cafe',
  'choosing',
] as const;

const WHITE = '#ffffff';
const PLATFORM_Z = -1.5;
const WALL_Z = 0.4;
const TILL: [number, number, number] = [-3, 0.6, 2.6];
const SERVICES = [
  { id: 'confluent', x: -4.8, brokers: true, serverless: true },
  { id: 'msk', x: -1.6, brokers: true, serverless: true },
  { id: 'event-hubs', x: 1.6, brokers: false, serverless: false },
  { id: 'google', x: 4.8, brokers: true, serverless: false },
] as const;
const BROKER_OFFSETS = [-0.8, 0, 0.8] as const;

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

  const single = index <= 1;
  const managed = index >= 1;
  const growing = stepId === 'serverless-vs-provisioned';
  const locks = index >= 5;
  const connected = stepId === 'point-the-cafe';

  return (
    <>
      <Lights />
      <Floor />
      {single ? (
        <>
          <Block
            position={[0, 0.15, PLATFORM_Z]}
            size={[4, 0.3, 2.6]}
            color={managed ? palette.violet : palette.slate}
            {...r}
          />
          {BROKER_OFFSETS.map((dx) => (
            <group key={dx}>
              <Block
                position={[dx * 1.4, 0.8, PLATFORM_Z]}
                size={[0.7, 1, 0.7]}
                color={palette.orange}
                highlighted={lit('self-brokers')}
                {...r}
              />
              {!managed ? (
                <Block
                  position={[dx * 1.4 + 0.5, 0.6, PLATFORM_Z + 0.5]}
                  size={[0.3, 0.45, 0.05]}
                  color={WHITE}
                  highlighted={lit('chores')}
                  {...r}
                />
              ) : null}
            </group>
          ))}
        </>
      ) : (
        SERVICES.map((service) => (
          <group key={service.id}>
            <Block
              position={[service.x, 0.15, PLATFORM_Z]}
              size={[2.8, 0.3, 2.6]}
              color={palette.violet}
              highlighted={lit(service.id)}
              {...r}
            />
            {service.brokers ? (
              BROKER_OFFSETS.map((dx) => (
                <group key={dx}>
                  <Block
                    position={[service.x + dx, 0.75, PLATFORM_Z]}
                    size={[0.55, 0.9, 0.55]}
                    color={palette.orange}
                    {...r}
                  />
                  {growing && service.serverless ? (
                    <Block
                      position={[service.x + dx, 1.2 + 0.45 + (dx + 0.8) * 0.4, PLATFORM_Z]}
                      size={[0.55, 0.9 + (dx + 0.8) * 0.8, 0.55]}
                      color={palette.orange}
                      opacity={0.35}
                      highlighted={lit('serverless')}
                      {...r}
                    />
                  ) : null}
                </group>
              ))
            ) : (
              <>
                {/* Event Hubs: a Kafka endpoint (gate) in front of Azure's own engine (slab) */}
                <Block
                  position={[service.x, 0.85, PLATFORM_Z + 0.8]}
                  size={[2.2, 1.1, 0.3]}
                  color={palette.teal}
                  highlighted={lit('event-hubs-gate')}
                  {...r}
                />
                <Block
                  position={[service.x, 0.45, PLATFORM_Z - 0.4]}
                  size={[2.2, 0.3, 1.4]}
                  color={palette.slate}
                  {...r}
                />
              </>
            )}
            {locks ? (
              <Block
                position={[service.x, 0.55, -0.05]}
                size={[0.4, 0.4, 0.3]}
                color={palette.yellow}
                highlighted={lit('locks')}
                {...r}
              />
            ) : null}
          </group>
        ))
      )}

      {managed ? (
        <>
          {/* The shared responsibility wall */}
          <Block
            position={[0, 1, WALL_Z]}
            size={[12.4, 2, 0.1]}
            color={WHITE}
            opacity={0.35}
            highlighted={lit('wall')}
            {...r}
          />
          {/* Your side: topics and the till */}
          {[1.4, 1.9, 2.4].map((z) => (
            <Block
              key={z}
              position={[1.5, 0.2, z]}
              size={[3, 0.3, 0.35]}
              color={palette.pink}
              highlighted={lit('your-side')}
              {...r}
            />
          ))}
          <Block
            position={TILL}
            size={[1, 1, 1]}
            color={palette.yellow}
            highlighted={lit('till') || lit('your-side')}
            {...r}
          />
        </>
      ) : null}

      {connected ? (
        <>
          {/* The till's bootstrap.servers connection to Confluent Cloud */}
          <Block
            position={[TILL[0], 0.5, (TILL[2] - 0.5 + PLATFORM_Z + 1.3) / 2]}
            size={[0.1, 0.1, TILL[2] - 0.5 - (PLATFORM_Z + 1.3)]}
            color={palette.slate}
            highlighted={lit('bootstrap-line')}
            {...r}
          />
          <Block
            position={[(TILL[0] + SERVICES[0].x) / 2, 0.5, PLATFORM_Z + 1.3]}
            size={[TILL[0] - SERVICES[0].x, 0.1, 0.1]}
            color={palette.slate}
            highlighted={lit('bootstrap-line')}
            {...r}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
