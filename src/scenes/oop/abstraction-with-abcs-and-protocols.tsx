import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './abstraction-with-abcs-and-protocols.meta';

/**
 * Object-Oriented Programming · Abstraction with ABCs & Protocols — the till (an orange block) in the middle. On its
 * left, a stack of if/elif slabs gives way to a slate PaymentMethod socket that violet, teal and yellow plugs push
 * into, while a pink cheque plug with no pin is turned away. On its right, a slate Sellable frame with three teal
 * slots, which four items fit by having three teal prongs; a mypy arch rises and a two-pronged biscuit turns pink.
 */

const ORDER = [
  'one-function-for-every-way-to-pay',
  'an-abstract-base-class',
  'python-refuses-half-finished-classes',
  'a-protocol-for-anything-sellable',
  'mypy-checks-the-protocol',
  'abc-or-protocol',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;

/** Ways to pay: the colour of each plug, and the row it stands in. */
const PLUGS = [
  { id: 'card', z: -1, color: palette.violet },
  { id: 'cash', z: 0, color: palette.teal },
  { id: 'voucher', z: 1, color: palette.yellow },
] as const;

/** Things to sell: each has all three prongs, so each fits the Sellable frame. */
const ITEMS = [
  { id: 'drink', z: -1.2, color: palette.orange },
  { id: 'food', z: -0.4, color: palette.yellow },
  { id: 'gift-card', z: 0.4, color: palette.violet },
  { id: 'donation', z: 1.2, color: palette.teal },
] as const;

/** The heights of the three Protocol members: label, unit_price and vat_in. */
const PRONG_Y = [0.3, 0.6, 0.9] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const chainShown = stepId === null || stepId === 'one-function-for-every-way-to-pay';
  const socketShown = reached(stepId, 'an-abstract-base-class');
  const plugged = reached(stepId, 'python-refuses-half-finished-classes');
  const sellableShown = reached(stepId, 'a-protocol-for-anything-sellable');
  const mypyShown = reached(stepId, 'mypy-checks-the-protocol');

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The till */}
      <Block position={[0, 0.6, 0]} size={[1.6, 1.2, 1.4]} color={palette.orange} reducedMotion={reducedMotion} />

      {/* lesson-7-start: the if/elif chain, three slabs, and a cheque that falls through them */}
      {[0, 1, 2].map((slab) => (
        <Block
          key={`slab-${slab}`}
          position={[-2.6, chainShown ? 0.25 + slab * 0.45 : HIDDEN_Y, 0]}
          size={[1.6, 0.35, 1.2]}
          color={palette.yellow}
          highlighted={highlight.has('if-chain')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[-4, chainShown && stepId !== null ? 0.2 : HIDDEN_Y, 0]}
        size={[0.4, 0.4, 0.4]}
        color={palette.pink}
        highlighted={highlight.has('cheque')}
        reducedMotion={reducedMotion}
      />

      {/* The PaymentMethod socket: an abstract base class with a hole for pay in each row */}
      <Block
        position={[-2.6, socketShown ? 0.6 : HIDDEN_Y, 0]}
        size={[0.5, 1.2, 3.2]}
        color={palette.slate}
        highlighted={highlight.has('socket')}
        reducedMotion={reducedMotion}
      />
      {PLUGS.map((plug) => (
        <Block
          key={`hole-${plug.id}`}
          position={[-2.86, socketShown ? 0.6 : HIDDEN_Y, plug.z]}
          size={[0.06, 0.3, 0.3]}
          color={palette.violet}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The plugs, each a concrete class with its own pay pin */}
      {PLUGS.map((plug) => {
        const x = plugged ? -3.6 : -4.6;
        return (
          <group key={plug.id}>
            <Block
              position={[x, socketShown ? 0.6 : HIDDEN_Y, plug.z]}
              size={[1, 0.6, 0.7]}
              color={plug.color}
              highlighted={highlight.has('plugs')}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[x + 0.7, socketShown ? 0.6 : HIDDEN_Y, plug.z]}
              size={[0.4, 0.14, 0.14]}
              color={palette.slate}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}
      {/* The cheque plug: no pay pin, so Python won't make it */}
      <Block
        position={[-4.6, plugged ? 0.6 : HIDDEN_Y, 2.1]}
        size={[1, 0.6, 0.7]}
        color={palette.pink}
        highlighted={highlight.has('cheque-plug')}
        reducedMotion={reducedMotion}
      />

      {/* The Sellable frame: a Protocol with three slots */}
      <Block
        position={[2.6, sellableShown ? 0.6 : HIDDEN_Y, 0]}
        size={[0.5, 1.2, 3.2]}
        color={palette.slate}
        highlighted={highlight.has('sellable')}
        reducedMotion={reducedMotion}
      />
      {ITEMS.map((item) =>
        PRONG_Y.map((y) => (
          <Block
            key={`slot-${item.id}-${y}`}
            position={[2.86, sellableShown ? y : HIDDEN_Y, item.z]}
            size={[0.06, 0.12, 0.3]}
            color={palette.teal}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The things the till sells: each has three prongs, so each fits */}
      {ITEMS.map((item) => (
        <group key={item.id}>
          <Block
            position={[3.9, sellableShown ? 0.6 : HIDDEN_Y, item.z]}
            size={[0.8, 1, 0.6]}
            color={item.color}
            highlighted={highlight.has('items')}
            reducedMotion={reducedMotion}
          />
          {PRONG_Y.map((y) => (
            <Block
              key={`prong-${item.id}-${y}`}
              position={[3.35, sellableShown ? y : HIDDEN_Y, item.z]}
              size={[0.3, 0.1, 0.1]}
              color={palette.teal}
              reducedMotion={reducedMotion}
            />
          ))}
        </group>
      ))}

      {/* mypy: an arch over the Sellable side */}
      <Block
        position={[1.8, mypyShown ? 1.6 : HIDDEN_Y - 2, -1.9]}
        size={[0.25, 3.2, 0.25]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[5.6, mypyShown ? 1.6 : HIDDEN_Y - 2, -1.9]}
        size={[0.25, 3.2, 0.25]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[3.7, mypyShown ? 3.3 : HIDDEN_Y, -1.9]}
        size={[4.05, 0.25, 0.25]}
        color={palette.slate}
        highlighted={highlight.has('mypy')}
        reducedMotion={reducedMotion}
      />

      {/* The biscuit: only two prongs, so it doesn't fit, and mypy turns it pink */}
      <Block
        position={[4.9, mypyShown ? 0.6 : HIDDEN_Y, 2.1]}
        size={[0.8, 1, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('biscuit')}
        reducedMotion={reducedMotion}
      />
      {PRONG_Y.slice(0, 2).map((y) => (
        <Block
          key={`biscuit-prong-${y}`}
          position={[4.35, mypyShown ? y : HIDDEN_Y, 2.1]}
          size={[0.3, 0.1, 0.1]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
