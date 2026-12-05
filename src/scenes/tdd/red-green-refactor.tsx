import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './red-green-refactor.meta';

/**
 * Test-Driven Development · Red, Green, Refactor — a traffic light beside a test and the
 * code it checks. Red: a new test next to an empty skeleton. Green: a crooked pile of
 * code that works. Refactor: a broom sweeps the pile into a neat stack while the light
 * stays green. Then the light turns red again for the next small test.
 */

type Light = 'red' | 'green' | 'off';
type CodeShape = 'skeleton' | 'messy' | 'tidy';

interface Look {
  light: Light;
  code: CodeShape;
}

const LOOKS: Readonly<Record<string, Look>> = {
  red: { light: 'red', code: 'skeleton' },
  green: { light: 'green', code: 'messy' },
  refactor: { light: 'green', code: 'tidy' },
  'tiny-steps': { light: 'red', code: 'tidy' },
  'rules-of-the-cycle': { light: 'green', code: 'tidy' },
};
const RESTING: Look = { light: 'off', code: 'skeleton' };

const LIGHT_X = -3.5;
const CODE_X = 1.2;

/** The code's three blocks for each shape: position and size. A skeleton is one thin slab. */
const CODE: Readonly<Record<CodeShape, readonly { position: Vec3; size: Vec3 }[]>> = {
  skeleton: [{ position: [CODE_X, 0.1, 0], size: [1.4, 0.2, 0.8] }],
  messy: [
    { position: [CODE_X - 0.5, 0.35, 0.2], size: [0.7, 0.7, 0.6] },
    { position: [CODE_X + 0.4, 0.25, -0.3], size: [0.5, 0.5, 0.9] },
    { position: [CODE_X + 0.1, 0.92, 0.1], size: [0.9, 0.4, 0.5] },
  ],
  tidy: [
    { position: [CODE_X, 0.3, 0], size: [1.4, 0.6, 0.8] },
    { position: [CODE_X, 0.86, 0], size: [1.4, 0.5, 0.8] },
  ],
};

const BROOM_PARKED: Vec3 = [4.2, 0, 0];
const BROOM_SWEEPING: Vec3 = [CODE_X + 1.2, 0, 0.6];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const look = (stepId !== null ? LOOKS[stepId] : undefined) ?? RESTING;
  const showTest = stepId !== null && stepId !== 'one-turn';
  const nextTest = stepId === 'tiny-steps';
  const commits = stepId === 'rules-of-the-cycle';
  const broomAt = stepId === 'refactor' ? BROOM_SWEEPING : BROOM_PARKED;
  const lightHighlighted = highlight.has('light');

  return (
    <>
      <Lights />
      <Floor />

      {/* The traffic light: a post, a housing and two lamps */}
      <Block
        position={[LIGHT_X, 1.1, 0]}
        size={[0.25, 2.2, 0.25]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[LIGHT_X, 3.1, 0]}
        size={[0.9, 1.8, 0.5]}
        color={palette.slate}
        highlighted={lightHighlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[LIGHT_X, 3.55, 0.3]}
        size={[0.55, 0.55, 0.15]}
        color={look.light === 'red' ? palette.pink : palette.floor}
        highlighted={highlight.has('red-lamp') || lightHighlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[LIGHT_X, 2.65, 0.3]}
        size={[0.55, 0.55, 0.15]}
        color={look.light === 'green' ? palette.teal : palette.floor}
        highlighted={highlight.has('green-lamp') || lightHighlighted}
        reducedMotion={reducedMotion}
      />

      {/* The tests: the first one, and the next small one waiting its turn */}
      {showTest ? (
        <Block
          position={[-1, 0.3, 0]}
          size={[0.8, 0.6, 0.8]}
          color={palette.orange}
          highlighted={highlight.has('test')}
          reducedMotion={reducedMotion}
        />
      ) : null}
      {nextTest ? (
        <Block
          position={[-1, 0.2, 1.2]}
          size={[0.5, 0.4, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('next-test')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The code: a skeleton, a crooked pile or a neat stack */}
      {CODE[look.code].map((block, i) => (
        <Block
          key={`code-${look.code}-${i}`}
          position={block.position}
          size={block.size}
          color={palette.violet}
          highlighted={highlight.has('code')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* One commit for each stop of the cycle */}
      {commits
        ? [0, 1, 2].map((i) => (
            <Block
              key={`commit-${i}`}
              position={[CODE_X + 1.6, 0.08 + i * 0.18, 0.4]}
              size={[0.6, 0.14, 0.6]}
              color={palette.yellow}
              highlighted={highlight.has('commits')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* The broom: a handle and a brush */}
      <Block
        position={[broomAt[0], broomAt[1] + 1.25, broomAt[2]]}
        size={[0.12, 2.1, 0.12]}
        color={palette.slate}
        highlighted={highlight.has('broom')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[broomAt[0], broomAt[1] + 0.15, broomAt[2]]}
        size={[0.9, 0.3, 0.4]}
        color={palette.yellow}
        highlighted={highlight.has('broom')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
