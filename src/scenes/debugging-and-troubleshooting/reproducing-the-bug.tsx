import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './reproducing-the-bug.meta';

/**
 * Debugging & Troubleshooting · Reproducing the Bug — Alex's bug report as a tall stack of paper, with its details
 * around it as small tags (the phone, the app, the friends and the typed-in card) and a week of orders as five day
 * blocks in front. Step by step the noise falls away, the week shrinks to Wednesday, then to order 1611, and the
 * stack shrinks into three short bars: the three-line repro, pink while it fails and teal once the fix is in.
 */

const HIDDEN_Y = -2;
const STEPS = [
  'why-reproduce',
  'reproduce-as-reported',
  'facts-from-noise',
  'shrink-it',
  'minimal-repro',
  'failing-test',
  'when-it-wont-reproduce',
] as const;

// How far through the Lesson a shot is: -1 before the first Step.
function stage(stepId: string | null): number {
  return STEPS.indexOf(stepId as (typeof STEPS)[number]);
}

interface Tag {
  id: string;
  position: [number, number, number];
  noise: boolean;
}

const TAGS: readonly Tag[] = [
  { id: 'phone', position: [-1.6, 0.25, -0.6], noise: true },
  { id: 'app', position: [1.6, 0.25, -0.6], noise: true },
  { id: 'friends', position: [-1.6, 0.25, 0.6], noise: true },
  { id: 'typed-in', position: [1.6, 0.25, 0.6], noise: false },
];

const DAYS = [-2, -1, 0, 1, 2]; // Monday to Friday, left to right; 0 is Wednesday.

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stage(stepId);
  const shrunk = at >= 3; // from shrink-it on
  const repro = at >= 4; // the three lines exist
  const passing = at >= 5;
  const computers = at >= 6;
  // The report stack gets shorter as the repro gets smaller, and is gone once the three lines take its place.
  const reportHeight = repro ? 0 : shrunk ? 1.2 : 2.6;

  return (
    <>
      <Lights />
      <Floor size={12} />

      {/* Alex's report: a tall stack of paper */}
      <Block
        position={reportHeight > 0 ? [0, reportHeight / 2, -0.4] : [0, HIDDEN_Y, -0.4]}
        size={[1.1, Math.max(reportHeight, 0.2), 0.9]}
        color={palette.floor}
        highlighted={highlight.has('report')}
        reducedMotion={reducedMotion}
      />

      {/* The details around it: noise drops away at facts-from-noise; the typed-in card stays until it's the repro */}
      {TAGS.map((tag) => {
        const gone = (tag.noise && at >= 2) || repro;
        return (
          <Block
            key={tag.id}
            position={gone ? [tag.position[0], HIDDEN_Y, tag.position[2]] : tag.position}
            size={[0.6, 0.5, 0.6]}
            color={tag.noise ? palette.slate : palette.yellow}
            highlighted={highlight.has(tag.id)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The week: five day blocks; only Wednesday is left once the repro shrinks */}
      {DAYS.map((x) => {
        const wednesday = x === 0;
        const shown = at >= 0 && !repro && (!shrunk || wednesday);
        return (
          <Block
            key={`day-${x}`}
            position={shown ? [x * 0.9, 0.2, 2] : [x * 0.9, HIDDEN_Y, 2]}
            size={[0.75, 0.4, 0.75]}
            color={wednesday && shrunk ? palette.orange : palette.violet}
            highlighted={highlight.has('days') || (wednesday && highlight.has('wednesday'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Order 1611, the one order the week shrinks to */}
      <Block
        position={shrunk && !repro ? [0, 0.65, 2] : [0, HIDDEN_Y, 2]}
        size={[0.45, 0.3, 0.45]}
        color={palette.pink}
        highlighted={highlight.has('order')}
        reducedMotion={reducedMotion}
      />

      {/* The three-line repro, then the test: pink while it fails, teal once the fix is in */}
      {[0, 1, 2].map((line) => (
        <Block
          key={`line-${line}`}
          position={repro ? [computers ? -1.6 : 0, 1.3 - line * 0.4, 0.6] : [0, HIDDEN_Y, 0.6]}
          size={[1.6 - line * 0.2, 0.25, 0.25]}
          color={passing ? palette.teal : palette.pink}
          highlighted={highlight.has('test')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The regression test, kept in the test suite */}
      <Block
        position={passing ? [computers ? -0.3 : 1.3, 0.25, 0.6] : [1.3, HIDDEN_Y, 0.6]}
        size={[0.5, 0.5, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('test')}
        reducedMotion={reducedMotion}
      />

      {/* Two computers, yours and the reporter's, for a bug that won't reproduce */}
      {[1.2, 2.8].map((x) => (
        <Block
          key={`computer-${x}`}
          position={computers ? [x, 0.5, 0] : [x, HIDDEN_Y, 0]}
          size={[1, 1, 0.8]}
          color={x < 2 ? palette.violet : palette.orange}
          highlighted={highlight.has('computers')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
