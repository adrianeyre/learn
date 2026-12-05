import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './decorator.meta';

/**
 * Design Patterns · Decorator — a latte that gains add-ons. First the add-ons are switches
 * built into the drink. Then each add-on becomes a see-through layer that wraps the one
 * inside it: oat milk, an extra shot, then syrup, or a second extra shot. Then a till appears
 * with the if/elif chain it now needs, and finally a file wrapped in Python's own layers.
 */

type AddOn = 'oat-milk' | 'extra-shot' | 'vanilla-syrup';

interface Look {
  flags: boolean;
  layers: readonly AddOn[];
  chain: boolean;
  fileStack: boolean;
}

const LOOKS: Readonly<Record<string, Look>> = {
  'add-ons-as-flags': { flags: true, layers: [], chain: false, fileStack: false },
  'the-decorator-pattern': { flags: false, layers: ['oat-milk'], chain: false, fileStack: false },
  'drinks-that-wrap': {
    flags: false,
    layers: ['oat-milk', 'extra-shot', 'vanilla-syrup'],
    chain: false,
    fileStack: false,
  },
  'stack-in-any-order': {
    flags: false,
    layers: ['oat-milk', 'extra-shot', 'extra-shot'],
    chain: false,
    fileStack: false,
  },
  'what-decorator-costs': {
    flags: false,
    layers: ['oat-milk', 'extra-shot', 'extra-shot'],
    chain: true,
    fileStack: false,
  },
  'decorators-you-already-use': {
    flags: false,
    layers: ['oat-milk', 'extra-shot', 'extra-shot'],
    chain: false,
    fileStack: true,
  },
};
const RESTING: Look = { flags: false, layers: [], chain: false, fileStack: false };

const COLOURS: Readonly<Record<AddOn, string>> = {
  'oat-milk': palette.teal,
  'extra-shot': palette.orange,
  'vanilla-syrup': palette.yellow,
};

const CUP_WIDTH = 1;
const CUP_HEIGHT = 1.2;
const LAYER_GROWTH = 0.4;

const TILL_X = -3.6;
const FILE_X = 3.6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const look = (stepId !== null ? LOOKS[stepId] : undefined) ?? RESTING;
  const layersHighlighted = highlight.has('layers');

  return (
    <>
      <Lights />
      <Floor />

      {/* The latte in the middle: the real drink every layer wraps */}
      <Block
        position={[0, CUP_HEIGHT / 2, 0]}
        size={[CUP_WIDTH, CUP_HEIGHT, CUP_WIDTH]}
        color={palette.violet}
        highlighted={highlight.has('latte')}
        reducedMotion={reducedMotion}
      />

      {/* Before: three switches built into the drink, one for each add-on */}
      {look.flags
        ? (['oat-milk', 'extra-shot', 'vanilla-syrup'] as const).map((addOn, i) => (
            <Block
              key={`flag-${addOn}`}
              position={[CUP_WIDTH / 2 + 0.2, 0.3 + i * 0.35, 0]}
              size={[0.4, 0.22, 0.3]}
              color={COLOURS[addOn]}
              highlighted={highlight.has('flags')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* After: each add-on is a see-through layer wrapping everything inside it */}
      {look.layers.map((addOn, i) => {
        const width = CUP_WIDTH + LAYER_GROWTH * (i + 1);
        const height = CUP_HEIGHT + 0.25 * (i + 1);
        return (
          <Block
            key={`layer-${i}-${addOn}`}
            position={[0, height / 2, 0]}
            size={[width, height, width]}
            color={COLOURS[addOn]}
            opacity={0.3}
            highlighted={layersHighlighted || highlight.has(addOn)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The cost: a till with the if/elif chain it now needs to pick the classes */}
      {look.chain ? (
        <>
          <Block
            position={[TILL_X, 0.6, 0]}
            size={[1.4, 1.2, 1.2]}
            color={palette.slate}
            highlighted={highlight.has('chain')}
            reducedMotion={reducedMotion}
          />
          {[0, 1, 2, 3, 4].map((i) => (
            <Block
              key={`elif-${i}`}
              position={[TILL_X + 1.3, 0.1 + i * 0.22, 0]}
              size={[0.8, 0.14, 0.8]}
              color={palette.pink}
              highlighted={highlight.has('chain')}
              reducedMotion={reducedMotion}
            />
          ))}
        </>
      ) : null}

      {/* Decorators in Python: a file, wrapped for buffering, wrapped again for text */}
      {look.fileStack ? (
        <>
          <Block
            position={[FILE_X, 0.3, 0]}
            size={[0.6, 0.6, 0.6]}
            color={palette.slate}
            highlighted={highlight.has('file-stack')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[FILE_X, 0.45, 0]}
            size={[1, 0.9, 1]}
            color={palette.teal}
            opacity={0.3}
            highlighted={highlight.has('file-stack')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[FILE_X, 0.6, 0]}
            size={[1.4, 1.2, 1.4]}
            color={palette.violet}
            opacity={0.3}
            highlighted={highlight.has('file-stack')}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
