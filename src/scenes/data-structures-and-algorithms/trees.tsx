import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './trees.meta';

/**
 * Data Structures & Algorithms · Trees — on the left, the café's menu stands as a tree: Menu at the top, Drinks and
 * Food, their six groups, and small items as leaves, joined by thin branches. On the right, a binary search tree of
 * loyalty points: first 50, 30, 70 and 60 with the path to 60 lit, then seven members added lowest first sliding
 * into one long staircase, then back to a bushy tree with a sorted list beside it. Last, a short, wide B-tree rises
 * at the back: a database index.
 */

type Point = readonly [number, number];

const HIDDEN_Y = -3;
const BAR = 0.07;
const DEPTH = -0.15;

/** The menu: the root, two sections, six groups, and three small items under each group. */
const MENU_ROOT: Point = [-4, 4.4];
const SECTIONS: readonly Point[] = [
  [-5.5, 3.2],
  [-2.5, 3.2],
];
const GROUPS: readonly Point[] = [
  [-6.5, 2],
  [-5.5, 2],
  [-4.5, 2],
  [-3.5, 2],
  [-2.5, 2],
  [-1.5, 2],
];
const TEA = 1;
const COFFEE = 0;
const ITEM_OFFSETS = [-0.28, 0, 0.28] as const;
const itemAt = (g: number, i: number): Point => [GROUPS[g]![0] + ITEM_OFFSETS[i]!, 0.9];

/** The binary search tree: seven members, as a bushy tree and as one long line. */
const BUSHY: readonly Point[] = [
  [4, 4.4], // 50
  [2.5, 3.2], // 30
  [5.5, 3.2], // 70
  [1.75, 2], // 20
  [3.25, 2], // 40
  [4.75, 2], // 60
  [6.25, 2], // 80
];
const BUSHY_PARENT: readonly number[] = [-1, 0, 0, 1, 1, 2, 2];
/** Added lowest first (20, 30, 40, 50, 60, 70, 80): each one goes right of the last. */
const LINE_ORDER: readonly number[] = [3, 1, 4, 0, 5, 2, 6];
const linePoint = (rank: number): Point => [1 + rank * 0.95, 4.6 - rank * 0.62];
/** The four members of the worked example: 50, 30, 70 and 60. */
const EXAMPLE = new Set([0, 1, 2, 5]);
const PATH_TO_60 = new Set([0, 2, 5]);

/** A thin bar from a to b (one of them must share an x or a y), at the back of the nodes. */
function bar(a: Point, b: Point, shown: boolean): { position: Vec3; size: Vec3 } {
  const x = (a[0] + b[0]) / 2;
  const y = (a[1] + b[1]) / 2;
  const size: Vec3 = [Math.max(BAR, Math.abs(a[0] - b[0])), Math.max(BAR, Math.abs(a[1] - b[1])), BAR];
  return { position: [x, shown ? y : HIDDEN_Y, DEPTH], size };
}

/** An org-chart branch from parent to child: down, across, down. */
function branch(parent: Point, child: Point, shown: boolean) {
  const mid = (parent[1] + child[1]) / 2;
  return [
    bar(parent, [parent[0], mid], shown),
    bar([parent[0], mid], [child[0], mid], shown),
    bar([child[0], mid], child, shown),
  ];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const open = stepId !== null;
  const bstShown = stepId !== null && !['the-menu-is-a-tree', 'nodes-by-hand', 'walking-the-menu'].includes(stepId);
  const example = stepId === 'binary-search-trees';
  const line = stepId === 'balanced-and-unbalanced';
  const sortedList = stepId === 'trees-in-python';
  const bTree = stepId === 'trees-everywhere';
  const walking = stepId === 'walking-the-menu';

  const bstPoint = (n: number): Point => (line ? linePoint(LINE_ORDER.indexOf(n)) : BUSHY[n]!);
  const bstVisible = (n: number) => bstShown && (!example || EXAMPLE.has(n));
  const bstParent = (n: number): number => {
    if (!line) return BUSHY_PARENT[n]!;
    const rank = LINE_ORDER.indexOf(n);
    return rank === 0 ? -1 : LINE_ORDER[rank - 1]!;
  };
  const at = (p: Point, shown: boolean, z = 0): Vec3 => [p[0], shown ? p[1] : HIDDEN_Y, z];

  const menuBranches = [
    ...SECTIONS.flatMap((s) => branch(MENU_ROOT, s, open)),
    ...GROUPS.flatMap((g, i) => branch(SECTIONS[i < 3 ? 0 : 1]!, g, open)),
    ...GROUPS.flatMap((_, g) => ITEM_OFFSETS.map((__, i) => bar(GROUPS[g]!, itemAt(g, i), open))),
  ];
  const bstBranches = BUSHY.flatMap((_, n) => {
    const parent = bstParent(n);
    const shown = parent >= 0 && bstVisible(n) && bstVisible(parent);
    return branch(parent >= 0 ? bstPoint(parent) : bstPoint(n), bstPoint(n), shown);
  });

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The menu tree's branches */}
      {menuBranches.map((b, i) => (
        <Block key={`menu-bar-${i}`} {...b} color={palette.slate} reducedMotion={reducedMotion} />
      ))}

      {/* The root, Menu */}
      <Block
        position={[MENU_ROOT[0], MENU_ROOT[1], 0]}
        size={[1.2, 0.55, 0.5]}
        color={palette.violet}
        highlighted={highlight.has('root') || walking}
        reducedMotion={reducedMotion}
      />

      {/* Sections: Drinks and Food */}
      {SECTIONS.map((s, i) => (
        <Block
          key={`section-${i}`}
          position={at(s, open)}
          size={[1, 0.45, 0.45]}
          color={palette.violet}
          highlighted={highlight.has('branches') || (walking && i === 0)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Groups: Coffee, Tea, Cold Drinks, Pastries, Sandwiches and Cakes */}
      {GROUPS.map((g, i) => (
        <Block
          key={`group-${i}`}
          position={at(g, open)}
          size={[0.8, 0.4, 0.4]}
          color={palette.teal}
          highlighted={
            highlight.has('branches') || (highlight.has('subtree') && i === TEA) || (walking && i === COFFEE)
          }
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Items: the leaves */}
      {GROUPS.flatMap((_, g) =>
        ITEM_OFFSETS.map((__, i) => (
          <Block
            key={`item-${g}-${i}`}
            position={at(itemAt(g, i), open)}
            size={[0.22, 0.22, 0.22]}
            color={palette.yellow}
            highlighted={
              highlight.has('leaves') || (highlight.has('subtree') && g === TEA) || (walking && g === COFFEE && i === 0)
            }
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The binary search tree's branches */}
      {bstBranches.map((b, i) => (
        <Block key={`bst-bar-${i}`} {...b} color={palette.slate} reducedMotion={reducedMotion} />
      ))}

      {/* The binary search tree's members */}
      {BUSHY.map((_, n) => (
        <Block
          key={`member-${n}`}
          position={at(bstPoint(n), bstVisible(n))}
          size={[0.6, 0.45, 0.45]}
          color={line ? palette.pink : palette.orange}
          highlighted={(highlight.has('path') && PATH_TO_60.has(n)) || (highlight.has('line') && line)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A sorted list on the floor, for bisect */}
      {BUSHY.map((_, n) => (
        <Block
          key={`sorted-${n}`}
          position={[1.2 + n * 0.8, sortedList ? 0.2 : HIDDEN_Y, 2.4]}
          size={[0.6, 0.3 + n * 0.06, 0.6]}
          color={palette.teal}
          highlighted={highlight.has('sorted-list')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A B-tree at the back: short and wide, with many keys in each node */}
      <Block
        position={[0, bTree ? 3.6 : HIDDEN_Y, -3.5]}
        size={[3, 0.5, 0.5]}
        color={palette.violet}
        highlighted={highlight.has('b-tree')}
        reducedMotion={reducedMotion}
      />
      {[-3.3, -1.1, 1.1, 3.3].map((x, i) => (
        <Block
          key={`b-leaf-${i}`}
          position={[x, bTree ? 2.2 : HIDDEN_Y, -3.5]}
          size={[1.9, 0.45, 0.45]}
          color={palette.teal}
          highlighted={highlight.has('b-tree')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[-3.3, -1.1, 1.1, 3.3].flatMap((x, i) =>
        branch([0, 3.6], [x, 2.2], bTree).map((b, j) => (
          <Block
            key={`b-bar-${i}-${j}`}
            position={[b.position[0], b.position[1], -3.65]}
            size={b.size}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
        )),
      )}
    </>
  );
}

export default defineScene({ ...meta, Model });
