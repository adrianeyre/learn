import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './replication-and-fault-tolerance.meta';

/**
 * Kafka · Replication & Fault Tolerance — three flat broker blocks in a row,
 * each holding a copy (replica) of the three orders-placed partitions, from
 * front to back. A leader replica is tall, a follower is short and carries a
 * white light while it is in sync. When kafka-2 stops it sinks and fades,
 * partition 2's leadership moves to kafka-3, and orange warning blocks mark
 * the missing copies until kafka-2 comes back.
 */

const BROKER_X = [-3, 0, 3] as const;
const SLAB_TOP = 0.7;
/** Partition 0 at the front, 1 in the middle, 2 at the back. */
const PARTITION_Z = [1, 0, -1] as const;
const PARTITION_COLOUR = [palette.pink, palette.yellow, palette.teal] as const;
const LEADER_H = 1.0;
const FOLLOWER_H = 0.5;
const WHITE = '#ffffff';

/** Which broker (0–2) leads each partition (0–2) in a Step. */
function leadersFor(stepId: string): readonly number[] {
  // As in the Lesson's output: kafka-3 leads partition 0, kafka-1 partition 1, kafka-2 partition 2.
  if (stepId === 'stop-a-broker' || stepId === 'under-replicated') return [2, 0, 2];
  return [2, 0, 1];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const r = { reducedMotion };
  const showCluster = stepId !== null && stepId !== 'tidy-up';
  const singleCopy = stepId === 'why-copies';
  const brokerDown = stepId === 'stop-a-broker' || stepId === 'under-replicated';
  const showIsr = ['in-sync-replicas', 'stop-a-broker', 'under-replicated', 'broker-comes-back'].includes(stepId ?? '');
  const leaders = leadersFor(stepId ?? '');

  return (
    <>
      <Lights />
      <Floor />
      <Block position={[0, 0.15, 0]} size={[10, 0.3, 6]} color={palette.slate} {...r} />
      {stepId === 'tidy-up'
        ? null
        : BROKER_X.map((x, b) => {
            const down = brokerDown && b === 1;
            const sink = down ? -0.3 : 0;
            return (
              <group key={b}>
                <Block
                  position={[x, 0.5 + sink, 0]}
                  size={[2.2, 0.4, 3]}
                  color={palette.violet}
                  opacity={down ? 0.3 : 1}
                  highlighted={highlight.has(`broker-${b + 1}`)}
                  {...r}
                />
                {showCluster
                  ? PARTITION_Z.map((z, p) => {
                      const leader = leaders[p] === b;
                      if (singleCopy && !leader) return null;
                      const h = leader ? LEADER_H : FOLLOWER_H;
                      return (
                        <group key={p}>
                          <Block
                            position={[x, SLAB_TOP + sink + h / 2, z]}
                            size={[0.8, h, 0.7]}
                            color={PARTITION_COLOUR[p] ?? palette.pink}
                            opacity={down ? 0.3 : 1}
                            highlighted={highlight.has(`replica-${b}-${p}`)}
                            {...r}
                          />
                          {showIsr && !leader && !down ? (
                            <Block
                              position={[x, SLAB_TOP + h + 0.08, z]}
                              size={[0.25, 0.14, 0.25]}
                              color={WHITE}
                              highlighted={highlight.has('isr')}
                              {...r}
                            />
                          ) : null}
                          {stepId === 'under-replicated' && b === 1 ? (
                            <Block
                              position={[x, 2, z]}
                              size={[0.35, 0.35, 0.35]}
                              color={palette.orange}
                              highlighted={highlight.has('missing')}
                              {...r}
                            />
                          ) : null}
                        </group>
                      );
                    })
                  : null}
              </group>
            );
          })}
    </>
  );
}

export default defineScene({ ...meta, Model });
