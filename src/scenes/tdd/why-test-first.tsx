import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-test-first.meta';

/**
 * Test-Driven Development · Why Test First? — a developer on a tightrope between two
 * posts. First they slip with nothing underneath; then a safety net of four test tiles
 * hangs below the rope, with the failing 8-stamps test catching them. With the net woven
 * first, they walk across.
 */

const POST_X = 4;
const POST_HEIGHT = 3;
const ROPE_Y = POST_HEIGHT + 0.05;
const NET_Y = 1.2;
const TILE_X = [-2.7, -0.9, 0.9, 2.7] as const;
const FAILING_TILE = 2;

/** Where the developer's feet are in each Step: [x, y]. */
const FEET: Readonly<Record<string, readonly [number, number]>> = {
  'code-without-a-net': [0, 1.5],
  'a-net-of-tests': [TILE_X[FAILING_TILE], NET_Y + 0.05],
  'why-it-pays': [2.8, ROPE_Y + 0.05],
  'the-honest-costs': [-3.2, ROPE_Y + 0.05],
};
const START: readonly [number, number] = [-POST_X, POST_HEIGHT];

const NET_STEPS = new Set(['a-net-of-tests', 'test-first', 'why-it-pays', 'the-honest-costs']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const [feetX, feetY] = (stepId !== null ? FEET[stepId] : undefined) ?? START;
  const net = stepId !== null && NET_STEPS.has(stepId);
  const failing = stepId === 'a-net-of-tests';
  const weaving = stepId === 'the-honest-costs';
  const loneTest = stepId === 'what-is-a-test';

  const bodyAt: Vec3 = [feetX, feetY + 0.3, 0];
  const headAt: Vec3 = [feetX, feetY + 0.78, 0];

  return (
    <>
      <Lights />
      <Floor />

      {/* The two posts and the rope between them */}
      {[-POST_X, POST_X].map((x) => (
        <Block
          key={`post-${x}`}
          position={[x, POST_HEIGHT / 2, 0]}
          size={[0.5, POST_HEIGHT, 0.5]}
          color={palette.slate}
          highlighted={highlight.has('posts')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[0, ROPE_Y, 0]}
        size={[POST_X * 2, 0.08, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('rope')}
        reducedMotion={reducedMotion}
      />

      {/* The developer: a purple body and an orange head */}
      <Block
        position={bodyAt}
        size={[0.4, 0.6, 0.3]}
        color={palette.violet}
        highlighted={highlight.has('developer')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={headAt}
        size={[0.32, 0.32, 0.32]}
        color={palette.orange}
        highlighted={highlight.has('developer')}
        reducedMotion={reducedMotion}
      />

      {/* One automated test, lying on the floor */}
      {loneTest ? (
        <Block
          position={[-2.5, 0.06, 1.5]}
          size={[1.6, 0.1, 1.4]}
          color={palette.teal}
          highlighted={highlight.has('test')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The safety net: one tile per test. While it is being woven, the last tile waits on the floor. */}
      {net
        ? TILE_X.map((x, i) => {
            const waiting = weaving && i === TILE_X.length - 1;
            const isFailing = failing && i === FAILING_TILE;
            return (
              <Block
                key={`tile-${x}`}
                position={waiting ? [x, 0.06, 1.8] : [x, NET_Y, 0]}
                size={[1.6, 0.1, 1.4]}
                color={isFailing ? palette.pink : palette.teal}
                highlighted={
                  (highlight.has('net') && !waiting) ||
                  (highlight.has('failing-test') && isFailing) ||
                  (highlight.has('weaving') && waiting)
                }
                reducedMotion={reducedMotion}
              />
            );
          })
        : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
