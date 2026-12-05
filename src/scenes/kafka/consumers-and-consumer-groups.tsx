import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './consumers-and-consumer-groups.meta';

/**
 * Kafka · Consumers & Consumer Groups — the orders-placed topic as three
 * partition lanes on the left, the kitchen group's consumers on the right
 * (one opposite each partition it reads), and a separate loyalty group at
 * the far right. Tall white bookmarks are the kitchen's committed offsets;
 * small teal ones are the loyalty group's. See-through records are lag.
 */

const WHITE = '#ffffff';
/** Partition 0 at the back, 1 in the middle, 2 at the front. */
const laneZ = (partition: number) => -1.6 + partition * 1.6;
const LANE_START = -5.7;
const LANE_END = 0.6;
const slotX = (offset: number) => -5.3 + offset * 0.5;
const KITCHEN_X = 2;
const LOYALTY_X = 4.6;
const RECORDS = [8, 0, 6];
const WAITING = [4, 0, 2];

/** Each kitchen consumer, by the partitions it reads. */
function kitchensFor(stepId: string | null): number[][] {
  switch (stepId) {
    case 'start-the-cafe':
    case 'committed-offsets':
      return [[0, 1, 2]];
    case 'scale-the-kitchen':
      return [[0], [1], [2]];
    case 'rebalance':
    case 'second-group':
    case 'reset-offsets':
      return [[0, 1], [2]];
    default:
      return [];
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
  const started = stepId !== null;
  const kitchens = kitchensFor(stepId);
  const closed = stepId === 'kitchen-closes';
  const showBookmarks = started && stepId !== 'start-the-cafe';
  const showLoyalty = stepId === 'second-group' || stepId === 'reset-offsets';
  const loyaltyReset = stepId === 'reset-offsets';

  return (
    <>
      <Lights />
      <Floor />
      {/* The orders-placed topic: three partition lanes */}
      {[0, 1, 2].map((p) => (
        <Block
          key={`lane-${p}`}
          position={[(LANE_START + LANE_END) / 2, 0.1, laneZ(p)]}
          size={[LANE_END - LANE_START, 0.2, 1]}
          color={palette.violet}
          opacity={0.45}
          highlighted={highlight.has(`partition-${p}`)}
          {...r}
        />
      ))}
      {started
        ? [0, 1, 2].map((p) => {
            const read = RECORDS[p] ?? 0;
            const waiting = closed ? (WAITING[p] ?? 0) : 0;
            return Array.from({ length: read + waiting }, (_, offset) => (
              <Block
                key={`record-${p}-${offset}`}
                position={[slotX(offset), 0.4, laneZ(p)]}
                size={[0.36, 0.4, 0.4]}
                color={palette.yellow}
                opacity={offset >= read ? 0.4 : 1}
                highlighted={offset >= read && highlight.has('waiting')}
                {...r}
              />
            ));
          })
        : null}
      {/* The kitchen group's committed offsets: tall white bookmarks */}
      {showBookmarks
        ? [0, 2].map((p) => (
            <Block
              key={`bookmark-${p}`}
              position={[slotX(RECORDS[p] ?? 0) - 0.25, 0.7, laneZ(p)]}
              size={[0.08, 1, 0.9]}
              color={WHITE}
              highlighted={highlight.has('bookmarks')}
              {...r}
            />
          ))
        : null}
      {kitchens.length > 0 ? (
        /* The kitchen group's base */
        <Block position={[KITCHEN_X, 0.1, 0]} size={[1.4, 0.2, 5]} color={palette.violet} {...r} />
      ) : null}
      {kitchens.map((partitions, i) => {
        const first = Math.min(...partitions);
        const last = Math.max(...partitions);
        const id = `kitchen-${i + 1}`;
        return (
          <group key={id}>
            <Block
              position={[KITCHEN_X, 0.8, (laneZ(first) + laneZ(last)) / 2]}
              size={[0.8, 1.2, laneZ(last) - laneZ(first) + 0.9]}
              color={palette.pink}
              highlighted={highlight.has(id)}
              {...r}
            />
            {partitions.map((p) => (
              <Block
                key={`line-${p}`}
                position={[(LANE_END + KITCHEN_X - 0.4) / 2, 0.5, laneZ(p)]}
                size={[KITCHEN_X - 0.4 - LANE_END, 0.08, 0.08]}
                color={palette.pink}
                {...r}
              />
            ))}
          </group>
        );
      })}
      {showLoyalty ? (
        <>
          {/* The loyalty group: its own base, its own consumer */}
          <Block position={[LOYALTY_X, 0.1, 0]} size={[1.2, 0.2, 5]} color={palette.teal} opacity={0.5} {...r} />
          <Block
            position={[LOYALTY_X, 0.9, 0]}
            size={[0.8, 1.4, 4.1]}
            color={palette.teal}
            highlighted={highlight.has('loyalty')}
            {...r}
          />
          {[0, 1, 2].map((p) => (
            <Block
              key={`loyalty-line-${p}`}
              position={[(LANE_END + LOYALTY_X - 0.4) / 2, 1.7, laneZ(p)]}
              size={[LOYALTY_X - 0.4 - LANE_END, 0.08, 0.08]}
              color={palette.teal}
              {...r}
            />
          ))}
          {/* The loyalty group's own bookmarks: small teal markers */}
          {(loyaltyReset ? [0, 1, 2] : [2]).map((p) => (
            <Block
              key={`loyalty-bookmark-${p}`}
              position={[slotX(loyaltyReset ? 0 : 5) - 0.25, 0.85, laneZ(p) + 0.3]}
              size={[0.14, 0.3, 0.3]}
              color={palette.teal}
              highlighted={highlight.has('loyalty-bookmarks')}
              {...r}
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
