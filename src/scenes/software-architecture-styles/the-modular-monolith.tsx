import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './the-modular-monolith.meta';

/**
 * Software Architecture Styles · The Modular Monolith — the café as one slab (one process). Nine blocks, three per
 * part of the café, start stacked as four mixed-up floors (layers), then stand up as three towers: Ordering, Loyalty
 * and Supplies. Yellow doors (public interfaces) appear on each tower, with calls running from Ordering to the
 * others' doors. A pink rod pushes straight into Loyalty's store; then walls rise between the towers and the rod
 * stops at the wall. Last, Loyalty lifts a little off the slab: it could be split out later.
 */

const SLAB_TOP = 0.3;
const BOX: Vec3 = [1.6, 0.7, 1.6];
const STORE_Y = SLAB_TOP + 0.38;
const ROW_Y = [STORE_Y, SLAB_TOP + 1.13, SLAB_TOP + 1.88]; // store, service, http
const ORDERING_X = -3.2;
const LOYALTY_X = 0;
const SUPPLIES_X = 3.2;
const LIFT = 0.6;
const DOOR_Z = 0.88;
const ROD = 0.08;
const WALL_X = [-1.6, 1.6];
const LEFT_WALL_X = -1.6;
const HIDDEN = -1.6;

interface Module {
  id: 'ordering' | 'loyalty' | 'supplies';
  color: string;
  /** Where its blocks stand as part of a layer, and as a tower of its own. */
  layeredX: number;
  towerX: number;
}
const MODULES: Module[] = [
  { id: 'ordering', color: palette.orange, layeredX: -1.64, towerX: ORDERING_X },
  { id: 'loyalty', color: palette.violet, layeredX: 0, towerX: LOYALTY_X },
  { id: 'supplies', color: palette.teal, layeredX: 1.64, towerX: SUPPLIES_X },
];

const LAYERED = new Set<string | null>([null]);
const DOORS = new Set([
  'public-interfaces',
  'split-into-modules',
  'contracts-with-import-linter',
  'keep-the-option-to-split',
]);
const FORBIDDEN = new Set(['a-rule-nobody-checks', 'contracts-with-import-linter']);
const WALLS = new Set(['contracts-with-import-linter', 'keep-the-option-to-split']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const layered = LAYERED.has(stepId);
  const doorsUp = stepId !== null && DOORS.has(stepId);
  const forbidden = stepId !== null && FORBIDDEN.has(stepId);
  const walls = stepId !== null && WALLS.has(stepId);
  const loyaltyLift = stepId === 'keep-the-option-to-split' ? LIFT : 0;
  const lift = (m: Module) => (m.id === 'loyalty' ? loyaltyLift : 0);

  // The forbidden import: from Ordering's side into Loyalty's store, or stopped short at the wall.
  const rodEnd = walls ? LEFT_WALL_X - 0.08 : LOYALTY_X - 0.4;
  const rodStart = ORDERING_X + BOX[0] / 2;
  const rodY = SLAB_TOP + 0.75;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* One slab: one program, run as one process */}
      <Block
        position={[0, SLAB_TOP / 2, 0]}
        size={[10, SLAB_TOP, 3.2]}
        color={palette.slate}
        highlighted={highlight.has('process')}
        reducedMotion={reducedMotion}
      />

      {/* Nine blocks: three per part of the café, as layers (rows) or as modules (towers) */}
      {MODULES.flatMap((m) =>
        ROW_Y.map((y, row) => (
          <Block
            key={`${m.id}-${row}`}
            position={layered ? [m.layeredX, y, 0] : [m.towerX, y + lift(m), 0]}
            size={BOX}
            color={m.color}
            highlighted={
              highlight.has('modules') || highlight.has(m.id) || (row === 0 && highlight.has(`${m.id}-store`))
            }
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* A yellow door on each module: its public interface */}
      {MODULES.map((m) => (
        <Block
          key={`door-${m.id}`}
          position={doorsUp ? [m.towerX, STORE_Y + lift(m), DOOR_Z] : [m.towerX, HIDDEN, DOOR_Z]}
          size={[0.6, 0.62, 0.14]}
          color={palette.yellow}
          highlighted={highlight.has('doors')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Ordering's calls, running along the front to Loyalty's and Supplies' doors */}
      <Block
        position={doorsUp ? [(ORDERING_X + LOYALTY_X) / 2, SLAB_TOP + 0.12, 1.1] : [-1.6, HIDDEN, 1.1]}
        size={[LOYALTY_X - ORDERING_X, ROD, ROD]}
        color={palette.yellow}
        highlighted={highlight.has('calls')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={doorsUp ? [0, SLAB_TOP + 0.12, 1.35] : [0, HIDDEN, 1.35]}
        size={[SUPPLIES_X - ORDERING_X, ROD, ROD]}
        color={palette.yellow}
        highlighted={highlight.has('calls')}
        reducedMotion={reducedMotion}
      />

      {/* The forbidden import: a pink rod from Ordering towards Loyalty's store */}
      <Block
        position={forbidden ? [(rodStart + rodEnd) / 2, rodY, 0] : [-1.6, HIDDEN, 0]}
        size={[rodEnd - rodStart, ROD * 1.6, ROD * 1.6]}
        color={palette.pink}
        highlighted={highlight.has('forbidden')}
        reducedMotion={reducedMotion}
      />

      {/* Walls between the modules: the contracts that import-linter checks */}
      {WALL_X.map((x) => (
        <Block
          key={`wall-${x}`}
          position={walls ? [x, SLAB_TOP + 1.2, 0] : [x, HIDDEN - 1, 0]}
          size={[0.12, 2.4, 2]}
          color={palette.slate}
          opacity={0.55}
          highlighted={highlight.has('walls')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
