import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './type-hints-for-readers.meta';

/**
 * Clean Code · Type Hints for Readers — three café functions (find_card, add_stamps and discount_for) stand in a
 * row as orange blocks, each with an input socket on its left and an output socket on its right. Type hints are
 * coloured caps on the sockets: yellow str, violet LoyaltyCard, teal int, and grey for None. An order crate feeds
 * add_stamps, a slate mypy arch rises over the row, a pipe from find_card to add_stamps turns pink, a teal guard
 * fixes it, and a pink float ball rolls through discount_for because Python ignores hints at run time.
 */

const ORDER = [
  'hints-are-documentation',
  'hint-parameters-and-returns',
  'optional-and-none',
  'collections-and-richer-types',
  'meet-mypy',
  'mypy-finds-a-real-bug',
  'fix-it-and-hints-at-run-time',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const FUNCTION_Y = 0.6;

/** The three functions: where they stand, and the colour of the hint on each socket. */
const FUNCTIONS = [
  { id: 'find-card', x: -3.6, input: palette.yellow, output: palette.violet },
  { id: 'add-stamps', x: 0.4, input: palette.violet, output: palette.slate },
  { id: 'discount-for', x: 4, input: palette.teal, output: palette.teal },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const firstHinted = reached(stepId, 'hints-are-documentation');
  const allHinted = reached(stepId, 'hint-parameters-and-returns');
  const orderShown = reached(stepId, 'collections-and-richer-types');
  const mypyShown = reached(stepId, 'meet-mypy');
  const piped = reached(stepId, 'mypy-finds-a-real-bug');
  const fixed = reached(stepId, 'fix-it-and-hints-at-run-time');

  function capped(i: number): boolean {
    return i === 0 ? firstHinted : allHinted;
  }

  return (
    <>
      <Lights />
      <Floor size={18} />

      {FUNCTIONS.map((fn, i) => (
        <group key={fn.id}>
          {/* The function */}
          <Block
            position={[fn.x, FUNCTION_Y, 0]}
            size={[1.4, 1.2, 1.2]}
            color={palette.orange}
            highlighted={highlight.has(fn.id)}
            reducedMotion={reducedMotion}
          />
          {/* Input socket, and its hint cap */}
          <Block
            position={[fn.x - 0.95, FUNCTION_Y, 0]}
            size={[0.5, 0.5, 0.5]}
            color={palette.floor}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[fn.x - 0.95, capped(i) ? FUNCTION_Y + 0.35 : HIDDEN_Y, 0]}
            size={[0.5, 0.18, 0.5]}
            color={fn.input}
            highlighted={highlight.has('caps') || highlight.has(`${fn.id}-in`)}
            reducedMotion={reducedMotion}
          />
          {/* Output socket, and its hint cap: find_card's is half LoyaltyCard and half None */}
          <Block
            position={[fn.x + 0.95, FUNCTION_Y, 0]}
            size={[0.5, 0.5, 0.5]}
            color={palette.floor}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[fn.x + (i === 0 ? 0.82 : 0.95), capped(i) ? FUNCTION_Y + 0.35 : HIDDEN_Y, 0]}
            size={[i === 0 ? 0.25 : 0.5, 0.18, 0.5]}
            color={fn.output}
            highlighted={highlight.has('caps') || highlight.has(`${fn.id}-out`)}
            reducedMotion={reducedMotion}
          />
          {i === 0 && (
            <Block
              position={[fn.x + 1.08, capped(i) ? FUNCTION_Y + 0.35 : HIDDEN_Y, 0]}
              size={[0.25, 0.18, 0.5]}
              color={palette.slate}
              highlighted={highlight.has('caps') || highlight.has('find-card-out')}
              reducedMotion={reducedMotion}
            />
          )}
        </group>
      ))}

      {/* The order crate for add_stamps: pairs of an item name (yellow) and how many (teal) */}
      {[0, 1, 2].map((pair) => (
        <group key={`pair-${pair}`}>
          <Block
            position={[-0.2 + pair * 0.4, orderShown ? 0.15 : HIDDEN_Y, 1.6]}
            size={[0.3, 0.3, 0.3]}
            color={palette.yellow}
            highlighted={highlight.has('order')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[-0.2 + pair * 0.4, orderShown ? 0.5 : HIDDEN_Y, 1.6]}
            size={[0.3, 0.3, 0.3]}
            color={palette.teal}
            highlighted={highlight.has('order')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* mypy: an arch over the whole row */}
      <Block
        position={[-5.4, mypyShown ? 1.6 : HIDDEN_Y - 2, -0.9]}
        size={[0.25, 3.2, 0.25]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[5.6, mypyShown ? 1.6 : HIDDEN_Y - 2, -0.9]}
        size={[0.25, 3.2, 0.25]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.1, mypyShown ? 3.3 : HIDDEN_Y, -0.9]}
        size={[11.3, 0.25, 0.25]}
        color={palette.slate}
        highlighted={highlight.has('mypy')}
        reducedMotion={reducedMotion}
      />

      {/* The pipe from find_card's output to add_stamps's input: pink while None can flow through it */}
      <Block
        position={[-1.6, piped ? FUNCTION_Y : HIDDEN_Y, 0]}
        size={[1.6, 0.16, 0.16]}
        color={fixed ? palette.violet : palette.pink}
        highlighted={highlight.has('pipe')}
        reducedMotion={reducedMotion}
      />
      {/* mypy's alarm on the arch, pink until the fix */}
      <Block
        position={[-1.6, piped ? 3.0 : HIDDEN_Y, -0.9]}
        size={[0.4, 0.4, 0.4]}
        color={fixed ? palette.teal : palette.pink}
        highlighted={highlight.has('alarm')}
        reducedMotion={reducedMotion}
      />
      {/* The guard: if card is None */}
      <Block
        position={[-1.6, fixed ? FUNCTION_Y : HIDDEN_Y, 0]}
        size={[0.45, 0.45, 0.45]}
        color={palette.teal}
        highlighted={highlight.has('guard')}
        reducedMotion={reducedMotion}
      />

      {/* The tests: a teal light that stays on throughout, because no test tries an unknown card */}
      <Block
        position={[-3.6, piped ? 0.5 : HIDDEN_Y, 2]}
        size={[0.25, 1, 0.25]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.6, piped ? 1.2 : HIDDEN_Y, 2]}
        size={[0.45, 0.4, 0.45]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />

      {/* A float rolls straight through discount_for: Python doesn't check the int hint when it runs */}
      <Block
        position={[fixed ? 5.6 : 2.2, fixed ? FUNCTION_Y : HIDDEN_Y, 0]}
        size={[0.3, 0.3, 0.3]}
        color={palette.pink}
        highlighted={highlight.has('float-ball')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
