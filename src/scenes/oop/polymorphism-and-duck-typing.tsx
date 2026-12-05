import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './polymorphism-and-duck-typing.meta';

/**
 * Object-Oriented Programming · Polymorphism & Duck Typing — a slate receipt block on the left sends one call along
 * yellow beams to the items on the right: an orange drink and a teal scone on a violet MenuItem plinth, and a yellow
 * gift card. Each item's lamp lights in its own colour as it answers. A pink type-check gate stands in the way, then
 * sinks; the gift card steps off the plinth, a violet donation that inherits from nothing joins the row, and a slate
 * biscuit with no vat_in() gets a pink beam and a dark lamp.
 */

const ORDER = [
  'one-call-many-types',
  'type-checks-are-a-smell',
  'let-each-object-answer',
  'duck-typing',
  'when-the-duck-doesnt-quack',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const ITEM_Y = 0.8;
const RECEIPT_X = -4.5;
const BEAM_Y = 1.5;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const gateUp = stepId === 'type-checks-are-a-smell';
  const answering = stepId !== null && !gateUp;
  const ducks = reached(stepId, 'duck-typing');
  const biscuitShown = reached(stepId, 'when-the-duck-doesnt-quack');

  /** The items: where they stand, their colour, and whether they're a MenuItem (on the plinth). */
  const items = [
    { id: 'drink', x: -0.6, z: 0, color: palette.orange, shown: true, onPlinth: true },
    { id: 'scone', x: 1.2, z: 0, color: palette.teal, shown: true, onPlinth: true },
    { id: 'gift-card', x: ducks ? 3.4 : 3, z: 0, color: palette.yellow, shown: true, onPlinth: !ducks },
    { id: 'donation', x: 5, z: 0, color: palette.violet, shown: ducks, onPlinth: false },
  ];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The receipt, which makes the call */}
      <Block
        position={[RECEIPT_X, 1, 0]}
        size={[1.4, 2, 1]}
        color={palette.slate}
        highlighted={highlight.has('receipt')}
        reducedMotion={reducedMotion}
      />

      {/* The MenuItem plinth under the drink and the scone (and the gift card, until it steps off) */}
      <Block
        position={[ducks ? 0.3 : 1.2, 0.1, 0]}
        size={[ducks ? 3 : 4.8, 0.2, 1.6]}
        color={palette.violet}
        opacity={0.6}
        highlighted={highlight.has('plinth')}
        reducedMotion={reducedMotion}
      />

      {items.map((item) => {
        const y = item.shown ? ITEM_Y + (item.onPlinth ? 0.2 : 0) : HIDDEN_Y;
        const beamLength = item.x - 0.5 - (RECEIPT_X + 0.7);
        return (
          <group key={item.id}>
            <Block
              position={[item.x, y, item.z]}
              size={[1, 1, 1]}
              color={item.color}
              highlighted={highlight.has(item.id)}
              reducedMotion={reducedMotion}
            />
            {/* Its lamp: lit in its own colour while it answers */}
            <Block
              position={[item.x, item.shown ? y + 0.75 : HIDDEN_Y, item.z]}
              size={[0.4, 0.3, 0.4]}
              color={answering ? item.color : palette.floor}
              highlighted={highlight.has('lamps')}
              reducedMotion={reducedMotion}
            />
            {/* The call, a beam from the receipt; it stops at the gate while the gate is up */}
            <Block
              position={[
                gateUp ? RECEIPT_X + 0.7 + 0.9 : RECEIPT_X + 0.7 + beamLength / 2,
                item.shown && stepId !== null ? BEAM_Y : HIDDEN_Y,
                item.z - 0.3 + 0.2 * items.indexOf(item),
              ]}
              size={[gateUp ? 1.8 : beamLength, 0.06, 0.06]}
              color={palette.yellow}
              highlighted={highlight.has('beams')}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* The type-check gate, only up while the chain is there */}
      {[-0.5, 0, 0.5].map((z) => (
        <Block
          key={`gate-${z}`}
          position={[-2, gateUp ? 1 : HIDDEN_Y, z]}
          size={[0.2, 2, 0.2]}
          color={palette.pink}
          highlighted={highlight.has('gate')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[-2, gateUp ? 2.1 : HIDDEN_Y, 0]}
        size={[0.25, 0.2, 1.4]}
        color={palette.pink}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />

      {/* The biscuit: no vat_in(), so its beam is pink and its lamp stays dark */}
      <Block
        position={[2.5, biscuitShown ? 0.5 : HIDDEN_Y, 2]}
        size={[0.9, 0.5, 0.9]}
        color={palette.slate}
        highlighted={highlight.has('biscuit')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[2.5, biscuitShown ? 1 : HIDDEN_Y, 2]}
        size={[0.4, 0.3, 0.4]}
        color={palette.floor}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[(RECEIPT_X + 0.7 + 2) / 2, biscuitShown ? 0.6 : HIDDEN_Y, 2]}
        size={[2 - (RECEIPT_X + 0.7), 0.06, 0.06]}
        color={palette.pink}
        highlighted={highlight.has('biscuit')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
