import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './estimating-honestly.meta';

/**
 * Planning & Delivering Work · Estimating Honestly — the cone of uncertainty as five teal bars along a timeline,
 * each shorter than the last: the range of possible estimates narrows as the project goes on. On the second bar,
 * a range (plates at each end), then a three-point estimate (optimistic, most likely, pessimistic and expected
 * markers). The expected marker drops to the optimistic end for the planning fallacy, then rises back up as
 * questions counter it, while the later, narrower bars glow.
 */

const CENTRE_Y = 2;
const BAR_W = 0.6;
const MARKER: Vec3 = [0.3, 0.16, 0.3];

/** The bar the range and the three-point estimate sit on: after the till move is broken down. */
const RANGE = { x: -2, height: 2.2 };

/** The five bars, left to right: first idea, broken down, after the survey, counter in, done. */
const BARS: { x: number; height: number }[] = [
  { x: -4, height: 3.2 },
  RANGE,
  { x: 0, height: 1.4 },
  { x: 2, height: 0.8 },
  { x: 4, height: 0.3 },
];

const RANGE_BOTTOM = CENTRE_Y - RANGE.height / 2;
const RANGE_TOP = CENTRE_Y + RANGE.height / 2;

/** Height on the range bar for a number of hours, where the bar runs from 2 hours (bottom) to 10 (top). */
const hoursY = (hours: number) => RANGE_BOTTOM + ((hours - 2) / 8) * RANGE.height;
const EXPECTED_HOURS = (2 + 4 * 4 + 10) / 6;

const MARKER_X = RANGE.x + 0.55;

/** Steps, in order, so later Steps keep what earlier ones added. */
const ORDER = [
  'the-cone-of-uncertainty',
  'give-a-range',
  'three-point-estimates',
  'the-planning-fallacy',
  'questions-that-counter-it',
];
const reached = (stepId: string | null, step: string) =>
  stepId !== null && ORDER.indexOf(stepId) >= ORDER.indexOf(step);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const cone = reached(stepId, 'the-cone-of-uncertainty');
  const range = reached(stepId, 'give-a-range');
  const points = reached(stepId, 'three-point-estimates');
  const fallacy = stepId === 'the-planning-fallacy';

  const hidden = (height: number) => -height / 2 - 0.1;
  const expectedY = fallacy ? RANGE_BOTTOM : hoursY(EXPECTED_HOURS);

  return (
    <>
      <Lights />
      <Floor size={14} />

      {/* The project's timeline, from the first idea (left) to done (right) */}
      <Block position={[0, 0.04, 1]} size={[10, 0.08, 0.12]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The cone: each bar's height is the range of possible estimates */}
      {BARS.map((bar, i) => (
        <Block
          key={`bar-${i}`}
          position={[bar.x, cone ? CENTRE_Y : hidden(bar.height), 0]}
          size={[BAR_W, bar.height, BAR_W]}
          color={palette.teal}
          highlighted={
            cone &&
            (highlight.has('cone') || (i === 1 && highlight.has('range')) || (i >= 2 && highlight.has('later-bars')))
          }
          reducedMotion={reducedMotion}
          opacity={i === 1 && points ? 0.55 : 1}
        />
      ))}

      {/* The two ends of the range on the second bar */}
      {[RANGE_BOTTOM, RANGE_TOP].map((y, i) => (
        <Block
          key={`end-${i}`}
          position={[RANGE.x, range ? y : -0.4, 0]}
          size={[0.9, 0.06, 0.9]}
          color={palette.violet}
          highlighted={range && highlight.has('range-ends')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Three-point estimate: optimistic, most likely and pessimistic */}
      <Block
        position={[MARKER_X, points ? hoursY(2) : -0.4, 0]}
        size={MARKER}
        color={palette.yellow}
        highlighted={points && highlight.has('optimistic')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[MARKER_X, points ? hoursY(4) : -0.4, 0]}
        size={MARKER}
        color={palette.violet}
        highlighted={points && highlight.has('most-likely')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[MARKER_X, points ? hoursY(10) : -0.4, 0]}
        size={MARKER}
        color={palette.orange}
        highlighted={points && highlight.has('pessimistic')}
        reducedMotion={reducedMotion}
      />

      {/* The expected estimate, which drops to the hopeful end for the planning fallacy */}
      <Block
        position={[MARKER_X + 0.45, points ? expectedY : -0.4, 0]}
        size={[0.36, 0.22, 0.36]}
        color={palette.pink}
        highlighted={points && (highlight.has('expected') || highlight.has('hopeful'))}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
