import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './resources-and-urls.meta';

/**
 * API Design · Resources & URLs — the café's API as a tree of URLs: a root, three collections (menu, orders,
 * customers), their items, and one nested collection under customer C42. The first draft's six verb endpoints lie
 * scattered in front while the tree fades, then fly into the blocks for the resources they were about. Last, the
 * path to /orders/1 lights up and an old /getMenu block stands alone, with nowhere to hang.
 */

const GREY = '#8a8fa0';
const ROD = 0.07;
const COLLECTION_Y = 3;
const ITEM_Y = 1.6;
const NESTED_Y = 0.35;
const MENU_AT: Vec3 = [-3.2, COLLECTION_Y, 0];
const ORDERS_AT: Vec3 = [0, COLLECTION_Y, 0];
const ORDER_1_AT: Vec3 = [-0.6, ITEM_Y, 0];
const ORDER_3_AT: Vec3 = [0.6, ITEM_Y, 0];

interface TreeNode {
  id: string;
  position: Vec3;
  size: Vec3;
  color: string;
  /** Highlight ids that light this node. */
  lights: string[];
}

const ROOT: TreeNode = {
  id: 'root',
  position: [0, 4.4, 0],
  size: [1, 0.5, 0.5],
  color: palette.slate,
  lights: ['root'],
};
const COLLECTIONS: TreeNode[] = [
  { id: 'menu', position: MENU_AT, size: [1.6, 0.5, 0.6], color: palette.yellow, lights: ['menu'] },
  { id: 'orders', position: ORDERS_AT, size: [1.6, 0.5, 0.6], color: palette.orange, lights: ['orders'] },
  {
    id: 'customers',
    position: [3.2, COLLECTION_Y, 0],
    size: [1.6, 0.5, 0.6],
    color: palette.teal,
    lights: ['customers'],
  },
];
const ITEM_SIZE: Vec3 = [0.8, 0.45, 0.5];
const ITEMS: TreeNode[] = [
  { id: 'latte', position: [-3.8, ITEM_Y, 0], size: ITEM_SIZE, color: palette.yellow, lights: ['menu-items'] },
  { id: 'flat-white', position: [-2.6, ITEM_Y, 0], size: ITEM_SIZE, color: palette.yellow, lights: ['menu-items'] },
  { id: 'order-1', position: ORDER_1_AT, size: ITEM_SIZE, color: palette.orange, lights: ['order-items', 'order-1'] },
  { id: 'order-3', position: ORDER_3_AT, size: ITEM_SIZE, color: palette.orange, lights: ['order-items'] },
  { id: 'c7', position: [2.6, ITEM_Y, 0], size: ITEM_SIZE, color: palette.teal, lights: ['customer-c7'] },
  { id: 'c42', position: [3.8, ITEM_Y, 0], size: ITEM_SIZE, color: palette.teal, lights: ['customer-c42'] },
];
const NESTED: TreeNode = {
  id: 'nested-orders',
  position: [3.8, NESTED_Y, 0],
  size: [0.8, 0.45, 0.5],
  color: palette.orange,
  lights: ['nested-orders'],
};

// The branches, as rods (blocks can't be rotated): a drop from each parent, a bar along its children, and a drop
// into each child. Each rod lights with the node it leads to.
const RODS: { position: Vec3; size: Vec3; lights: string[] }[] = [
  { position: [0, 3.95, 0], size: [ROD, 0.4, ROD], lights: ['menu', 'orders', 'customers'] },
  { position: [0, 3.75, 0], size: [6.4 + ROD, ROD, ROD], lights: ['menu', 'customers'] },
  ...COLLECTIONS.map((c) => ({
    position: [c.position[0], 3.5, 0] as Vec3,
    size: [ROD, 0.5, ROD] as Vec3,
    lights: c.lights,
  })),
  ...COLLECTIONS.map((c, i) => ({
    position: [c.position[0], 2.5, 0] as Vec3,
    size: [ROD, 0.5, ROD] as Vec3,
    lights: ITEMS.slice(i * 2, i * 2 + 2).flatMap((item) => item.lights),
  })),
  ...COLLECTIONS.map((c, i) => ({
    position: [c.position[0], 2.25, 0] as Vec3,
    size: [1.2 + ROD, ROD, ROD] as Vec3,
    lights: ITEMS.slice(i * 2, i * 2 + 2).flatMap((item) => item.lights),
  })),
  ...ITEMS.map((item) => ({
    position: [item.position[0], 2.04, 0] as Vec3,
    size: [ROD, 0.42, ROD] as Vec3,
    lights: item.lights,
  })),
  { position: [3.8, 0.98, 0], size: [ROD, 0.8, ROD], lights: ['nested-orders'] },
];

// The first draft's six endpoints: where they lie scattered, and the tree block each one flies into.
const VERBS: { name: string; scattered: Vec3; size: Vec3; color: string; into: Vec3 }[] = [
  { name: 'getMenu', scattered: [-3, 0.25, 2.2], size: [1.1, 0.5, 0.4], color: GREY, into: MENU_AT },
  { name: 'createOrder', scattered: [-1.6, 0.35, 2.7], size: [0.7, 0.7, 0.4], color: palette.pink, into: ORDERS_AT },
  { name: 'getOrder', scattered: [-0.2, 0.2, 2], size: [1.2, 0.4, 0.4], color: GREY, into: ORDER_1_AT },
  { name: 'order_list', scattered: [1.2, 0.3, 2.6], size: [0.6, 0.6, 0.6], color: palette.pink, into: ORDERS_AT },
  { name: 'deleteOrder', scattered: [2.4, 0.25, 2.1], size: [0.9, 0.5, 0.3], color: GREY, into: ORDER_3_AT },
  { name: 'getOrders', scattered: [3.6, 0.4, 2.7], size: [0.5, 0.8, 0.4], color: palette.pink, into: NESTED.position },
];
const TUCKED: Vec3 = [0.3, 0.3, 0.3];

function lit(highlight: ReadonlySet<string>, lights: string[]): boolean {
  return lights.some((id) => highlight.has(id));
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const ghostTree = stepId === 'verbs-in-the-urls';
  const opacity = ghostTree ? 0.25 : 1;
  const verbsScattered = stepId === 'verbs-in-the-urls';
  const verbsInTree = stepId === 'refactor-the-urls' || stepId === 'try-the-new-urls';
  const oldUrlShown = stepId === 'try-the-new-urls';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The tree: root, collections, items and one nested collection */}
      {[ROOT, ...COLLECTIONS, ...ITEMS, NESTED].map((node) => (
        <Block
          key={node.id}
          position={node.position}
          size={node.size}
          color={node.color}
          opacity={opacity}
          highlighted={lit(highlight, node.lights)}
          reducedMotion={reducedMotion}
        />
      ))}
      {RODS.map((rod) => (
        <Block
          key={`rod-${rod.position.join(',')}`}
          position={rod.position}
          size={rod.size}
          color={palette.slate}
          opacity={opacity}
          highlighted={lit(highlight, rod.lights)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The first draft's verb endpoints: below the floor, then scattered, then tucked into the tree */}
      {VERBS.map((verb) => (
        <Block
          key={verb.name}
          position={
            verbsScattered ? verb.scattered : verbsInTree ? verb.into : [verb.scattered[0], -1.5, verb.scattered[2]]
          }
          size={verbsInTree ? TUCKED : verb.size}
          color={verb.color}
          highlighted={highlight.has('verbs')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* An old URL, /getMenu, with no branch to hang from */}
      <Block
        position={oldUrlShown ? [-5.6, 0.3, 1.6] : [-5.6, -1.5, 1.6]}
        size={[1.1, 0.5, 0.4]}
        color={GREY}
        highlighted={highlight.has('old-url')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
