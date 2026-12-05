import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './test-driving-a-bug-fix.meta';

/**
 * Test-Driven Development · Test-Driving a Bug Fix — a bug crawls on the loyalty card while the test
 * light stays green. A glass (the new test) comes down over it and the light turns red; then the bug
 * is let go off the card, the light turns green, and the empty glass stays as a regression test.
 */

const BUG_ON_CARD: Vec3 = [0, 0, 0];
const BUG_RELEASED: Vec3 = [4.6, -0.2, 1.6];
const GLASS_DOWN: Vec3 = [0, 0.66, 0];
const GLASS_UP: Vec3 = [0, 4.2, 0];

const CAUGHT = new Set(['reproduce-it-first', 'fail-for-the-reported-reason']);
const GLASS_ON_CARD = new Set([
  'reproduce-it-first',
  'fail-for-the-reported-reason',
  'the-smallest-fix',
  'why-did-the-tests-miss-it',
]);
const RELEASED = new Set(['the-smallest-fix', 'why-did-the-tests-miss-it']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const glassDown = stepId !== null && GLASS_ON_CARD.has(stepId);
  const released = stepId !== null && RELEASED.has(stepId);
  const red = stepId === 'fail-for-the-reported-reason';
  // Before the glass comes down, the bug wanders a little to one side of the card.
  const bugBase: Vec3 = released ? BUG_RELEASED : stepId !== null && CAUGHT.has(stepId) ? BUG_ON_CARD : [0.4, 0, 0.3];
  const at = (dx: number, dy: number, dz: number): Vec3 => [bugBase[0] + dx, bugBase[1] + dy, bugBase[2] + dz];

  return (
    <>
      <Lights />
      <Floor />

      {/* The loyalty card: a wide purple board on the floor */}
      <Block
        position={[0, 0.1, 0]}
        size={[4.4, 0.2, 2.8]}
        color={palette.violet}
        highlighted={highlight.has('card')}
        reducedMotion={reducedMotion}
      />

      {/* Bug 42's report: a yellow sheet beside the card */}
      <Block
        position={[2.9, 0.04, -0.6]}
        size={[1, 0.04, 1.3]}
        color={palette.yellow}
        highlighted={highlight.has('report')}
        reducedMotion={reducedMotion}
      />
      {[0.35, 0.1, -0.15].map((dz) => (
        <Block
          key={`line-${dz}`}
          position={[2.9, 0.08, -0.6 - dz]}
          size={[0.7, 0.02, 0.08]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The bug: a dark body, a head and six legs */}
      <Block
        position={at(0, 0.38, 0)}
        size={[0.5, 0.28, 0.7]}
        color="#2a2140"
        highlighted={highlight.has('bug')}
        reducedMotion={reducedMotion}
      />
      <Block position={at(0, 0.36, 0.45)} size={[0.3, 0.22, 0.22]} color="#2a2140" reducedMotion={reducedMotion} />
      {[-0.22, 0, 0.22].flatMap((dz) =>
        [-1, 1].map((side) => (
          <Block
            key={`leg-${dz}-${side}`}
            position={at(side * 0.36, 0.26, dz)}
            size={[0.26, 0.05, 0.05]}
            color="#2a2140"
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The glass: the test that reproduces the bug, and then guards against it */}
      <Block
        position={glassDown ? GLASS_DOWN : GLASS_UP}
        size={[1.3, 0.9, 1.5]}
        color="#dff4ff"
        opacity={0.3}
        highlighted={highlight.has('glass')}
        reducedMotion={reducedMotion}
      />

      {/* The test light on a post beside the card */}
      <Block position={[-3, 0.6, -1]} size={[0.14, 1.2, 0.14]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[-3, 1.4, -1]}
        size={[0.5, 0.5, 0.5]}
        color={red ? palette.pink : palette.teal}
        highlighted={highlight.has('light')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
