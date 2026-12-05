import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './agreeing-why-and-what-done-means.meta';

/**
 * Planning & Delivering Work · Agreeing Why and What "Done" Means — the iron triangle lying on the floor: scope
 * (teal), time (yellow) and cost (orange) at the corners, joined by lines of beads, with quality (violet) in the
 * middle. A pink goal post stands to the left. In-scope items land on the scope corner and out-of-scope items sit
 * outside; a row of done checks rises by the goal. When the cake display is added to scope with time and cost
 * fixed, quality sinks.
 */

const HIDDEN_Y = -0.8;
const CORNER: Vec3 = [0.9, 0.6, 0.9];
const CORNER_TOP = CORNER[1];
const ITEM: Vec3 = [0.25, 0.25, 0.25];
const BEAD: Vec3 = [0.16, 0.16, 0.16];
const BEADS_PER_EDGE = 5;

const SCOPE: Vec3 = [0, CORNER[1] / 2, -1.6];
const TIME: Vec3 = [-2.2, CORNER[1] / 2, 1.4];
const COST: Vec3 = [2.2, CORNER[1] / 2, 1.4];

const QUALITY: Vec3 = [0.7, 0.7, 0.7];
const QUALITY_X = 0;
const QUALITY_Z = (SCOPE[2] + TIME[2] + COST[2]) / 3;

const GOAL_X = -4;
const GOAL_Z = -1.2;
const GOAL_POST: Vec3 = [0.25, 2.2, 0.25];

/** Steps, in order, so later Steps keep what earlier ones added. */
const ORDER = ['write-the-goal', 'in-and-out-of-scope', 'what-done-looks-like', 'the-iron-triangle', 'trading-off'];
const reached = (stepId: string | null, step: string) =>
  stepId !== null && ORDER.indexOf(stepId) >= ORDER.indexOf(step);

/** Beads evenly spaced between two corners, not counting the corners themselves. */
function beadsBetween(a: Vec3, b: Vec3): Vec3[] {
  return Array.from({ length: BEADS_PER_EDGE }, (_, i) => {
    const t = (i + 1) / (BEADS_PER_EDGE + 1);
    return [a[0] + (b[0] - a[0]) * t, BEAD[1] / 2, a[2] + (b[2] - a[2]) * t] as Vec3;
  });
}

const EDGES: Vec3[] = [...beadsBetween(SCOPE, TIME), ...beadsBetween(TIME, COST), ...beadsBetween(COST, SCOPE)];

/** In scope: the counter, the till and the menu board, on top of the scope corner. */
const IN_SCOPE_X = [-0.3, 0, 0.3];
/** Out of scope, outside the triangle: the new floor and the cake display. */
const OUT_FLOOR: Vec3 = [3.6, ITEM[1] / 2, -2.2];
const OUT_CAKE: Vec3 = [4.1, ITEM[1] / 2, -2.2];
const CAKE_ON_SCOPE: Vec3 = [0, CORNER_TOP + ITEM[1] * 1.5, SCOPE[2]];

/** The done list: four checks in a row beside the goal post. */
const DONE_Z = [0, 0.5, 1, 1.5];
const CHECK: Vec3 = [0.3, 0.3, 0.3];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const scoped = reached(stepId, 'in-and-out-of-scope');
  const done = reached(stepId, 'what-done-looks-like');
  const traded = stepId === 'trading-off';

  const cakePosition: Vec3 = traded ? CAKE_ON_SCOPE : scoped ? OUT_CAKE : [OUT_CAKE[0], HIDDEN_Y, OUT_CAKE[2]];
  const qualityY = traded ? QUALITY[1] / 2 - 0.45 : QUALITY[1] / 2;

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The three corners */}
      <Block
        position={SCOPE}
        size={CORNER}
        color={palette.teal}
        highlighted={highlight.has('scope')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={TIME}
        size={CORNER}
        color={palette.yellow}
        highlighted={highlight.has('time')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={COST}
        size={CORNER}
        color={palette.orange}
        highlighted={highlight.has('cost')}
        reducedMotion={reducedMotion}
      />

      {/* The edges that tie the corners together */}
      {EDGES.map((position, i) => (
        <Block
          key={`edge-${i}`}
          position={position}
          size={BEAD}
          color={palette.slate}
          highlighted={highlight.has('edges')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Quality, in the middle */}
      <Block
        position={[QUALITY_X, qualityY, QUALITY_Z]}
        size={QUALITY}
        color={palette.violet}
        highlighted={highlight.has('quality')}
        reducedMotion={reducedMotion}
      />

      {/* The goal: a post with a flag */}
      <Block
        position={[GOAL_X, GOAL_POST[1] / 2, GOAL_Z]}
        size={GOAL_POST}
        color={palette.pink}
        highlighted={highlight.has('goal')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[GOAL_X + 0.42, GOAL_POST[1] - 0.25, GOAL_Z]}
        size={[0.6, 0.4, 0.08]}
        color={palette.pink}
        highlighted={highlight.has('goal')}
        reducedMotion={reducedMotion}
      />

      {/* In scope, on the scope corner */}
      {IN_SCOPE_X.map((x, i) => (
        <Block
          key={`in-${i}`}
          position={[x, scoped ? CORNER_TOP + ITEM[1] / 2 : HIDDEN_Y, SCOPE[2]]}
          size={ITEM}
          color={palette.teal}
          highlighted={scoped && highlight.has('in-scope')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Out of scope: the new floor, and the cake display (which moves in when traded) */}
      <Block
        position={scoped ? OUT_FLOOR : [OUT_FLOOR[0], HIDDEN_Y, OUT_FLOOR[2]]}
        size={ITEM}
        color={palette.slate}
        highlighted={scoped && highlight.has('out-of-scope')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={cakePosition}
        size={ITEM}
        color={palette.yellow}
        highlighted={scoped && (highlight.has('out-of-scope') || highlight.has('cake-display'))}
        reducedMotion={reducedMotion}
      />

      {/* What done looks like: a row of checks by the goal */}
      {DONE_Z.map((z, i) => (
        <Block
          key={`done-${i}`}
          position={[GOAL_X + 0.6, done ? CHECK[1] / 2 : HIDDEN_Y, z]}
          size={CHECK}
          color={palette.teal}
          highlighted={done && highlight.has('done')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
