import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './when-tdd-is-hard-and-what-to-do.meta';

/**
 * Test-Driven Development · When TDD Is Hard (and What to Do) — a tangled ball of sticks (the
 * old report) knotted to a sales file and a printer. A see-through box closes round it (the
 * characterisation test), then one pink thread is pulled free through a seam and wrapped in
 * yellow bands (unit tests). A faded spike stands to one side, made to be thrown away.
 */

const CENTRE: Vec3 = [0, 1.2, 0];

/** The tangle: thin sticks along each axis, offset so they cross and knot. Fixed, so every clip looks the same. */
const STICKS: { offset: Vec3; size: Vec3; grey: boolean }[] = [
  { offset: [0, 0.3, 0.2], size: [1.8, 0.1, 0.1], grey: false },
  { offset: [0.1, -0.2, -0.3], size: [1.6, 0.1, 0.1], grey: true },
  { offset: [-0.2, 0.05, 0.45], size: [1.4, 0.1, 0.1], grey: false },
  { offset: [0.3, 0, 0], size: [0.1, 1.6, 0.1], grey: false },
  { offset: [-0.35, 0.1, -0.2], size: [0.1, 1.4, 0.1], grey: true },
  { offset: [0.05, -0.1, 0.5], size: [0.1, 1.2, 0.1], grey: false },
  { offset: [-0.1, 0.4, 0], size: [0.1, 0.1, 1.6], grey: false },
  { offset: [0.4, -0.35, 0.1], size: [0.1, 0.1, 1.4], grey: true },
  { offset: [-0.45, -0.25, 0], size: [0.1, 0.1, 1.2], grey: false },
  { offset: [0, -0.5, -0.1], size: [1.2, 0.1, 0.1], grey: true },
  { offset: [0.2, 0.55, -0.35], size: [0.1, 0.1, 1], grey: false },
  { offset: [-0.5, 0.45, 0.3], size: [0.1, 0.9, 0.1], grey: true },
];

const CAGE_STEPS = new Set(['pin-it-down', 'find-a-seam', 'when-not-to-tdd', 'what-next']);
const PULLED_STEPS = new Set(['find-a-seam', 'when-not-to-tdd', 'what-next']);

function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const caged = stepId !== null && CAGE_STEPS.has(stepId);
  const pulled = stepId !== null && PULLED_STEPS.has(stepId);
  const spike = stepId === 'when-not-to-tdd';

  // The pink thread: knotted through the middle of the tangle, or pulled out to the right through the seam.
  const threadAt: Vec3 = pulled ? [2.7, 1.2, 0] : add(CENTRE, [0, 0.1, 0.1]);

  return (
    <>
      <Lights />
      <Floor />

      {/* The tangle: the old report */}
      {STICKS.map((stick, i) => (
        <Block
          key={`stick-${i}`}
          position={add(CENTRE, stick.offset)}
          size={stick.size}
          color={stick.grey ? palette.slate : palette.violet}
          highlighted={highlight.has('tangle')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* What the tangle is knotted to: the sales file it opens and the printer it prints to */}
      <Block
        position={[-1.6, 0.4, 0.6]}
        size={[0.6, 0.8, 0.12]}
        color={palette.slate}
        highlighted={highlight.has('file')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, 0.25, 1.6]}
        size={[0.8, 0.5, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('printer')}
        reducedMotion={reducedMotion}
      />

      {/* The characterisation test: a see-through box holding the tangle as it is today */}
      {caged ? (
        <Block
          position={CENTRE}
          size={[2.3, 2.3, 2.3]}
          color={palette.teal}
          opacity={0.22}
          highlighted={highlight.has('cage')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The thread: the sums, pulled free through the seam into summarise() */}
      <Block
        position={threadAt}
        size={[1.8, 0.14, 0.14]}
        color={palette.pink}
        highlighted={highlight.has('thread')}
        reducedMotion={reducedMotion}
      />

      {/* The unit tests wrapped around the pulled-out thread */}
      {pulled
        ? [-0.55, 0, 0.55].map((dx) => (
            <Block
              key={`band-${dx}`}
              position={[2.7 + dx, 1.2, 0]}
              size={[0.18, 0.4, 0.4]}
              color={palette.yellow}
              highlighted={highlight.has('unit-tests')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* A spike: a quick, untested sketch, faded because it gets thrown away */}
      {spike ? (
        <>
          <Block
            position={[-3, 0.6, 0]}
            size={[0.9, 0.1, 0.1]}
            color={palette.slate}
            opacity={0.45}
            highlighted={highlight.has('spike')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[-3, 0.6, 0]}
            size={[0.1, 0.9, 0.1]}
            color={palette.slate}
            opacity={0.45}
            highlighted={highlight.has('spike')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
