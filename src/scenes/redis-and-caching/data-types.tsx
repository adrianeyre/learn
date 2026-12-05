import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './data-types.meta';

/**
 * Redis & Caching · Data Types — a pink Redis server on a slate Docker platform, with five bays in front of it, one
 * for each type. A yellow counter block grows (string), a violet block holds three field slabs (hash), orange orders
 * queue in a row and the front one leaves (list), teal tags sit in two groups that share two members (sets), and
 * three pink bars stand at different heights (sorted set). A slate block bounces off the leaderboard (WRONGTYPE).
 */

const ORDER = [
  'value-types',
  'strings-and-counters',
  'hashes',
  'lists',
  'sets',
  'sorted-sets',
  'one-key-one-type',
  'choosing-a-type',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
/** The x position of each type's bay: string, hash, list, set, sorted set. */
const BAY = { string: -4, hash: -2, list: 0, set: 2, zset: 4 } as const;
const BAY_Z = 1.4;

/** The sets' tags, as [x, z]: menu:vegan's row at the back, menu:hot's at the front; the middle of each is in both. */
const TAGS: readonly (readonly [number, number])[] = [
  [BAY.set - 0.5, 0.9],
  [BAY.set, 1.1],
  [BAY.set + 0.5, 0.9],
  [BAY.set - 0.5, 1.9],
  [BAY.set, 1.7],
  [BAY.set + 0.5, 1.9],
];

/** The sorted set's members, by score: alex 340, priya 125, sam 120. */
const BARS = [
  { x: BAY.zset - 0.5, height: 1.7 },
  { x: BAY.zset, height: 0.8 },
  { x: BAY.zset + 0.5, height: 0.7 },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const bays = reached(stepId, 'value-types');
  const string = reached(stepId, 'strings-and-counters');
  const hash = reached(stepId, 'hashes');
  const list = reached(stepId, 'lists');
  const sets = reached(stepId, 'sets');
  const zset = reached(stepId, 'sorted-sets');
  const wrongType = stepId === 'one-key-one-type';
  // The counter grows taller once INCR has run (from the hashes Step on, it has reached 106).
  const counterHeight = hash ? 0.9 : 0.5;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Docker: the platform the café runs on */}
      <Block position={[0, 0.05, 0]} size={[11, 0.1, 4.4]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The Redis server */}
      <Block
        position={[0, 0.8, -1]}
        size={[10, 1.4, 1.4]}
        color={palette.pink}
        highlighted={highlight.has('server')}
        reducedMotion={reducedMotion}
      />

      {/* Five bays, one for each type */}
      {Object.entries(BAY).map(([type, x]) => (
        <Block
          key={`bay-${type}`}
          position={[x, bays ? 0.15 : HIDDEN_Y, BAY_Z]}
          size={[1.7, 0.1, 1.7]}
          color={palette.floor}
          highlighted={highlight.has('bays')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* String: one counter, orders:next-id */}
      <Block
        position={[BAY.string, string ? 0.2 + counterHeight / 2 : HIDDEN_Y, BAY_Z]}
        size={[0.8, counterHeight, 0.8]}
        color={palette.yellow}
        highlighted={highlight.has('string')}
        reducedMotion={reducedMotion}
      />

      {/* Hash: menu:item:2, with name, price and category fields */}
      {[0, 1, 2].map((field) => (
        <Block
          key={`field-${field}`}
          position={[BAY.hash, hash ? 0.35 + field * 0.35 : HIDDEN_Y, BAY_Z]}
          size={[1.1, 0.28, 0.9]}
          color={palette.violet}
          highlighted={(field === 1 && highlight.has('price')) || highlight.has('hash')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* List: orders:queue. The front order (order:41) leaves once it has been served. */}
      {[0, 1, 2, 3].map((slot) => {
        // Orders 41–43 at first; once order 41 is served, 42–44 move up to the front.
        const served = reached(stepId, 'sets');
        const shown = list && (served ? slot > 0 : slot < 3);
        const place = served ? slot - 1 : slot;
        return (
          <Block
            key={`order-${slot}`}
            position={[BAY.list - 0.4 + place * 0.4, shown ? 0.4 : HIDDEN_Y, BAY_Z]}
            size={[0.32, 0.4, 0.5]}
            color={palette.orange}
            highlighted={(slot === 0 && highlight.has('front')) || highlight.has('list')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Sets: menu:vegan at the back, menu:hot at the front; Espresso and Oat latte sit in both */}
      {TAGS.map(([x, z], tag) => (
        <Block
          key={`tag-${tag}`}
          position={[x, sets ? 0.4 : HIDDEN_Y, z]}
          size={[0.4, 0.4, 0.4]}
          color={tag === 1 || tag === 4 ? palette.violet : palette.teal}
          highlighted={((tag === 1 || tag === 4) && highlight.has('both')) || highlight.has('sets')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Sorted set: loyalty:points, bars by score */}
      {BARS.map((bar, member) => (
        <Block
          key={`bar-${member}`}
          position={[bar.x, zset ? 0.2 + bar.height / 2 : HIDDEN_Y, BAY_Z]}
          size={[0.4, bar.height, 0.6]}
          color={palette.pink}
          highlighted={highlight.has('zset')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* WRONGTYPE: a list command bounces off the sorted set */}
      <Block
        position={[BAY.zset, wrongType ? 2.6 : HIDDEN_Y, BAY_Z]}
        size={[0.5, 0.5, 0.5]}
        color={palette.slate}
        highlighted={highlight.has('wrong')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
