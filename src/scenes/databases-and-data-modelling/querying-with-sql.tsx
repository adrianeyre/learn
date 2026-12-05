import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './querying-with-sql.meta';

/**
 * Databases & Data Modelling · Querying with SQL — an orders table (left, six rows) and a customers table (right:
 * Priya violet, Sam orange, Tom yellow, Zara pink). SELECT sinks a column; WHERE sinks Sam's two rows; ORDER BY
 * slides the rows into customer order. On JOIN the customers table slides in and each order row gains its
 * customer's coloured cell, while Zara's row falls away; LEFT JOIN brings her back with a grey NULL cell. Then the
 * joined rows squash into one block (aggregates), which splits into one pile per customer (GROUP BY); seven test
 * lights rise, teal, at the end.
 */

const ORDER = [
  'select-columns',
  'where',
  'order-by-and-limit',
  'inner-join',
  'left-join',
  'aggregates',
  'group-by',
  'reports-test-first',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const ORDERS_X = -4;
const CELL: Vec3 = [1, 0.2, 0.5];
const CUSTOMER_COLORS = [palette.violet, palette.orange, palette.yellow, palette.pink] as const;
const ZARA = 3;
/** Which customer placed each order row. */
const ORDER_CUSTOMER = [0, 1, 0, 2, 1, 2] as const;
/** Each order row's place once sorted by customer. */
const SORTED_PLACE = [0, 2, 1, 4, 3, 5] as const;
/** Orders per customer, for the GROUP BY piles. */
const ORDERS_PER_CUSTOMER = [2, 2, 2, 0] as const;

function rowZ(place: number): number {
  return -1.8 + place * 0.6;
}

function orderCellX(column: number): number {
  return ORDERS_X - 1.1 + column * 1.1;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const selected = reached(stepId, 'select-columns');
  const filtering = stepId === 'where';
  const sorted = reached(stepId, 'order-by-and-limit');
  const joined = reached(stepId, 'inner-join');
  const leftJoined = reached(stepId, 'left-join');
  const squashed = reached(stepId, 'aggregates');
  const grouped = reached(stepId, 'group-by');
  const tested = reached(stepId, 'reports-test-first');

  const customersX = joined ? 1.6 : 4;
  const zaraShown = !joined || leftJoined;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The orders table: id, customer_id and (until SELECT picks two columns) placed_at */}
      {ORDER_CUSTOMER.map((customer, row) => {
        const place = sorted ? (SORTED_PLACE[row] ?? row) : row;
        const z = rowZ(place);
        const dropped = (filtering && customer === 1) || squashed;
        return [0, 1, 2].map((column) => {
          const x = orderCellX(column);
          const isJoinCell = column === 2 && joined;
          const shown = !dropped && (column < 2 || !selected || isJoinCell);
          let color = '#ffffff';
          if (column === 0) color = palette.teal;
          if (isJoinCell) color = CUSTOMER_COLORS[customer];
          return (
            <Block
              key={`order-${row}-${column}`}
              position={shown ? [x, 0.1, z] : [x, HIDDEN_Y, z]}
              size={CELL}
              color={color}
              highlighted={
                (highlight.has('columns') && column < 2) ||
                (highlight.has('kept-rows') && customer !== 1) ||
                (highlight.has('sorted') && place === 0) ||
                highlight.has('matches')
              }
              reducedMotion={reducedMotion}
            />
          );
        });
      })}

      {/* LEFT JOIN's extra row for Zara: a see-through NULL order, then her pink cell */}
      {[0, 1, 2].map((column) => {
        const x = orderCellX(column);
        const z = rowZ(ORDER_CUSTOMER.length);
        const shown = leftJoined && !squashed;
        return (
          <Block
            key={`null-${column}`}
            position={shown ? [x, 0.1, z] : [x, HIDDEN_Y, z + 2]}
            size={CELL}
            color={column === 2 ? CUSTOMER_COLORS[ZARA] : palette.slate}
            opacity={column === 2 ? 1 : 0.35}
            highlighted={highlight.has('zara')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The customers table: id and name, one colour per customer; Zara falls away on a plain JOIN */}
      {CUSTOMER_COLORS.map((color, row) =>
        [0, 1].map((column) => {
          const x = customersX + column * 1.1;
          const z = rowZ(row);
          const shown = row !== ZARA || zaraShown;
          return (
            <Block
              key={`customer-${row}-${column}`}
              position={shown ? [x, 0.1, z] : [x, HIDDEN_Y, z]}
              size={CELL}
              color={column === 0 ? palette.teal : color}
              highlighted={(highlight.has('matches') && row !== ZARA) || (highlight.has('zara') && row === ZARA)}
              reducedMotion={reducedMotion}
            />
          );
        }),
      )}

      {/* Aggregates: every joined row squashed into one block */}
      <Block
        position={squashed && !grouped ? [-2.5, 0.9, 2.4] : [-2.5, HIDDEN_Y, 2.4]}
        size={[1.2, 1.8, 0.8]}
        color={palette.teal}
        highlighted={highlight.has('total')}
        reducedMotion={reducedMotion}
      />

      {/* GROUP BY: one pile per customer, as tall as their number of orders; Zara's is flat */}
      {CUSTOMER_COLORS.map((color, customer) => {
        const count = ORDERS_PER_CUSTOMER[customer] ?? 0;
        const height = Math.max(count * 0.45, 0.05);
        const x = -4 + customer * 1.2;
        return (
          <Block
            key={`group-${customer}`}
            position={grouped ? [x, height / 2, 2.4] : [x, HIDDEN_Y, 2.4]}
            size={[0.9, height, 0.8]}
            color={color}
            highlighted={highlight.has('groups')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Seven test lights, one per test in tests/test_reports.py, all passing */}
      {Array.from({ length: 7 }, (_, test) => (
        <Block
          key={`test-${test}`}
          position={tested ? [1.2 + test * 0.55, 0.2, 2.4] : [1.2 + test * 0.55, HIDDEN_Y, 2.4]}
          size={[0.4, 0.4, 0.4]}
          color={palette.teal}
          highlighted={highlight.has('tests')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
