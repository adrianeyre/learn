import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './naming-tests-and-arrange-act-assert.meta';

/**
 * Test-Driven Development · Naming Tests & Arrange-Act-Assert — a counter with
 * three trays (Arrange, Act, Assert) and a name sign above it. First the sign is
 * blank and three cups are jumbled on one tray; then the sign names one
 * behaviour, the extra cups move to counters of their own, and one cup passes
 * along the trays until a red light shows the named test has failed.
 */

const TRAY_X = [-2.4, 0, 2.4] as const;
const TRAY_Y = 1.05;
const CUP_Y = TRAY_Y + 0.4;
const CLUTTER_STEPS = new Set(['names-that-say-nothing', 'name-the-behaviour']);
const RED = '#e5484d';

/** Where the one cup sits on each Step: tray 0 (Arrange), 1 (Act) or 2 (Assert). */
const CUP_TRAY: Record<string, number> = {
  'names-that-say-nothing': 1,
  'name-the-behaviour': 1,
  'arrange-act-assert': 1,
  'names-that-tell-you': 2,
};

function onTray(i: number, dx = 0, dy = 0): Vec3 {
  return [TRAY_X[i]! + dx, CUP_Y + dy, 0];
}

/** The small counters at the back, one per extra behaviour. */
function backCounter(i: number): Vec3 {
  return [i === 0 ? -1.8 : 1.8, 0.4, -3];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const blankSign = stepId === 'names-that-say-nothing';
  const cluttered = stepId !== null && CLUTTER_STEPS.has(stepId);
  const failed = stepId === 'names-that-tell-you';
  const split = !cluttered;
  const cupAt = onTray(stepId !== null ? (CUP_TRAY[stepId] ?? 0) : 0);

  // The two extra cups: piled on the middle tray, then each on a back counter of its own.
  const extraCups: Vec3[] = split
    ? [
        [backCounter(0)[0], 1.15, -3],
        [backCounter(1)[0], 1.15, -3],
      ]
    : [onTray(1, -0.45, -0.05), onTray(1, 0.25, 0.75)];

  return (
    <>
      <Lights />
      <Floor />

      {/* The counter */}
      <Block
        position={[0, 0.45, 0]}
        size={[8, 0.9, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('counter')}
        reducedMotion={reducedMotion}
      />

      {/* The three trays: Arrange, Act and Assert, with a gap between each */}
      {(['arrange', 'act', 'assert'] as const).map((id, i) => (
        <Block
          key={id}
          position={[TRAY_X[i]!, TRAY_Y, 0]}
          size={[1.9, 0.12, 1.3]}
          color={[palette.orange, palette.teal, palette.violet][i]!}
          highlighted={highlight.has(id) || (cluttered && i === 1 && highlight.has('clutter'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The name sign above the counter: blank grey, then a named behaviour in yellow */}
      <Block
        position={[0, 3.1, -0.6]}
        size={[4.6, 0.8, 0.12]}
        color={blankSign ? palette.slate : palette.yellow}
        highlighted={highlight.has('sign')}
        reducedMotion={reducedMotion}
      />
      {[-1.6, 1.6].map((x) => (
        <Block
          key={`post-${x}`}
          position={[x, 2.15, -0.6]}
          size={[0.08, 1.1, 0.08]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The one cup the test is about */}
      <Block
        position={cupAt}
        size={[0.5, 0.7, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('cup') || (cluttered && highlight.has('clutter'))}
        reducedMotion={reducedMotion}
      />

      {/* The extra cups: jumbled acts and asserts, then each its own test */}
      {extraCups.map((position, i) => (
        <Block
          key={`extra-${i}`}
          position={position}
          size={[0.5, 0.7, 0.5]}
          color={palette.pink}
          highlighted={highlight.has('other-tests') || (cluttered && highlight.has('clutter'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The back counters, one per extra behaviour */}
      {split
        ? [0, 1].map((i) => (
            <Block
              key={`back-${i}`}
              position={backCounter(i)}
              size={[2.4, 0.8, 1.2]}
              color={palette.slate}
              highlighted={highlight.has('other-tests')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The red light: the test has failed */}
      {failed ? (
        <Block
          position={[3.9, 1.3, 0]}
          size={[0.4, 0.4, 0.4]}
          color={RED}
          highlighted={highlight.has('failed')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
