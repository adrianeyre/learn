import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './normalisation.meta';

/**
 * Databases & Data Modelling · Normalisation — one wide sheet of cells (eight columns, six rows) on the floor. Its
 * columns colour by what they describe (order orange, customer purple, item teal, quantity yellow); a pink email and
 * a pink row outside show the anomalies. For 2NF the item columns move to a menu items table (fewer rows) and the
 * quantity to an order lines table with two key columns; for 3NF the customer columns move to a customers table and
 * an orange customer_id takes their place. White link bars and a pale yellow floor (the transaction) join the four
 * tables; last, a see-through orange total column appears on orders, a copy kept on purpose.
 */

const ORDER = [
  'one-wide-table',
  'anomalies',
  'first-normal-form',
  'second-normal-form',
  'third-normal-form',
  'normalise-in-one-transaction',
  'when-to-denormalise',
] as const;

function phase(stepId: string | null): number {
  if (stepId === null) return -1;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]);
}

const HIDDEN_Y = -2;
const COLUMNS = 8;
const ROWS = 6;
const CELL: Vec3 = [1, 0.2, 0.5];
const STEP_X = 1.1;
const STEP_Z = 0.6;

// Column groups in the sheet: order_id, placed_at | customer_name, customer_email | item, category, price | quantity.
type Group = 'order' | 'customer' | 'item' | 'quantity';
function groupOf(column: number): Group {
  if (column <= 1) return 'order';
  if (column <= 3) return 'customer';
  if (column <= 6) return 'item';
  return 'quantity';
}

const GROUP_COLOR: Record<Group, string> = {
  order: palette.orange,
  customer: palette.violet,
  item: palette.teal,
  quantity: palette.yellow,
};

// Where each table sits once the sheet has split.
const ORDERS_X = -6;
const ORDERS_Z = -3.2;
const CUSTOMERS_Z = 1.2;
const RIGHT_X = 2;
const MENU_Z = -3.2;
const LINES_Z = 0.8;

function sheetCell(column: number, row: number): Vec3 {
  return [-3.85 + column * STEP_X, 0.1, -1.5 + row * STEP_Z];
}

/** Where a sheet cell goes at a given phase, and whether it's still shown (its copies sink away). */
function place(column: number, row: number, p: number): { at: Vec3; shown: boolean } {
  const group = groupOf(column);
  if (p < 3) return { at: sheetCell(column, row), shown: p >= 0 };
  if (group === 'item') {
    return { at: [RIGHT_X + (column - 4) * STEP_X, 0.1, MENU_Z + row * STEP_Z], shown: row < 3 };
  }
  if (group === 'quantity') {
    return { at: [RIGHT_X + 2 * STEP_X, 0.1, LINES_Z + row * STEP_Z], shown: true };
  }
  if (group === 'customer' && p >= 4) {
    return { at: [ORDERS_X + (column - 1) * STEP_X, 0.1, CUSTOMERS_Z + row * STEP_Z], shown: row < 2 };
  }
  return { at: [ORDERS_X + column * STEP_X, 0.1, ORDERS_Z + row * STEP_Z], shown: row < 4 };
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const p = phase(stepId);
  const coloured = p >= 1;
  const anomalies = p === 1;
  const split = p >= 3;
  const customersOut = p >= 4;
  const linked = p >= 5;
  const copied = p >= 6;

  function cellColor(column: number, row: number): string {
    if (anomalies && column === 3 && row === 0) return palette.pink;
    return coloured ? GROUP_COLOR[groupOf(column)] : '#ffffff';
  }

  function cellHighlighted(column: number): boolean {
    const group = groupOf(column);
    return (
      highlight.has('sheet') ||
      (highlight.has('key') && (column === 0 || column === 4)) ||
      (highlight.has('menu-items') && group === 'item') ||
      (highlight.has('order-lines') && group === 'quantity') ||
      (highlight.has('customers') && group === 'customer')
    );
  }

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The sheet's cells, which later move into their own tables */}
      {Array.from({ length: ROWS }, (_, row) =>
        Array.from({ length: COLUMNS }, (_, column) => {
          const { at, shown } = place(column, row, p);
          return (
            <Block
              key={`cell-${row}-${column}`}
              position={shown ? at : [at[0], HIDDEN_Y, at[2]]}
              size={CELL}
              color={cellColor(column, row)}
              highlighted={cellHighlighted(column) || (highlight.has('anomalies') && column === 3 && row === 0)}
              reducedMotion={reducedMotion}
            />
          );
        }),
      )}

      {/* A row for a new menu item, stuck outside the sheet: the insert anomaly */}
      {[4, 5, 6].map((column) => {
        const [x, , z] = sheetCell(column, ROWS);
        return (
          <Block
            key={`stuck-${column}`}
            position={anomalies ? [x, 0.5, z + 0.4] : [x, HIDDEN_Y, z + 2]}
            size={CELL}
            color={palette.pink}
            opacity={0.7}
            highlighted={highlight.has('anomalies')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* order_lines' two key columns: which order (orange) and which item (teal) */}
      {Array.from({ length: ROWS }, (_, row) =>
        [0, 1].map((k) => {
          const at: Vec3 = [RIGHT_X + k * STEP_X, 0.1, LINES_Z + row * STEP_Z];
          return (
            <Block
              key={`line-key-${row}-${k}`}
              position={split ? at : [at[0], HIDDEN_Y, at[2]]}
              size={CELL}
              color={k === 0 ? palette.orange : palette.teal}
              highlighted={highlight.has('order-lines')}
              reducedMotion={reducedMotion}
            />
          );
        }),
      )}

      {/* customers' id column, and orders' customer_id column that points at it */}
      {Array.from({ length: 2 }, (_, row) => {
        const at: Vec3 = [ORDERS_X, 0.1, CUSTOMERS_Z + row * STEP_Z];
        return (
          <Block
            key={`customer-id-${row}`}
            position={customersOut ? at : [at[0], HIDDEN_Y, at[2]]}
            size={CELL}
            color={palette.violet}
            highlighted={highlight.has('customers')}
            reducedMotion={reducedMotion}
          />
        );
      })}
      {Array.from({ length: 4 }, (_, row) => {
        const at: Vec3 = [ORDERS_X + 2 * STEP_X, 0.1, ORDERS_Z + row * STEP_Z];
        return (
          <Block
            key={`customer-fk-${row}`}
            position={customersOut ? at : [at[0], HIDDEN_Y, at[2]]}
            size={CELL}
            color={palette.orange}
            highlighted={highlight.has('customers')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Foreign key links: orders → customers, order_lines → orders, order_lines → menu_items */}
      {(
        [
          { id: 'orders-customers', at: [ORDERS_X + 2 * STEP_X, 0.3, -0.2], size: [0.1, 0.06, 2.4] },
          { id: 'lines-orders-x', at: [-0.25, 0.3, -0.2], size: [4.5, 0.06, 0.1] },
          { id: 'lines-orders-z', at: [RIGHT_X, 0.3, 0.3], size: [0.1, 0.06, 1] },
          { id: 'lines-menu', at: [RIGHT_X + STEP_X, 0.3, -0.6], size: [0.1, 0.06, 2.4] },
        ] as { id: string; at: Vec3; size: Vec3 }[]
      ).map(({ id, at, size }) => (
        <Block
          key={id}
          position={linked ? at : [at[0], HIDDEN_Y, at[2]]}
          size={size}
          color="#ffffff"
          highlighted={highlight.has('links')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The transaction: a pale floor under all four tables */}
      <Block
        position={linked ? [-1.3, 0.01, 0.2] : [-1.3, HIDDEN_Y, 0.2]}
        size={[13, 0.02, 8.6]}
        color={palette.yellow}
        opacity={0.3}
        highlighted={highlight.has('transaction')}
        reducedMotion={reducedMotion}
      />

      {/* A copy kept on purpose: a total column on orders */}
      {Array.from({ length: 4 }, (_, row) => {
        const at: Vec3 = [ORDERS_X + 3 * STEP_X, 0.1, ORDERS_Z + row * STEP_Z];
        return (
          <Block
            key={`total-${row}`}
            position={copied ? at : [at[0], HIDDEN_Y, at[2]]}
            size={CELL}
            color={palette.orange}
            opacity={0.5}
            highlighted={highlight.has('copy')}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
