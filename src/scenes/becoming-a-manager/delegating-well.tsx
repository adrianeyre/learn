import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './delegating-well.meta';

/**
 * Becoming a Manager · Delegating Well — a ladder of five delegation levels. The stock order (teal) leaves your
 * hands, lands on the bottom rung and climbs as trust grows, with agreed check-ins beside the ladder. At the top, a
 * see-through copy on the bottom rung shows where it would fall back to if you took it back.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const YOU: Vec3 = [-2.8, 0.75, 0];
const TOMASZ: Vec3 = [2.8, 0.75, 0];
const TASK: Vec3 = [0.5, 0.5, 0.5];
const RUNG: Vec3 = [2.04, 0.12, 0.5];
const RAIL: Vec3 = [0.16, 3.9, 0.16];
const CHECK_IN: Vec3 = [0.3, 0.3, 0.3];

/** Heights of the five rungs, level 1 at the bottom to level 5 at the top. */
const RUNG_Y: readonly number[] = [0.5, 1.2, 1.9, 2.6, 3.3];

/** The height of a rung (0-based). */
function rungY(rung: number): number {
  return RUNG_Y[rung] ?? 0;
}

/** Where the task sits on a rung (0-based). */
function onRung(rung: number): Vec3 {
  return [0, rungY(rung) + RUNG[1] / 2 + TASK[1] / 2, 0];
}

/** Beside you, before it's handed over. */
const TASK_WITH_YOU: Vec3 = [-2.0, 0.25, 0.7];
/** Your 1:1s: the manager's work that stays with you. */
const ONE_TO_ONES: Vec3 = [-2.0, 0.2, -0.7];

const HIDDEN_Y = -0.5;

/** The rung the stock order sits on in each Step, or null when it's still with you. */
function rungFor(stepId: string | null): number | null {
  switch (stepId) {
    case 'what-to-hand-off':
    case 'levels-of-delegation':
      return 0;
    case 'choosing-a-level':
      return 2;
    case 'agree-outcome-and-check-ins':
      return 3;
    case 'dont-take-it-back':
      return 4;
    default:
      return null;
  }
}

/** The two check-in blocks beside the ladder: the rung each sits beside, or null when hidden. */
function checkInsFor(stepId: string | null): [number | null, number | null] {
  switch (stepId) {
    case 'agree-outcome-and-check-ins':
      return [2, 3];
    case 'dont-take-it-back':
      return [null, 4];
    default:
      return [null, null];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const rung = rungFor(stepId);
  const checkIns = checkInsFor(stepId);
  const atTop = stepId === 'dont-take-it-back';

  return (
    <>
      <Lights />
      <Floor size={12} />

      {/* The ladder: two rails and five rungs, one per level of delegation */}
      {[-1.1, 1.1].map((x) => (
        <Block
          key={`rail-${x}`}
          position={[x, RAIL[1] / 2, 0]}
          size={RAIL}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}
      {RUNG_Y.map((y, i) => (
        <Block
          key={`rung-${i}`}
          position={[0, y, 0]}
          size={RUNG}
          color={palette.yellow}
          highlighted={highlight.has('rungs') || (rung === i && highlight.has('task'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You, with the 1:1s that stay yours */}
      <Block position={YOU} size={PERSON} color={palette.violet} reducedMotion={reducedMotion} />
      <Block position={ONE_TO_ONES} size={[0.4, 0.4, 0.4]} color={palette.violet} reducedMotion={reducedMotion} />

      {/* Tomasz */}
      <Block
        position={TOMASZ}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('tomasz')}
        reducedMotion={reducedMotion}
      />

      {/* The stock order: with you at first, then climbing the ladder */}
      <Block
        position={rung === null ? TASK_WITH_YOU : onRung(rung)}
        size={TASK}
        color={palette.teal}
        highlighted={rung !== null && highlight.has('task')}
        reducedMotion={reducedMotion}
      />

      {/* Where it would fall back to if you took it back */}
      {atTop ? (
        <Block
          position={onRung(0)}
          size={TASK}
          color={palette.teal}
          opacity={0.35}
          highlighted={highlight.has('ghost')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* Check-ins agreed in advance, beside the ladder */}
      {checkIns.map((at, i) => (
        <Block
          key={`check-in-${i}`}
          position={[1.6, at === null ? HIDDEN_Y : rungY(at) + 0.1, 0.4]}
          size={CHECK_IN}
          color={palette.orange}
          highlighted={at !== null && highlight.has('check-ins')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
