import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './spotting-code-smells.meta';

/**
 * Clean Code · Spotting Code Smells — the receipts module as a row of shapes, one per smell. In turn: a tall tower (a
 * long function) splits into four short blocks; three loose yellow cubes (magic numbers) slide into one violet shelf;
 * a staircase (deep nesting) flattens; a block with a pink switch (a flag argument) splits in two and the switch
 * drops; six copied slats (duplication) fold into one. Grey ghosts (dead code) and a violet doorway to SOLID stand at
 * the back, and a teal light stays on throughout: the tests are green after every change.
 */

const ORDER = [
  'what-a-smell-is',
  'long-functions',
  'magic-numbers',
  'deep-nesting',
  'flag-arguments',
  'duplication',
  'dead-code-and-primitives',
  'compare-with-lesson-8-done',
] as const;

type StepId = (typeof ORDER)[number];

function reached(stepId: string | null, step: StepId): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as StepId) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const TOWER_X = -4;
const CUBES_X = -1.8;
const STAIRS_X = 0.4;
const SWITCH_X = 2.6;
const SLATS_X = 4.8;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const split = reached(stepId, 'long-functions');
  const named = reached(stepId, 'magic-numbers');
  const flat = reached(stepId, 'deep-nesting');
  const unflagged = reached(stepId, 'flag-arguments');
  const folded = reached(stepId, 'duplication');
  const structural = reached(stepId, 'dead-code-and-primitives');

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* Long function: one tall tower, then four short blocks, one per job */}
      {[0, 1, 2, 3].map((i) => (
        <Block
          key={`tower-${i}`}
          position={split ? [TOWER_X - 0.75 + i * 0.5, 0.3, 0] : [TOWER_X, 0.3 + i * 0.6, 0]}
          size={[0.45, 0.6, 0.8]}
          color={palette.orange}
          highlighted={highlight.has('tower')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Magic numbers: three loose cubes, then sitting in one named shelf */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`cube-${i}`}
          position={
            named ? [CUBES_X - 0.5 + i * 0.5, 0.55, 0] : [CUBES_X - 0.7 + i * 0.7, 0.2 + (i % 2) * 0.5, i * 0.3 - 0.3]
          }
          size={[0.35, 0.35, 0.35]}
          color={palette.yellow}
          highlighted={highlight.has('cubes')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[CUBES_X, named ? 0.2 : HIDDEN_Y, 0]}
        size={[1.7, 0.3, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('cubes')}
        reducedMotion={reducedMotion}
      />

      {/* Deep nesting: a staircase stepping right, then one low, flat step */}
      {[0, 1, 2, 3].map((i) => (
        <Block
          key={`stair-${i}`}
          position={flat ? [STAIRS_X - 0.6 + i * 0.4, 0.15, 0] : [STAIRS_X - 0.6 + i * 0.4, 0.15 + i * 0.3, 0]}
          size={[0.38, 0.3, 0.8]}
          color={palette.teal}
          highlighted={highlight.has('stairs')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Flag argument: one block with a switch on top, then two blocks and the switch on the floor */}
      <Block
        position={unflagged ? [SWITCH_X - 0.4, 0.4, 0] : [SWITCH_X, 0.4, 0]}
        size={unflagged ? [0.7, 0.8, 0.8] : [1.4, 0.8, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('switch')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SWITCH_X + 0.45, unflagged ? 0.4 : HIDDEN_Y, 0]}
        size={[0.7, 0.8, 0.8]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />
      <Block
        position={unflagged ? [SWITCH_X, 0.08, 1] : [SWITCH_X, 0.95, 0]}
        size={[0.3, 0.15, 0.3]}
        color={palette.pink}
        highlighted={highlight.has('switch')}
        reducedMotion={reducedMotion}
      />

      {/* Duplication: six copied slats, then one */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Block
          key={`slat-${i}`}
          position={[SLATS_X, i === 0 || !folded ? 0.1 + i * 0.22 : HIDDEN_Y, 0]}
          size={[1.2, 0.12, 0.8]}
          color={palette.slate}
          highlighted={highlight.has('slats')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* At the back: dead code as grey ghosts, and a doorway to SOLID for structural smells */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`ghost-${i}`}
          position={[-2.5 + i * 0.9, structural ? 0.35 : HIDDEN_Y, -2.5]}
          size={[0.6, 0.7, 0.6]}
          color={palette.slate}
          opacity={0.35}
          highlighted={highlight.has('ghosts')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[-0.6, 0.6].map((dx) => (
        <Block
          key={`door-${dx}`}
          position={[2.5 + dx, structural ? 0.9 : HIDDEN_Y, -2.5]}
          size={[0.2, 1.8, 0.2]}
          color={palette.violet}
          highlighted={highlight.has('doorway')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[2.5, structural ? 1.9 : HIDDEN_Y, -2.5]}
        size={[1.4, 0.2, 0.2]}
        color={palette.violet}
        highlighted={highlight.has('doorway')}
        reducedMotion={reducedMotion}
      />

      {/* The tests: a teal light on a post, on from the start and never off */}
      <Block position={[6.5, 0.6, 1.5]} size={[0.3, 1.2, 0.3]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[6.5, 1.45, 1.5]}
        size={[0.55, 0.45, 0.55]}
        color={palette.teal}
        highlighted={highlight.has('tests')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
