import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './joins.meta';

/**
 * SQL & PostgreSQL · Joins — tables stand at the back as stacks of coloured rows (orders teal, order lines orange,
 * menu items violet, stock yellow, suppliers pink). Each Step's join builds result rows in front: one row per
 * match, its cells in the colours of the tables they came from, with see-through glass cells for NULL. The
 * duplicated-rows shot repeats one teal order once per line; the cross join piles up every pairing.
 */

const HIDDEN = -1.5;
const ROW_H = 0.22;
const CELL_W = 0.9;
const BACK_Z = -2;

type TableId = 'orders' | 'lines' | 'menu' | 'stock' | 'suppliers';

const TABLES: Record<TableId, { color: string; rows: number }> = {
  orders: { color: palette.teal, rows: 3 },
  lines: { color: palette.orange, rows: 4 },
  menu: { color: palette.violet, rows: 4 },
  stock: { color: palette.yellow, rows: 4 },
  suppliers: { color: palette.pink, rows: 3 },
};

/** A result cell: a table's colour, or null for a see-through NULL. */
type Cell = TableId | null;

interface Shot {
  /** The tables standing at the back, left to right. */
  tables: TableId[];
  /** The result rows in front, each a list of cells. */
  rows: Cell[][];
  /** Which result rows repeat the same order (highlighted on the duplicated-rows shot). */
  repeats?: number[];
}

const SHOTS: Record<string, Shot> = {
  'split-across-tables': { tables: ['orders', 'lines', 'menu'], rows: [] },
  'inner-join': {
    tables: ['lines', 'menu'],
    rows: [
      ['lines', 'menu'],
      ['lines', 'menu'],
      ['lines', 'menu'],
      ['lines', 'menu'],
    ],
  },
  'chain-joins': {
    tables: ['orders', 'lines', 'menu'],
    rows: [
      ['orders', 'lines', 'menu'],
      ['orders', 'lines', 'menu'],
      ['orders', 'lines', 'menu'],
      ['orders', 'lines', 'menu'],
    ],
  },
  'left-join': {
    tables: ['menu', 'lines'],
    rows: [
      ['menu', 'lines'],
      ['menu', 'lines'],
      ['menu', 'lines'],
      ['menu', 'lines'],
      ['menu', null],
    ],
  },
  'right-and-full-joins': {
    tables: ['stock', 'suppliers'],
    rows: [
      ['stock', 'suppliers'],
      ['stock', 'suppliers'],
      ['stock', 'suppliers'],
      ['stock', null],
      [null, 'suppliers'],
    ],
  },
  'duplicated-rows': {
    tables: ['orders', 'lines'],
    rows: [
      ['orders', 'lines'],
      ['orders', 'lines'],
      ['orders', 'lines'],
      ['orders', 'lines'],
    ],
    repeats: [0, 1, 2],
  },
  'join-mistakes': {
    tables: ['menu', 'suppliers'],
    rows: Array.from({ length: 9 }, (): Cell[] => ['menu', 'suppliers']),
  },
};

const MAX_ROWS = 9;
const MAX_CELLS = 3;
const TABLE_IDS = Object.keys(TABLES) as TableId[];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shot: Shot = (stepId ? SHOTS[stepId] : undefined) ?? { tables: [], rows: [] };

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The tables at the back: each a stack of rows, shown only when this shot uses it */}
      {TABLE_IDS.map((id) => {
        const table = TABLES[id];
        const slot = shot.tables.indexOf(id);
        const shown = slot >= 0;
        const x = shown ? (slot - (shot.tables.length - 1) / 2) * 2.6 : 0;
        return Array.from({ length: table.rows }, (_, r) => (
          <Block
            key={`${id}-${r}`}
            position={[x, shown ? 0.15 + r * (ROW_H + 0.06) : HIDDEN, BACK_Z]}
            size={[1.6, ROW_H, 1]}
            color={table.color}
            highlighted={highlight.has('tables')}
            reducedMotion={reducedMotion}
          />
        ));
      })}

      {/* The result rows in front: one row per match, cells in their table's colour, glass where NULL */}
      {Array.from({ length: MAX_ROWS }, (_, r) =>
        Array.from({ length: MAX_CELLS }, (_, c) => {
          const row = shot.rows[r];
          const shown = row !== undefined && c < row.length;
          const cell = shown ? row[c] : undefined;
          const width = row?.length ?? 1;
          const x = (c - (width - 1) / 2) * (CELL_W + 0.04);
          const z = 0.2 + r * 0.42;
          const isNull = cell === null;
          const repeated = shot.repeats?.includes(r) === true && c === 0;
          return (
            <Block
              key={`result-${r}-${c}`}
              position={[x, shown ? 0.12 : HIDDEN, z]}
              size={[CELL_W, ROW_H, 0.34]}
              color={cell ? TABLES[cell].color : '#ffffff'}
              opacity={isNull ? 0.3 : 1}
              highlighted={
                shown &&
                ((highlight.has('results') && !isNull) ||
                  (highlight.has('nulls') && isNull) ||
                  (highlight.has('repeats') && repeated))
              }
              reducedMotion={reducedMotion}
            />
          );
        }),
      )}
    </>
  );
}

export default defineScene({ ...meta, Model });
