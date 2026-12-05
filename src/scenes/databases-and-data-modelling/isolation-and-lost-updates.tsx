import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './isolation-and-lost-updates.meta';

/**
 * Databases & Data Modelling · Isolation & Lost Updates — a stack of 10 Brownies between two tills. Read tokens float
 * to both tills and a faded pink Brownie marks the lost sale; atomic updates take the stack to 8; a yellow lock bar
 * makes Till 2 wait; a four-rung ladder stands for the isolation levels; a yellow tag is the version number.
 */

type StepId =
  | 'two-tills-one-count'
  | 'read-modify-write'
  | 'atomic-update'
  | 'begin-immediate'
  | 'isolation-levels'
  | 'optimistic-check'
  | 'test-and-fix';

/** How many Brownies the stack shows at each shot. */
const LEFT: Record<StepId, number> = {
  'two-tills-one-count': 10,
  'read-modify-write': 9,
  'atomic-update': 8,
  'begin-immediate': 9,
  'isolation-levels': 8,
  'optimistic-check': 9,
  'test-and-fix': 8,
};

const HIDDEN_Y = -3;
const TILL_1_X = -4;
const TILL_2_X = 4;
const BROWNIES = 10;
const BROWNIE: Vec3 = [1.2, 0.26, 1.2];
const RUNGS = 4;

function brownieY(index: number): number {
  return 0.15 + index * 0.3;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId !== null && stepId in LEFT ? (stepId as StepId) : null;
  const left = step === null ? BROWNIES : LEFT[step];
  const reading = step === 'read-modify-write';
  const locked = step === 'begin-immediate';
  const ladder = step === 'isolation-levels';
  const version = step === 'optimistic-check';
  const tested = step === 'test-and-fix';
  const linked = step !== null;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The two tills */}
      <Block
        position={[TILL_1_X, 0.6, 0]}
        size={[1.4, 1.2, 1]}
        color={palette.violet}
        highlighted={highlight.has('till-1')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[TILL_2_X, 0.6, 0]}
        size={[1.4, 1.2, 1]}
        color={locked ? palette.slate : palette.teal}
        highlighted={highlight.has('till-2')}
        reducedMotion={reducedMotion}
      />

      {/* Each till's connection to the stock count */}
      <Block
        position={linked ? [(TILL_1_X + 0.7 - 0.6) / 2, 0.08, 0] : [(TILL_1_X + 0.7 - 0.6) / 2, HIDDEN_Y, 0]}
        size={[Math.abs(TILL_1_X + 0.7 + 0.6), 0.04, 0.12]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      <Block
        position={linked ? [(TILL_2_X - 0.7 + 0.6) / 2, 0.08, 0] : [(TILL_2_X - 0.7 + 0.6) / 2, HIDDEN_Y, 0]}
        size={[Math.abs(TILL_2_X - 0.7 - 0.6), 0.04, 0.12]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />

      {/* The Brownie stack: the top ones leave as they're sold */}
      {Array.from({ length: BROWNIES }, (_, index) => (
        <Block
          key={`brownie-${index}`}
          position={index < left ? [0, brownieY(index), 0] : [0, HIDDEN_Y, 0]}
          size={BROWNIE}
          color={palette.orange}
          highlighted={highlight.has('stack')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The lost sale: a faded pink Brownie above the stack */}
      <Block
        position={reading ? [0, brownieY(left) + 0.9, 0] : [0, HIDDEN_Y, 0]}
        size={BROWNIE}
        color={palette.pink}
        opacity={0.45}
        highlighted={highlight.has('lost')}
        reducedMotion={reducedMotion}
      />

      {/* What each till read: the same old count, 10 */}
      {[TILL_1_X, TILL_2_X].map((x) => (
        <Block
          key={`read-${x}`}
          position={reading ? [x, 1.6, 0] : [0, HIDDEN_Y, 0]}
          size={[0.6, 0.3, 0.6]}
          color={palette.yellow}
          highlighted={highlight.has('reads')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* BEGIN IMMEDIATE: Till 1's lock on the stack */}
      <Block
        position={locked ? [-0.9, brownieY(left) + 0.3, 0] : [-0.9, HIDDEN_Y, 0]}
        size={[0.3, 0.3, 1.6]}
        color={palette.yellow}
        highlighted={highlight.has('lock')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={locked ? [0, brownieY(left) + 0.3, 0] : [0, HIDDEN_Y, 0]}
        size={[1.8, 0.12, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('lock')}
        reducedMotion={reducedMotion}
      />

      {/* The isolation levels: a ladder of four rungs; the top one is serializable */}
      {Array.from({ length: RUNGS }, (_, rung) => (
        <Block
          key={`rung-${rung}`}
          position={ladder ? [0, 0.8 + rung * 0.9, -2.5] : [0, HIDDEN_Y, -2.5]}
          size={[2.4, 0.18, 0.3]}
          color={rung === RUNGS - 1 ? palette.violet : palette.slate}
          highlighted={highlight.has('ladder') && rung === RUNGS - 1}
          reducedMotion={reducedMotion}
        />
      ))}
      {[-1.2, 1.2].map((x) => (
        <Block
          key={`rail-${x}`}
          position={ladder ? [x, 1.95, -2.5] : [x, HIDDEN_Y, -2.5]}
          size={[0.16, 3.9, 0.3]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The version number, a tag on the side of the stack */}
      <Block
        position={version ? [0.75, 1.4, 0.5] : [0.75, HIDDEN_Y, 0.5]}
        size={[0.3, 0.5, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('version')}
        reducedMotion={reducedMotion}
      />

      {/* The test: no sale lost */}
      <Block
        position={tested ? [0, 0.3, 2.4] : [0, HIDDEN_Y, 2.4]}
        size={[1.2, 0.6, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('test')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
