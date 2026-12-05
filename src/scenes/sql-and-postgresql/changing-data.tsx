import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './changing-data.meta';

/**
 * SQL & PostgreSQL · Changing Data — the café's data as a stack of rows running front to back, each a white slab
 * with a violet quantity bar. A new teal row slides in (INSERT) and a copy flies to the psql window (RETURNING);
 * the oat milk row turns yellow and its bar shrinks (UPDATE), then grows when a delivery crate arrives and a new
 * coconut milk row appears (upsert); the pink Pumpkin spice latte row drops away while the Latte row is chained to
 * the order lines (DELETE and a foreign key). A glass dome covers the table for a transaction, with COMMIT and
 * ROLLBACK buttons, and five stepping stones show the safe routine.
 */

const HIDDEN = -1.5;
const ROW_X = -0.6;
const BAR_START = 0.5;

const STEPS = ['insert', 'returning', 'update', 'delete', 'upsert', 'transactions', 'change-safely'] as const;

function rowZ(i: number): number {
  return -1.8 + i * 0.5;
}

/** The rows already in the table: their quantity bar length, and which one is which. */
const ROWS: { id: string; length: number }[] = [
  { id: 'coffee-beans', length: 1.6 },
  { id: 'whole-milk', length: 2.2 },
  { id: 'oat-milk', length: 0.9 },
  { id: 'croissants', length: 1.8 },
  { id: 'latte', length: 1.2 },
  { id: 'pumpkin', length: 0.6 },
];

const CHECKLIST = [palette.teal, palette.violet, palette.orange, palette.yellow, palette.pink];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId ? STEPS.indexOf(stepId as (typeof STEPS)[number]) : -1;
  const showNewRow = at >= 0;
  const showReturned = at === 1;
  const oatChanged = at >= 2;
  const pumpkinGone = at >= 3;
  const showChain = at === 3;
  const showCrate = at === 4;
  const showCoconut = at >= 4;
  const showDome = at === 5;
  const showChecklist = at === 6;

  function barLength(id: string, length: number): number {
    if (id !== 'oat-milk') return length;
    if (at >= 4) return 2.6;
    if (at >= 2) return 0.75;
    return length;
  }

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The psql window */}
      <Block position={[-4.2, 0.9, -0.3]} size={[1.6, 1.4, 0.12]} color="#2a2140" reducedMotion={reducedMotion} />
      <Block position={[-4.2, 0.1, 0]} size={[1.8, 0.2, 0.8]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The rows already in the table, each with its quantity bar */}
      {ROWS.map((row, i) => {
        const gone = row.id === 'pumpkin' && pumpkinGone;
        const y = gone ? HIDDEN : 0.15;
        const isOat = row.id === 'oat-milk';
        const slabColour = row.id === 'pumpkin' ? palette.pink : isOat && oatChanged ? palette.yellow : '#ffffff';
        const length = barLength(row.id, row.length);
        return (
          <group key={row.id}>
            <Block
              position={[ROW_X, y, rowZ(i)]}
              size={[2, 0.25, 0.4]}
              color={slabColour}
              highlighted={(isOat && highlight.has('oat-milk')) || (row.id === 'pumpkin' && highlight.has('pumpkin'))}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[BAR_START + length / 2, y, rowZ(i)]}
              size={[length, 0.2, 0.3]}
              color={isOat && oatChanged ? palette.yellow : palette.violet}
              highlighted={isOat && highlight.has('oat-milk')}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* INSERT: matcha powder slides in at the end */}
      <Block
        position={[showNewRow ? ROW_X : 6, showNewRow ? 0.15 : HIDDEN, rowZ(6)]}
        size={[2, 0.25, 0.4]}
        color={palette.teal}
        highlighted={highlight.has('new-row')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[showNewRow ? BAR_START + 0.25 : 6, showNewRow ? 0.15 : HIDDEN, rowZ(6)]}
        size={[0.5, 0.2, 0.3]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />

      {/* RETURNING: a copy of the new row flies to the psql window */}
      <Block
        position={showReturned ? [-4.2, 1, -0.15] : [ROW_X, HIDDEN, rowZ(6)]}
        size={[1.2, 0.2, 0.2]}
        color={palette.teal}
        highlighted={highlight.has('returned')}
        reducedMotion={reducedMotion}
      />

      {/* A foreign key: the Latte row chained to the order lines */}
      <Block
        position={[4.2, showChain ? 0.4 : HIDDEN, rowZ(4)]}
        size={[1, 0.8, 1]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      {[2.1, 2.6, 3.1].map((x) => (
        <Block
          key={`chain-${x}`}
          position={[x, showChain ? 0.3 : HIDDEN, rowZ(4)]}
          size={[0.35, 0.15, 0.15]}
          color={palette.slate}
          highlighted={highlight.has('chain')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Upsert: a delivery crate, and a brand-new coconut milk row */}
      <Block
        position={[4.2, showCrate ? 0.4 : HIDDEN, rowZ(3)]}
        size={[0.8, 0.8, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('crate')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[showCoconut ? ROW_X : 6, showCoconut ? 0.15 : HIDDEN, rowZ(7)]}
        size={[2, 0.25, 0.4]}
        color={palette.teal}
        highlighted={highlight.has('coconut')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[showCoconut ? BAR_START + 0.4 : 6, showCoconut ? 0.15 : HIDDEN, rowZ(7)]}
        size={[0.8, 0.2, 0.3]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />

      {/* A transaction: a glass dome over the table, with COMMIT and ROLLBACK in front */}
      <Block
        position={[0.6, showDome ? 0.8 : HIDDEN - 2, -0.05]}
        size={[4.8, 1.5, 4.6]}
        color={palette.violet}
        opacity={0.18}
        highlighted={highlight.has('dome')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.6, showDome ? 0.2 : HIDDEN, 2.8]}
        size={[1, 0.4, 0.6]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.6, showDome ? 0.2 : HIDDEN, 2.8]}
        size={[1, 0.4, 0.6]}
        color={palette.pink}
        reducedMotion={reducedMotion}
      />

      {/* The safe routine: five stepping stones */}
      {CHECKLIST.map((colour, i) => (
        <Block
          key={`stone-${i}`}
          position={[-3 + i * 1.5, showChecklist ? 0.1 : HIDDEN, 3]}
          size={[1, 0.2, 0.8]}
          color={colour}
          highlighted={highlight.has('checklist')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
