import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './indexes.meta';

/**
 * Databases & Data Modelling · Indexes — a long row of order blocks on the floor at the front, three of them pink
 * (customer 42). A yellow marker walks to the far end (a scan). Behind, a B-tree rises: a root, three branches and
 * nine leaves. A purple path lights from the root to one leaf and on to the pink rows (a search). Yellow blocks on
 * the leaves add the second column; a small teal tree on the left is an automatic index; an orange order and an
 * orange leaf entry show an insert writing twice; a purple base under the tree marks it as part of the schema.
 */

const ORDER = [
  'a-full-table-scan',
  'what-an-index-is',
  'scan-to-search',
  'composite-indexes',
  'indexes-you-already-have',
  'the-cost-of-an-index',
  'make-it-part-of-the-schema',
] as const;

function phase(stepId: string | null): number {
  if (stepId === null) return -1;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]);
}

const HIDDEN_Y = -2;
const ROWS = 18;
const ROW_Z = 2.5;
const MATCHES = new Set([3, 9, 14]);
const TREE_Z = -1.5;
const BRANCH_X = [-4, 0, 4];
const LEAVES = 9;
const MATCH_LEAF = 4;
const MATCH_BRANCH = 1;

function rowX(i: number): number {
  return -8.5 + i;
}

function leafX(i: number): number {
  return -5.4 + i * 1.35;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const p = phase(stepId);
  const scanning = p === 0;
  const treeUp = p >= 1;
  const searching = p >= 2;
  const composite = p >= 3;
  const autoIndex = p >= 4;
  const inserting = p >= 5;
  const inSchema = p >= 6;

  const hide = (at: Vec3, shown: boolean): Vec3 => (shown ? at : [at[0], HIDDEN_Y, at[2]]);

  return (
    <>
      <Lights />
      <Floor size={22} />

      {/* The orders table: one block per row, customer 42's in pink */}
      {Array.from({ length: ROWS }, (_, i) => (
        <Block
          key={`row-${i}`}
          position={hide([rowX(i), 0.1, ROW_Z], p >= 0)}
          size={[0.8, 0.2, 1.2]}
          color={MATCHES.has(i) ? palette.pink : '#ffffff'}
          highlighted={highlight.has('rows') || (highlight.has('matches') && MATCHES.has(i))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The scan marker: walks to the far end, past every row */}
      <Block
        position={scanning ? [rowX(ROWS - 1), 0.55, ROW_Z] : [rowX(0), HIDDEN_Y, ROW_Z]}
        size={[0.5, 0.5, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('scanner')}
        reducedMotion={reducedMotion}
      />

      {/* The B-tree: root, three branches, nine sorted leaves */}
      <Block
        position={hide([0, 3.2, TREE_Z], treeUp)}
        size={[2.2, 0.4, 0.6]}
        color={searching ? palette.violet : palette.slate}
        highlighted={highlight.has('tree') || highlight.has('path')}
        reducedMotion={reducedMotion}
      />
      {BRANCH_X.map((x, i) => (
        <Block
          key={`branch-${i}`}
          position={hide([x, 2.2, TREE_Z], treeUp)}
          size={[2.2, 0.4, 0.6]}
          color={searching && i === MATCH_BRANCH ? palette.violet : palette.slate}
          highlighted={highlight.has('tree') || (highlight.has('path') && i === MATCH_BRANCH)}
          reducedMotion={reducedMotion}
        />
      ))}
      {Array.from({ length: LEAVES }, (_, i) => (
        <Block
          key={`leaf-${i}`}
          position={hide([leafX(i), 1.1, TREE_Z], treeUp)}
          size={[1.1, 0.35, 0.6]}
          color={searching && i === MATCH_LEAF ? palette.violet : palette.slate}
          highlighted={highlight.has('tree') || (highlight.has('path') && i === MATCH_LEAF)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The search path: root to branch to leaf, then forward to the table */}
      {(
        [
          { id: 'root-branch', at: [0, 2.7, TREE_Z], size: [0.1, 0.6, 0.1] },
          { id: 'branch-leaf', at: [0, 1.65, TREE_Z], size: [0.1, 0.7, 0.1] },
          { id: 'leaf-table', at: [0, 0.4, (TREE_Z + ROW_Z) / 2], size: [0.1, 0.06, ROW_Z - TREE_Z - 1] },
        ] as { id: string; at: Vec3; size: Vec3 }[]
      ).map(({ id, at, size }) => (
        <Block
          key={id}
          position={hide(at, searching)}
          size={size}
          color={palette.violet}
          highlighted={highlight.has('path')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The second column of a composite index, on top of every leaf */}
      {Array.from({ length: LEAVES }, (_, i) => (
        <Block
          key={`second-${i}`}
          position={hide([leafX(i), 1.43, TREE_Z], composite)}
          size={[1.1, 0.2, 0.6]}
          color={palette.yellow}
          highlighted={highlight.has('second-column')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* An automatic index, for the UNIQUE email column */}
      {(
        [
          { id: 'auto-root', at: [-7, 2.2, -4.5], size: [1.6, 0.35, 0.5] },
          { id: 'auto-leaf-1', at: [-7.9, 1.2, -4.5], size: [1, 0.3, 0.5] },
          { id: 'auto-leaf-2', at: [-6.1, 1.2, -4.5], size: [1, 0.3, 0.5] },
        ] as { id: string; at: Vec3; size: Vec3 }[]
      ).map(({ id, at, size }) => (
        <Block
          key={id}
          position={hide(at, autoIndex)}
          size={size}
          color={palette.teal}
          highlighted={highlight.has('auto-index')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* An insert: a new row in the table and a new entry in the index, together */}
      <Block
        position={inserting ? [rowX(ROWS), 0.1, ROW_Z] : [rowX(ROWS) + 2, HIDDEN_Y, ROW_Z]}
        size={[0.8, 0.2, 1.2]}
        color={palette.orange}
        highlighted={highlight.has('new-row')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={hide([leafX(MATCH_LEAF), 1.68, TREE_Z], inserting)}
        size={[0.5, 0.25, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('new-entry')}
        reducedMotion={reducedMotion}
      />

      {/* Part of the schema: a base under the tree */}
      <Block
        position={hide([0, 0.05, TREE_Z], inSchema)}
        size={[12.6, 0.1, 1.2]}
        color={palette.violet}
        opacity={0.6}
        highlighted={highlight.has('schema')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
