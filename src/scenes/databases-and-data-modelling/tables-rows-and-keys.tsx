import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './tables-rows-and-keys.meta';

/**
 * Databases & Data Modelling · Tables, Rows & Keys — two tables of cells on the floor: orders (left) and customers
 * (right), three columns each. Rows slide in; columns colour by type; each id column glows purple as the primary
 * key; orders.customer_id turns orange and a white line reaches across to a customer. A pink row is stopped at the
 * edge; a grey row for customer 99 slips in while the yellow switch is down, then is pushed out when it flips up.
 */

const ORDER = [
  'tables-rows-and-columns',
  'data-types',
  'primary-keys',
  'foreign-keys',
  'constraints',
  'sqlite-foreign-key-switch',
  'switch-it-on-in-the-code',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const ORDERS_X = -3;
const CUSTOMERS_X = 3;
const ROWS = 5;
const CELL: Vec3 = [1, 0.2, 0.5];
const LINKED_ROW = 2;

function cell(tableX: number, column: number, row: number): Vec3 {
  return [tableX - 1.1 + column * 1.1, 0.1, -1.4 + row * 0.6];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const filled = stepId !== null;
  const typed = reached(stepId, 'data-types');
  const keyed = reached(stepId, 'primary-keys');
  const linked = reached(stepId, 'foreign-keys');
  const rejecting = stepId === 'constraints';
  const ghostIn = stepId === 'sqlite-foreign-key-switch';
  const switchUp = stepId === 'switch-it-on-in-the-code';

  function ordersColor(column: number): string {
    if (column === 0 && keyed) return palette.violet;
    if (column === 1 && linked) return palette.orange;
    if (typed) return column === 2 ? palette.yellow : palette.teal;
    return '#ffffff';
  }

  function customersColor(column: number): string {
    if (column === 0 && keyed) return palette.violet;
    if (typed) return column === 0 ? palette.teal : palette.yellow;
    return '#ffffff';
  }

  const linkZ = cell(ORDERS_X, 1, LINKED_ROW)[2];
  const ghostZ = cell(ORDERS_X, 0, ROWS)[2];
  const linkStart = cell(ORDERS_X, 1, 0)[0] + 0.5;
  const linkEnd = cell(CUSTOMERS_X, 0, 0)[0] - 0.5;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The orders table: rows slide in from the back */}
      {Array.from({ length: ROWS }, (_, row) =>
        [0, 1, 2].map((column) => {
          const [x, y, z] = cell(ORDERS_X, column, row);
          return (
            <Block
              key={`orders-${row}-${column}`}
              position={filled ? [x, y, z] : [x, HIDDEN_Y, z - 3]}
              size={CELL}
              color={ordersColor(column)}
              highlighted={
                highlight.has('orders-rows') ||
                (highlight.has('types') && column > 0) ||
                (highlight.has('primary-keys') && column === 0) ||
                (highlight.has('foreign-key') && column === 1)
              }
              reducedMotion={reducedMotion}
            />
          );
        }),
      )}

      {/* The customers table */}
      {Array.from({ length: ROWS }, (_, row) =>
        [0, 1, 2].map((column) => {
          const [x, y, z] = cell(CUSTOMERS_X, column, row);
          return (
            <Block
              key={`customers-${row}-${column}`}
              position={filled ? [x, y, z] : [x, HIDDEN_Y, z - 3]}
              size={CELL}
              color={customersColor(column)}
              highlighted={highlight.has('primary-keys') && column === 0}
              reducedMotion={reducedMotion}
            />
          );
        }),
      )}

      {/* The foreign key line, from an order's customer_id across to its customer's id */}
      <Block
        position={linked ? [(linkStart + linkEnd) / 2, 0.3, linkZ] : [(linkStart + linkEnd) / 2, HIDDEN_Y, linkZ]}
        size={[linkEnd - linkStart, 0.06, 0.1]}
        color="#ffffff"
        highlighted={highlight.has('link')}
        reducedMotion={reducedMotion}
      />

      {/* A pink row that breaks a rule, stopped at the table's edge */}
      {[0, 1, 2].map((column) => {
        const [x, , z] = cell(ORDERS_X, column, ROWS);
        return (
          <Block
            key={`bad-${column}`}
            position={rejecting ? [x, 0.1, z + 0.8] : [x, HIDDEN_Y, z + 3]}
            size={CELL}
            color={palette.pink}
            highlighted={highlight.has('bad-row')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A row for customer 99: in while the switch is down, pushed out when it's up */}
      {[0, 1, 2].map((column) => {
        const [x, , z] = cell(ORDERS_X, column, ROWS);
        return (
          <Block
            key={`ghost-${column}`}
            position={ghostIn ? [x, 0.1, z] : [x, HIDDEN_Y, z + 3]}
            size={CELL}
            color={palette.slate}
            opacity={0.6}
            highlighted={highlight.has('ghost-row')}
            reducedMotion={reducedMotion}
          />
        );
      })}
      <Block
        position={ghostIn ? [(linkStart + 1) / 2, 0.3, ghostZ] : [(linkStart + 1) / 2, HIDDEN_Y, ghostZ]}
        size={[1 - linkStart, 0.06, 0.1]}
        color={palette.slate}
        opacity={0.6}
        reducedMotion={reducedMotion}
      />

      {/* The foreign key switch */}
      <Block position={[0, 0.15, 2.6]} size={[0.8, 0.3, 0.5]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={switchUp ? [0, 0.6, 2.6] : [0, 0.25, 2.6]}
        size={[0.25, 0.6, 0.25]}
        color={palette.yellow}
        highlighted={highlight.has('switch')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
