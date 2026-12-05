import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './pure-functions.meta';

/**
 * Functional Programming Concepts · Pure Functions — a sealed violet box (a pure function) turns a teal input into
 * the same teal output every time. Beside it, an impure slate box leaks pink pipes to an orange totals bar and a
 * yellow log, with an orange file feeding in from behind. The pure part lifts out of the impure box; a grid of
 * made-up inputs pours over the sealed box, one turns pink and shrinks, then a teal test light shows them all
 * passing.
 */

const ORDER = [
  'what-makes-a-function-pure',
  'side-effects-and-hidden-inputs',
  'catch-it-in-the-act',
  'split-out-the-pure-part',
  'property-based-testing',
  'hypothesis-finds-a-bug',
  'pure-in-practice',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const PURE_X = 3;
const IMPURE_X = -3;
const GRID = 5;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const pure = reached(stepId, 'what-makes-a-function-pure');
  const impure = reached(stepId, 'side-effects-and-hidden-inputs');
  const calledTwice = reached(stepId, 'catch-it-in-the-act');
  const split = reached(stepId, 'split-out-the-pure-part');
  const examples = reached(stepId, 'property-based-testing');
  const bug = stepId === 'hypothesis-finds-a-bug';
  const fixed = stepId === 'pure-in-practice';
  const totalsHeight = calledTwice ? 1.6 : 0.8;
  const logHeight = calledTwice ? 0.9 : 0.5;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Pure: a sealed box, with the same value in and the same value out */}
      <Block
        position={[PURE_X, pure ? 0.6 : HIDDEN_Y, 0]}
        size={[1.4, 1.2, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('pure-box')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PURE_X - 1.5, pure ? 0.3 : HIDDEN_Y, 0]}
        size={[0.5, 0.5, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('values')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PURE_X + 1.5, pure ? 0.3 : HIDDEN_Y, 0]}
        size={[0.5, 0.5, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('values')}
        reducedMotion={reducedMotion}
      />

      {/* Impure: a box with an input feeding in from behind and pipes leaking out */}
      <Block
        position={[IMPURE_X, impure ? 0.6 : HIDDEN_Y, 0]}
        size={[1.4, 1.2, 1.4]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[IMPURE_X, impure ? 0.4 : HIDDEN_Y, -1.8]}
        size={[0.8, 0.8, 0.2]}
        color={palette.orange}
        highlighted={highlight.has('hidden-input')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[IMPURE_X - 1.3, impure ? 0.5 : HIDDEN_Y, 0]}
        size={[1.2, 0.14, 0.14]}
        color={palette.pink}
        highlighted={highlight.has('leaks')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[IMPURE_X, impure ? 0.5 : HIDDEN_Y, 1.3]}
        size={[0.14, 0.14, 1.2]}
        color={palette.pink}
        highlighted={highlight.has('leaks')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[IMPURE_X - 2.2, impure ? totalsHeight / 2 : HIDDEN_Y, 0]}
        size={[0.5, totalsHeight, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('totals')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[IMPURE_X, impure ? logHeight / 2 : HIDDEN_Y, 2.2]}
        size={[0.8, logHeight, 0.12]}
        color={palette.yellow}
        highlighted={highlight.has('log')}
        reducedMotion={reducedMotion}
      />

      {/* The pure part lifting out of the impure box */}
      <Block
        position={[split ? (IMPURE_X + PURE_X) / 2 : IMPURE_X, split && !examples ? 1.9 : HIDDEN_Y, 0]}
        size={[0.6, 0.6, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('pure-box')}
        reducedMotion={reducedMotion}
      />

      {/* A grid of made-up inputs above the sealed box; one fails, shrinks, then passes */}
      {Array.from({ length: GRID * GRID }, (_, i) => {
        const row = Math.floor(i / GRID);
        const column = i % GRID;
        const failing = i === 7 && bug;
        return (
          <Block
            key={`example-${i}`}
            position={[PURE_X - 1 + column * 0.5, examples ? 2.1 : HIDDEN_Y, -1 + row * 0.5]}
            size={failing ? [0.16, 0.16, 0.16] : [0.28, 0.28, 0.28]}
            color={failing ? palette.pink : palette.teal}
            highlighted={failing ? highlight.has('bug') : highlight.has('examples')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The tests: a post with a teal light */}
      <Block
        position={[PURE_X + 2.4, fixed ? 0.6 : HIDDEN_Y, 1.4]}
        size={[0.3, 1.2, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PURE_X + 2.4, fixed ? 1.45 : HIDDEN_Y, 1.4]}
        size={[0.5, 0.4, 0.5]}
        color={palette.teal}
        highlighted={highlight.has('tests')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
