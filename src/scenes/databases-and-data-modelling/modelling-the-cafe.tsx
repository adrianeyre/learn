import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './modelling-the-cafe.meta';

/**
 * Databases & Data Modelling · Modelling the Café — an ER diagram assembling itself on the floor. Entity boxes
 * (a coloured header with a thin row per attribute below it) rise in the top row: customers, orders, order_lines, menu_items
 * and stock; menu_item_allergens and allergens sit below menu_items. White lines join them; a "one" end is a single
 * bar across the line, a "many" end is three prongs (a crow's foot). The direct orders–menu_items line is replaced by
 * the order_lines join table.
 */

const ORDER = [
  'entities-and-attributes',
  'relationships',
  'one-to-many-in-tables',
  'many-to-many-join-tables',
  'add-allergens',
  'er-diagrams',
  'modelling-in-practice',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const TOP = -2;
const BOTTOM = 2.5;
const HALF_WIDTH = 1.1;
const HALF_DEPTH = 0.45;

type EntityId = 'customers' | 'orders' | 'orderLines' | 'menuItems' | 'stock' | 'joinAllergens' | 'allergens';

const ENTITIES: Record<EntityId, { x: number; z: number; attributes: number; color: string }> = {
  customers: { x: -7, z: TOP, attributes: 3, color: palette.violet },
  orders: { x: -3.5, z: TOP, attributes: 3, color: palette.violet },
  orderLines: { x: 0, z: TOP, attributes: 4, color: palette.orange },
  menuItems: { x: 3.5, z: TOP, attributes: 4, color: palette.violet },
  stock: { x: 7, z: TOP, attributes: 2, color: palette.teal },
  joinAllergens: { x: 3.5, z: BOTTOM, attributes: 2, color: palette.orange },
  allergens: { x: 7, z: BOTTOM, attributes: 2, color: palette.violet },
};

type End = 'one' | 'many' | null;

interface EntityProps {
  id: EntityId;
  shown: boolean;
  highlighted: boolean;
  reducedMotion: boolean;
}

function Entity({ id, shown, highlighted, reducedMotion }: EntityProps) {
  const { x, z, attributes, color } = ENTITIES[id];
  return (
    <>
      <Block
        position={shown ? [x, 0.18, z] : [x, HIDDEN_Y, z]}
        size={[HALF_WIDTH * 2, 0.35, HALF_DEPTH * 2]}
        color={color}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: attributes }, (_, row) => {
        const rowZ = z + HALF_DEPTH + 0.3 + row * 0.38;
        return (
          <Block
            key={`${id}-${row}`}
            position={shown ? [x, 0.08, rowZ] : [x, HIDDEN_Y, rowZ]}
            size={[1.9, 0.12, 0.28]}
            color="#ffffff"
            highlighted={highlighted}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

interface LinkProps {
  from: Vec3;
  to: Vec3;
  fromEnd: End;
  toEnd: End;
  shown: boolean;
  highlighted: boolean;
  endsHighlighted: boolean;
  reducedMotion: boolean;
}

/** A straight line along x or z, with a bar ("one") or three prongs ("many") at each end. */
function Link({ from, to, fromEnd, toEnd, shown, highlighted, endsHighlighted, reducedMotion }: LinkProps) {
  const alongX = from[2] === to[2];
  const length = alongX ? Math.abs(to[0] - from[0]) : Math.abs(to[2] - from[2]);
  const middle: Vec3 = [(from[0] + to[0]) / 2, 0.3, (from[2] + to[2]) / 2];
  const y = shown ? 0.3 : HIDDEN_Y;

  function mark(at: Vec3, towards: Vec3, end: End, key: string) {
    if (end === null) return null;
    const sign = alongX ? Math.sign(towards[0] - at[0]) : Math.sign(towards[2] - at[2]);
    if (end === 'one') {
      const offset = 0.3 * sign;
      const position: Vec3 = alongX ? [at[0] + offset, y, at[2]] : [at[0], y, at[2] + offset];
      return (
        <Block
          key={key}
          position={position}
          size={alongX ? [0.07, 0.07, 0.45] : [0.45, 0.07, 0.07]}
          color="#ffffff"
          highlighted={endsHighlighted}
          reducedMotion={reducedMotion}
        />
      );
    }
    return [-0.17, 0, 0.17].map((spread, prong) => {
      const offset = 0.15 * sign;
      const position: Vec3 = alongX ? [at[0] + offset, y, at[2] + spread] : [at[0] + spread, y, at[2] + offset];
      return (
        <Block
          key={`${key}-${prong}`}
          position={position}
          size={alongX ? [0.3, 0.06, 0.06] : [0.06, 0.06, 0.3]}
          color={palette.yellow}
          highlighted={endsHighlighted}
          reducedMotion={reducedMotion}
        />
      );
    });
  }

  return (
    <>
      <Block
        position={[middle[0], y, middle[2]]}
        size={alongX ? [length, 0.06, 0.08] : [0.08, 0.06, length]}
        color="#ffffff"
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      {mark(from, to, fromEnd, 'from')}
      {mark(to, from, toEnd, 'to')}
    </>
  );
}

function rightEdge(id: EntityId): Vec3 {
  return [ENTITIES[id].x + HALF_WIDTH, 0.3, ENTITIES[id].z];
}

function leftEdge(id: EntityId): Vec3 {
  return [ENTITIES[id].x - HALF_WIDTH, 0.3, ENTITIES[id].z];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const entities = reached(stepId, 'entities-and-attributes');
  const links = reached(stepId, 'relationships');
  const cardinality = reached(stepId, 'one-to-many-in-tables');
  const joined = reached(stepId, 'many-to-many-join-tables');
  const allergens = reached(stepId, 'add-allergens');
  const ends = highlight.has('ends');

  // The line from menu_items down to its allergen join table starts below menu_items' attribute rows.
  const menuBottom: Vec3 = [ENTITIES.menuItems.x - 0.75, 0.3, TOP + HALF_DEPTH + 4 * 0.38 + 0.3];
  const joinTop: Vec3 = [ENTITIES.menuItems.x - 0.75, 0.3, BOTTOM - HALF_DEPTH];

  return (
    <>
      <Lights />
      <Floor size={22} />

      <Entity id="customers" shown={entities} highlighted={highlight.has('entities')} reducedMotion={reducedMotion} />
      <Entity id="orders" shown={entities} highlighted={highlight.has('entities')} reducedMotion={reducedMotion} />
      <Entity id="menuItems" shown={entities} highlighted={highlight.has('entities')} reducedMotion={reducedMotion} />
      <Entity id="stock" shown={cardinality} highlighted={highlight.has('stock')} reducedMotion={reducedMotion} />
      <Entity id="orderLines" shown={joined} highlighted={highlight.has('order-lines')} reducedMotion={reducedMotion} />
      <Entity
        id="joinAllergens"
        shown={allergens}
        highlighted={highlight.has('allergens')}
        reducedMotion={reducedMotion}
      />
      <Entity id="allergens" shown={allergens} highlighted={highlight.has('allergens')} reducedMotion={reducedMotion} />

      {/* customers 1 ──< orders */}
      <Link
        from={rightEdge('customers')}
        to={leftEdge('orders')}
        fromEnd={cardinality ? 'one' : null}
        toEnd={cardinality ? 'many' : null}
        shown={links}
        highlighted={highlight.has('links') || highlight.has('customer-orders')}
        endsHighlighted={ends || highlight.has('customer-orders')}
        reducedMotion={reducedMotion}
      />

      {/* orders ── menu_items directly: shown until the join table replaces it */}
      <Link
        from={rightEdge('orders')}
        to={leftEdge('menuItems')}
        fromEnd={null}
        toEnd={null}
        shown={links && !joined}
        highlighted={highlight.has('links')}
        endsHighlighted={false}
        reducedMotion={reducedMotion}
      />

      {/* orders 1 ──< order_lines >── 1 menu_items */}
      <Link
        from={rightEdge('orders')}
        to={leftEdge('orderLines')}
        fromEnd="one"
        toEnd="many"
        shown={joined}
        highlighted={highlight.has('order-lines')}
        endsHighlighted={ends || highlight.has('order-lines')}
        reducedMotion={reducedMotion}
      />
      <Link
        from={leftEdge('menuItems')}
        to={rightEdge('orderLines')}
        fromEnd="one"
        toEnd="many"
        shown={joined}
        highlighted={highlight.has('order-lines')}
        endsHighlighted={ends || highlight.has('order-lines')}
        reducedMotion={reducedMotion}
      />

      {/* menu_items 1 ── 1 stock */}
      <Link
        from={rightEdge('menuItems')}
        to={leftEdge('stock')}
        fromEnd="one"
        toEnd="one"
        shown={cardinality}
        highlighted={highlight.has('stock')}
        endsHighlighted={ends || highlight.has('stock')}
        reducedMotion={reducedMotion}
      />

      {/* menu_items 1 ──< menu_item_allergens >── 1 allergens */}
      <Link
        from={menuBottom}
        to={joinTop}
        fromEnd="one"
        toEnd="many"
        shown={allergens}
        highlighted={highlight.has('allergens')}
        endsHighlighted={ends || highlight.has('allergens')}
        reducedMotion={reducedMotion}
      />
      <Link
        from={leftEdge('allergens')}
        to={rightEdge('joinAllergens')}
        fromEnd="one"
        toEnd="many"
        shown={allergens}
        highlighted={highlight.has('allergens')}
        endsHighlighted={ends || highlight.has('allergens')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
