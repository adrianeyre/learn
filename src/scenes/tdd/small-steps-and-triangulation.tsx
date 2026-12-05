import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './small-steps-and-triangulation.meta';

/**
 * Test-Driven Development · Small Steps & Triangulation — a stream with a bank
 * on each side, crossed on stepping stones where each stone is a test. The
 * first stone is a see-through fake; a second stone beside it turns it solid
 * and lays a path through both (triangulation). Then the walker takes one long
 * stride where the way is obvious, and finally every stone is in place.
 */

const STONE_X = [-2.6, -1.3, 0, 1.3, 2.6] as const;
const STONE_Y = 0.15;
const BANK_X = 4.6;
const NEAR_BANK: Vec3 = [-BANK_X, 0.95, 0];
const FAR_BANK: Vec3 = [BANK_X, 0.95, 0];

function onStone(i: number): Vec3 {
  return [STONE_X[i]!, 0.75, 0];
}

/** Which stones are in the stream at each Step. */
const STONES: Record<string, readonly number[]> = {
  'why-small-steps': [0, 1, 2, 3, 4],
  'a-test-list': [],
  'fake-it': [0],
  triangulate: [0, 1],
  'obvious-implementation': [0, 1, 4],
  'changing-gear': [0, 1, 2, 3, 4],
};

const WALKER: Record<string, Vec3> = {
  'why-small-steps': onStone(0),
  'fake-it': onStone(0),
  triangulate: onStone(1),
  'obvious-implementation': onStone(4),
  'changing-gear': FAR_BANK,
};

const LIST_STEPS = new Set(['a-test-list', 'fake-it', 'triangulate', 'obvious-implementation', 'changing-gear']);

function stoneColour(i: number, stepId: string | null): string {
  if (stepId === 'why-small-steps') return palette.slate;
  if (i === 0) return palette.orange;
  if (i === 1) return palette.violet;
  return palette.slate;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const stones = (stepId !== null ? STONES[stepId] : undefined) ?? [];
  const walkerAt = (stepId !== null ? WALKER[stepId] : undefined) ?? NEAR_BANK;
  const faking = stepId === 'fake-it';
  const pathShown = stepId === 'triangulate';
  const listShown = stepId !== null && LIST_STEPS.has(stepId);

  return (
    <>
      <Lights />
      <Floor />

      {/* The stream and its two banks */}
      <Block position={[0, 0.03, 0]} size={[6.2, 0.06, 3.2]} color={palette.teal} reducedMotion={reducedMotion} />
      <Block position={[-BANK_X, 0.25, 0]} size={[3, 0.5, 3.2]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={[BANK_X, 0.25, 0]} size={[3, 0.5, 3.2]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The stepping stones: each one a test */}
      {stones.map((i) => (
        <Block
          key={`stone-${i}`}
          position={[STONE_X[i]!, STONE_Y, 0]}
          size={[0.8, 0.3, 0.8]}
          color={stoneColour(i, stepId)}
          highlighted={
            highlight.has('stones') ||
            (i === 0 && highlight.has('fake-stone')) ||
            (i === 1 && highlight.has('second-stone'))
          }
          reducedMotion={reducedMotion}
          opacity={faking && i === 0 ? 0.45 : 1}
        />
      ))}

      {/* Two stones pin down a path: the general rule, running on across the stream */}
      {pathShown ? (
        <Block
          position={[0, 0.34, 0]}
          size={[6.4, 0.04, 0.14]}
          color={palette.yellow}
          highlighted={highlight.has('path')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The test list on the near bank */}
      {listShown ? (
        <>
          <Block
            position={[-4.6, 1.5, -0.9]}
            size={[1.4, 1.9, 0.12]}
            color={palette.yellow}
            highlighted={highlight.has('list')}
            reducedMotion={reducedMotion}
          />
          {[0, 1, 2, 3].map((line) => (
            <Block
              key={`line-${line}`}
              position={[-4.6, 2.1 - line * 0.4, -0.82]}
              size={[1, 0.14, 0.05]}
              color={palette.slate}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}

      {/* The walker */}
      <Block
        position={walkerAt}
        size={[0.4, 0.9, 0.4]}
        color={palette.pink}
        highlighted={highlight.has('walker')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
