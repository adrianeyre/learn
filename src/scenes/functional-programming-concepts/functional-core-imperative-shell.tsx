import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './functional-core-imperative-shell.meta';

/**
 * Functional Programming Concepts · Functional Core, Imperative Shell — a violet core block inside a thin slate ring
 * (the shell). Pink I/O pieces start scattered through the core, then move out onto the ring; teal values pass in and
 * out; a grid of teal test cubes checks the core, and two small slate posts test the shell.
 */

const ORDER = [
  'the-pattern',
  'find-the-io',
  'effects-as-values',
  'a-thin-shell',
  'test-without-mocks',
  'properties-for-the-core',
  'test-the-shell',
  'beyond-the-cafe',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const RING = 3;
const GRID = 5;

// The I/O pieces: where each one sits inside the core at first, and where it ends up on the shell.
const IO: ReadonlyArray<{ inside: [number, number]; onShell: [number, number] }> = [
  { inside: [-0.5, -0.4], onShell: [-RING, -0.8] }, // the price list
  { inside: [-0.4, 0.4], onShell: [-RING, 0.8] }, // the sales files
  { inside: [0.5, -0.4], onShell: [RING, -0.9] }, // printing
  { inside: [0.4, 0.5], onShell: [RING, 0] }, // the audit log
  { inside: [0, 0], onShell: [RING, 0.9] }, // the clock
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = reached(stepId, 'the-pattern');
  const ioShown = reached(stepId, 'find-the-io');
  const moved = reached(stepId, 'a-thin-shell');
  const values = reached(stepId, 'effects-as-values');
  const properties = reached(stepId, 'properties-for-the-core');
  const shellTests = reached(stepId, 'test-the-shell');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The functional core */}
      <Block
        position={[0, shown ? 0.7 : HIDDEN_Y, 0]}
        size={[2, 1.4, 2]}
        color={palette.violet}
        highlighted={highlight.has('core')}
        reducedMotion={reducedMotion}
      />

      {/* The imperative shell: a thin ring of four low walls */}
      {(
        [
          [
            [0, -RING],
            [2 * RING, 0.3],
          ],
          [
            [0, RING],
            [2 * RING, 0.3],
          ],
          [
            [-RING, 0],
            [0.3, 2 * RING],
          ],
          [
            [RING, 0],
            [0.3, 2 * RING],
          ],
        ] as const
      ).map(([[x, z], [width, depth]], i) => (
        <Block
          key={`shell-${i}`}
          position={[x, shown ? 0.3 : HIDDEN_Y, z]}
          size={[width, 0.6, depth]}
          color={palette.slate}
          highlighted={highlight.has('shell')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* I/O: pink pieces inside the core at first, then out on the shell */}
      {IO.map(({ inside, onShell }, i) => {
        const [x, z] = moved ? onShell : inside;
        return (
          <Block
            key={`io-${i}`}
            position={[x, ioShown ? (moved ? 0.9 : 1.6) : HIDDEN_Y, z]}
            size={[0.45, 0.45, 0.45]}
            color={palette.pink}
            highlighted={highlight.has('io')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Values passing in from the shell and out again */}
      <Block
        position={[-1.8, values ? 0.4 : HIDDEN_Y, 0]}
        size={[0.9, 0.3, 0.3]}
        color={palette.teal}
        highlighted={highlight.has('values')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.8, values ? 0.4 : HIDDEN_Y, 0]}
        size={[0.9, 0.3, 0.3]}
        color={palette.teal}
        highlighted={highlight.has('values')}
        reducedMotion={reducedMotion}
      />

      {/* Properties: made-up days checked against the core */}
      {Array.from({ length: GRID * GRID }, (_, i) => (
        <Block
          key={`day-${i}`}
          position={[-1 + (i % GRID) * 0.5, properties ? 2.2 : HIDDEN_Y, -1 + Math.floor(i / GRID) * 0.5]}
          size={[0.28, 0.28, 0.28]}
          color={palette.teal}
          highlighted={highlight.has('properties')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A few tests for the shell */}
      {[0, 1].map((i) => (
        <Block
          key={`shell-test-${i}`}
          position={[RING + 1, shellTests ? 0.5 : HIDDEN_Y, 2 + i * 0.7]}
          size={[0.3, 1, 0.3]}
          color={palette.slate}
          highlighted={highlight.has('shell-tests')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
