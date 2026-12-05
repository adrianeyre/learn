import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './closures-and-partial-application.meta';

/**
 * Functional Programming Concepts · Closures & Partial Application — two pink near-copies sink away, and a slate
 * factory (percent_off) makes violet discount functions, each wearing an orange backpack whose height is the
 * percent it captured. In a loop, two functions share one backpack. On the right, a teal function with three slots
 * has its first slot pre-filled by a yellow block (partial), then a row of sale cubes passes through it.
 */

const ORDER = [
  'two-near-copies',
  'functions-that-make-functions',
  'closures',
  'what-a-closure-captures',
  'partial-application',
  'partial-in-the-cafe',
  'closure-partial-or-lambda',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const CLOSURE_X = -3;
const PARTIAL_X = 3.2;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const copies = stepId === 'two-near-copies';
  const factory = reached(stepId, 'functions-that-make-functions');
  const backpacks = reached(stepId, 'closures');
  const shared = stepId === 'what-a-closure-captures';
  const partial = reached(stepId, 'partial-application');
  const flowing = reached(stepId, 'partial-in-the-cafe');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Two near-copies of the same discount */}
      {[0, 1].map((i) => (
        <Block
          key={`copy-${i}`}
          position={[CLOSURE_X - 0.8 + i * 1.6, copies ? 0.5 : HIDDEN_Y, 2]}
          size={[1, 1, 1]}
          color={palette.pink}
          highlighted={highlight.has('copies')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The factory, percent_off */}
      <Block
        position={[CLOSURE_X, factory ? 0.7 : HIDDEN_Y, -1.6]}
        size={[1.6, 1.4, 1]}
        color={palette.slate}
        highlighted={highlight.has('factory')}
        reducedMotion={reducedMotion}
      />

      {/* Two discount functions made by the factory, each with a backpack */}
      {[
        { x: CLOSURE_X - 1, percent: 25 },
        { x: CLOSURE_X + 1, percent: 10 },
      ].map(({ x, percent }) => {
        const height = shared ? 0.5 : (percent / 25) * 0.5;
        return (
          <group key={`fn-${percent}`}>
            <Block
              position={[x, factory ? 0.4 : HIDDEN_Y, 0.6]}
              size={[0.8, 0.8, 0.8]}
              color={palette.violet}
              highlighted={highlight.has('closure')}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[shared ? CLOSURE_X : x, backpacks ? 0.1 + height / 2 : HIDDEN_Y, shared ? -0.2 : 0]}
              size={[0.4, height, 0.3]}
              color={palette.orange}
              highlighted={highlight.has('backpack')}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* partial: a teal function with three slots, the first pre-filled */}
      <Block
        position={[PARTIAL_X, partial ? 0.5 : HIDDEN_Y, 0]}
        size={[1.8, 1, 1]}
        color={palette.teal}
        highlighted={highlight.has('partial')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((slot) => (
        <Block
          key={`slot-${slot}`}
          position={[PARTIAL_X - 0.6 + slot * 0.6, partial ? 1.1 : HIDDEN_Y, 0]}
          size={[0.4, slot === 0 ? 0.4 : 0.12, 0.4]}
          color={slot === 0 ? palette.yellow : palette.slate}
          highlighted={slot === 0 && highlight.has('prefilled')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Sales flowing through the partial, as map does */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`sale-${i}`}
          position={[PARTIAL_X - 2 + i * 0.5, flowing ? 0.2 : HIDDEN_Y, 1.6]}
          size={[0.3, 0.3, 0.3]}
          color={palette.orange}
          highlighted={highlight.has('sales')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
