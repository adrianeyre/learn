import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './dictionaries-sets-and-hashing.meta';

/**
 * Data Structures & Algorithms · Dictionaries, Sets & Hashing — a hash table. The 22 menu cards lie in one long line
 * while a marker walks to Brownie at the end. Latte goes through the hash function and drops into bucket 0, then
 * every card drops into its bucket (stacks of 1, 2, 6, 4, 2, 2, 2 and 3). The table grows to 32 buckets and the
 * stacks get short. A list bounces off the hash function; a tuple goes through.
 */

const ORDER = [
  'finding-by-name',
  'hash-functions',
  'build-a-hash-table',
  'collisions',
  'swap-in-a-dict',
  'what-can-be-a-key',
  'dicts-and-sets-in-practice',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

/** Each menu item's bucket, in menu order (Espresso first, Brownie last), from the café's `simple_hash`. */
const BUCKET_OF_8 = [2, 7, 2, 0, 3, 2, 3, 1, 3, 4, 1, 6, 2, 6, 3, 4, 2, 7, 5, 5, 7, 2];
const BUCKET_OF_32 = [26, 15, 2, 16, 19, 26, 11, 9, 19, 4, 9, 14, 10, 30, 11, 12, 26, 31, 5, 21, 7, 18];
const LATTE = 3;

const HIDDEN_Y = -2;
const MACHINE: Vec3 = [-3, 0.9, 0];
const CARD: Vec3 = [0.55, 0.1, 0.55];
const LEVEL = 0.14;
const bucketX = (column: number) => -0.8 + column * 0.9;
const ROW_Z = [-1.35, -0.45, 0.45, 1.35];
const lineX = (k: number) => -6.3 + k * 0.6;

/** Where each card sits in its bucket: the bucket's spot, raised one level for every card already in it. */
function stacked(buckets: readonly number[], spot: (bucket: number) => [number, number]): Vec3[] {
  const seen = new Map<number, number>();
  return buckets.map((bucket) => {
    const level = seen.get(bucket) ?? 0;
    seen.set(bucket, level + 1);
    const [x, z] = spot(bucket);
    return [x, 0.17 + level * LEVEL, z];
  });
}
const IN_8 = stacked(BUCKET_OF_8, (bucket) => [bucketX(bucket), 0]);
const IN_32 = stacked(BUCKET_OF_32, (bucket) => [bucketX(bucket % 8), ROW_Z[Math.floor(bucket / 8)] ?? 0]);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const lined = reached(stepId, 'finding-by-name');
  const hashing = stepId === 'hash-functions';
  const oneIn = stepId === 'build-a-hash-table';
  const allIn = stepId === 'collisions';
  const grown = reached(stepId, 'swap-in-a-dict');
  const keys = stepId === 'what-can-be-a-key';

  const cardAt = (k: number): Vec3 => {
    if (grown) return IN_32[k] ?? [0, HIDDEN_Y, 0];
    if (allIn) return IN_8[k] ?? [0, HIDDEN_Y, 0];
    if (k === LATTE && hashing) return [MACHINE[0], 2.1, MACHINE[2]];
    if (k === LATTE && oneIn) return IN_8[k] ?? [0, HIDDEN_Y, 0];
    if (lined) return [lineX(k), 0.06, 3];
    return [lineX(k), HIDDEN_Y, 3];
  };

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The hash function */}
      <Block
        position={MACHINE}
        size={[1.4, 1.8, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('machine')}
        reducedMotion={reducedMotion}
      />

      {/* The first eight buckets: one row, numbered 0 to 7 from left to right */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((bucket) => (
        <Block
          key={`bucket-${bucket}`}
          position={grown ? [bucketX(bucket), 0.05, ROW_Z[0] ?? 0] : [bucketX(bucket), 0.05, 0]}
          size={[0.8, 0.1, 0.8]}
          color={palette.slate}
          highlighted={highlight.has(`bucket-${bucket}`)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Twenty-four more buckets, in three more rows, once the table grows */}
      {Array.from({ length: 24 }, (_, i) => i + 8).map((bucket) => (
        <Block
          key={`bucket-${bucket}`}
          position={[bucketX(bucket % 8), grown ? 0.05 : HIDDEN_Y, ROW_Z[Math.floor(bucket / 8)] ?? 0]}
          size={[0.8, 0.1, 0.8]}
          color={palette.slate}
          highlighted={highlight.has('more-buckets')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The 22 menu cards */}
      {BUCKET_OF_8.map((_, k) => (
        <Block
          key={`card-${k}`}
          position={cardAt(k)}
          size={CARD}
          color={palette.teal}
          highlighted={k === LATTE && highlight.has('latte')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The linear search's marker, at Brownie, the last card */}
      <Block
        position={stepId === 'finding-by-name' ? [lineX(21), 0.6, 3] : [lineX(21), HIDDEN_Y, 3]}
        size={[0.3, 0.6, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('searcher')}
        reducedMotion={reducedMotion}
      />

      {/* A list: tall and pink, bounced back from the hash function */}
      <Block
        position={keys ? [-5.2, 0.6, 0] : [-5.2, HIDDEN_Y, 0]}
        size={[0.5, 1.2, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('list-key')}
        reducedMotion={reducedMotion}
      />

      {/* A tuple: two cards joined, through the hash function */}
      {[0, 1].map((half) => (
        <Block
          key={`tuple-${half}`}
          position={keys ? [-1.6 + half * 0.5, 0.15, 0] : [-1.6 + half * 0.5, HIDDEN_Y, 0]}
          size={[0.45, 0.1, 0.55]}
          color={palette.teal}
          highlighted={highlight.has('tuple-key')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
