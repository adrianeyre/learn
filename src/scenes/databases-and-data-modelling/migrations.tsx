import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './migrations.meta';

/**
 * Databases & Data Modelling · Migrations — a staircase of numbered migration slabs on the left, a pink cube (the
 * café's database) climbing it, and a ledger of small blocks in front (schema_migrations). On the right, the
 * customers table as column slabs: a yellow column is added while a teal till keeps working, then a new column
 * sits beside an old one that fades. Last, step 004 turns pink and a grey fresh database with an extra band lands
 * beside the pink one.
 */

const ORDER = [
  'why-migrations',
  'numbered-files',
  'the-runner',
  'write-a-migration',
  'add-a-column-safely',
  'expand-and-contract',
  'never-edit-applied',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const STEP_COLORS = [palette.violet, palette.teal, palette.orange, palette.yellow];
const DB: Vec3 = [0.6, 0.6, 0.6];

function stepX(index: number): number {
  return -4.4 + index * 1.3;
}

function stepHeight(index: number): number {
  return (index + 1) * 0.5;
}

/** The top of migration slab `index`, where a database stands. */
function onStep(index: number, z = 0): Vec3 {
  return [stepX(index), stepHeight(index) + DB[1] / 2, z];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const stairs = reached(stepId, 'numbered-files');
  const fourth = reached(stepId, 'write-a-migration');
  const version = fourth ? 4 : stairs ? 3 : 0;
  const ledgerRows = reached(stepId, 'the-runner') ? version : 0;
  const drifting = stepId === 'why-migrations';
  const edited = stepId === 'never-edit-applied';
  const newColumn = reached(stepId, 'add-a-column-safely');
  const expanded = reached(stepId, 'expand-and-contract');
  const tillOn = stepId === 'add-a-column-safely' || stepId === 'expand-and-contract';

  let cafeDb: Vec3 = [-3.6, DB[1] / 2, 0];
  if (version > 0) cafeDb = onStep(version - 1, edited ? -0.4 : 0);
  if (stepId === null) cafeDb = [-3.6, HIDDEN_Y, 0];

  let otherDb: Vec3 = [-1.6, HIDDEN_Y, 0];
  if (drifting) otherDb = [-1.6, 0.8 + DB[1] / 2, 0];
  if (edited) otherDb = onStep(3, 0.4);

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The staircase of numbered migrations */}
      {STEP_COLORS.map((color, index) => {
        const shown = index < 3 ? stairs : fourth;
        const height = stepHeight(index);
        return (
          <Block
            key={`step-${index}`}
            position={shown ? [stepX(index), height / 2, 0] : [stepX(index), HIDDEN_Y - height, 0]}
            size={[1.2, height, 1.6]}
            color={index === 3 && edited ? palette.pink : color}
            highlighted={highlight.has('steps') || (index === 3 && highlight.has('step-4'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The café's database */}
      <Block
        position={cafeDb}
        size={DB}
        color={palette.pink}
        highlighted={highlight.has('drift')}
        reducedMotion={reducedMotion}
      />

      {/* Another copy: on a pedestal when copies drift, then a fresh database built from the edited files */}
      <Block
        position={drifting ? [-1.6, 0.4, 0] : [-1.6, HIDDEN_Y, 0]}
        size={[0.8, 0.8, 0.8]}
        color={palette.slate}
        opacity={0.5}
        reducedMotion={reducedMotion}
      />
      <Block
        position={otherDb}
        size={DB}
        color={palette.slate}
        highlighted={highlight.has('drift')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={edited ? [otherDb[0], otherDb[1] + 0.36, otherDb[2]] : [otherDb[0], HIDDEN_Y, otherDb[2]]}
        size={[0.62, 0.12, 0.62]}
        color={palette.pink}
        reducedMotion={reducedMotion}
      />

      {/* schema_migrations: one block per migration applied */}
      {[0, 1, 2, 3].map((row) => (
        <Block
          key={`ledger-${row}`}
          position={row < ledgerRows ? [stepX(row), 0.1, 2.2] : [stepX(row), HIDDEN_Y, 2.2]}
          size={[0.5, 0.2, 0.5]}
          color={STEP_COLORS[row] ?? palette.slate}
          highlighted={highlight.has('ledger')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The customers table, as column slabs: id, name, email, then loyalty_points, then full_name */}
      {[0, 1, 2, 3, 4].map((column) => {
        const shown = column < 3 || (column === 3 && newColumn) || (column === 4 && expanded);
        const fading = column === 1 && expanded;
        let color = '#ffffff';
        if (column === 3) color = palette.yellow;
        if (column === 4) color = palette.teal;
        const x = 1.6 + column * 0.85;
        return (
          <Block
            key={`column-${column}`}
            position={shown ? [x, fading ? 0.05 : 0.1, 0] : [x, HIDDEN_Y, 0]}
            size={[0.75, fading ? 0.1 : 0.2, 2.4]}
            color={color}
            opacity={fading ? 0.3 : 1}
            highlighted={(highlight.has('new-column') && column >= 3) || (highlight.has('old-column') && column === 1)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* An old till, still running the old code */}
      <Block
        position={tillOn ? [2.9, 0.35, 2.3] : [2.9, HIDDEN_Y, 2.3]}
        size={[0.9, 0.7, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
