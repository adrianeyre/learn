import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './inheritance.meta';

/**
 * Object-Oriented Programming · Inheritance — the café's menu items start as three identical violet blocks with kind
 * tags on top, one a pink typo. The tags go, and a family tree grows: a violet MenuItem at the top, an orange Drink
 * and a teal Food below, joined by slate links. A lamp on each child lights as its overridden methods take over, the
 * yellow gift card hangs straight from MenuItem, stepping stones climb Drink → MenuItem → object for the MRO, and a
 * pink type-check gate stands in front of the receipt, left for the next Lesson.
 */

const ORDER = [
  'the-kind-string',
  'subclass-and-super',
  'overriding-methods',
  'is-a',
  'method-resolution-order',
  'what-inheritance-leaves',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const PARENT_Y = 3;
const CHILD_Y = 0.6;
const DRINK_X = -2.4;
const FOOD_X = 0.6;
const GIFT_X = 3.6;

/** Stepping stones in front of the tree: from Drink, up to MenuItem, and on up to object. */
const MRO_STONES: readonly (readonly [number, number])[] = [
  [-2.4, 1.4],
  [-1.9, 2.1],
  [-1.4, 2.8],
  [-0.9, 3.7],
  [-0.9, 4.5],
  [-0.9, 5.3],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const tree = reached(stepId, 'subclass-and-super');
  const overridden = reached(stepId, 'overriding-methods');
  const giftCardShown = reached(stepId, 'is-a');
  const mroShown = reached(stepId, 'method-resolution-order');
  const gateShown = reached(stepId, 'what-inheritance-leaves');

  /** Before the tree: three identical MenuItems in a row, each with a kind tag. */
  const row = [
    { id: 'latte', x: -2.4, tag: palette.orange, typo: true },
    { id: 'scone', x: 0.6, tag: palette.teal, typo: false },
    { id: 'gift', x: 3.6, tag: palette.yellow, typo: false },
  ];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The flat row of MenuItems with kind tags, before inheritance */}
      {row.map((item) => (
        <group key={item.id}>
          <Block
            position={[item.x, tree ? HIDDEN_Y : CHILD_Y, 0]}
            size={[1.4, 1.2, 1.2]}
            color={palette.violet}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[item.x, tree ? HIDDEN_Y : CHILD_Y + 0.8, 0]}
            size={[0.9, 0.2, 0.5]}
            color={item.typo && stepId === 'the-kind-string' ? palette.pink : item.tag}
            highlighted={highlight.has('tags')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* object: the class every class inherits from, shown for the MRO */}
      <Block
        position={[-0.9, mroShown ? PARENT_Y + 1.9 : HIDDEN_Y, -1]}
        size={[1.2, 0.8, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('object')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.9, mroShown ? PARENT_Y + 1.15 : HIDDEN_Y, -1]}
        size={[0.14, 0.7, 0.14]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* MenuItem, the parent */}
      <Block
        position={[-0.9, tree ? PARENT_Y : HIDDEN_Y, -1]}
        size={[1.8, 1.2, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('menu-item')}
        reducedMotion={reducedMotion}
      />
      {/* The links down from MenuItem: a crossbar, then one drop to each child */}
      <Block
        position={[0.6, tree ? PARENT_Y - 1 : HIDDEN_Y, -1]}
        size={[6, 0.14, 0.14]}
        color={palette.slate}
        highlighted={highlight.has('links')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.9, tree ? PARENT_Y - 0.8 : HIDDEN_Y, -1]}
        size={[0.14, 0.4, 0.14]}
        color={palette.slate}
        highlighted={highlight.has('links')}
        reducedMotion={reducedMotion}
      />
      {[DRINK_X, FOOD_X].map((x) => (
        <Block
          key={`link-${x}`}
          position={[x, tree ? (PARENT_Y - 1 + CHILD_Y + 0.6) / 2 : HIDDEN_Y, -1]}
          size={[0.14, PARENT_Y - 1 - CHILD_Y - 0.6, 0.14]}
          color={palette.slate}
          highlighted={highlight.has('links')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Drink and Food, the children */}
      <Block
        position={[DRINK_X, tree ? CHILD_Y : HIDDEN_Y, -1]}
        size={[1.6, 1.2, 1.2]}
        color={palette.orange}
        highlighted={highlight.has('drink')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FOOD_X, tree ? CHILD_Y : HIDDEN_Y, -1]}
        size={[1.6, 1.2, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('food')}
        reducedMotion={reducedMotion}
      />

      {/* A lamp on the front of each child: its overridden unit_price() and label() */}
      <Block
        position={[DRINK_X, tree ? CHILD_Y : HIDDEN_Y, -0.3]}
        size={[0.5, 0.5, 0.2]}
        color={overridden ? palette.yellow : palette.floor}
        highlighted={highlight.has('drink-lamp')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FOOD_X, tree ? CHILD_Y : HIDDEN_Y, -0.3]}
        size={[0.5, 0.5, 0.2]}
        color={overridden ? palette.yellow : palette.floor}
        highlighted={highlight.has('food-lamp')}
        reducedMotion={reducedMotion}
      />

      {/* The gift card: a plain MenuItem, hanging straight from the parent */}
      <Block
        position={[GIFT_X, giftCardShown ? (PARENT_Y - 1 + CHILD_Y + 0.4) / 2 : HIDDEN_Y, -1]}
        size={[0.14, PARENT_Y - 1 - CHILD_Y - 0.4, 0.14]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[GIFT_X, giftCardShown ? CHILD_Y : HIDDEN_Y, -1]}
        size={[1.2, 0.8, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('gift-card')}
        reducedMotion={reducedMotion}
      />

      {/* The MRO: stepping stones from Drink up to MenuItem and on to object */}
      {MRO_STONES.map(([x, y], i) => (
        <Block
          key={`mro-${i}`}
          position={[x, mroShown ? y : HIDDEN_Y, 0]}
          size={[0.35, 0.12, 0.35]}
          color={palette.slate}
          highlighted={highlight.has('mro')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The receipt, and the type-check gate in front of it, left for Lesson 6 */}
      <Block
        position={[0, gateShown ? 0.4 : HIDDEN_Y, 3]}
        size={[1.2, 0.8, 0.8]}
        color={palette.floor}
        reducedMotion={reducedMotion}
      />
      {[-0.9, 0, 0.9].map((x) => (
        <Block
          key={`gate-${x}`}
          position={[x, gateShown ? 0.5 : HIDDEN_Y, 2]}
          size={[0.2, 1, 0.2]}
          color={palette.pink}
          highlighted={highlight.has('type-chain')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[0, gateShown ? 1.05 : HIDDEN_Y, 2]}
        size={[2.2, 0.15, 0.2]}
        color={palette.pink}
        highlighted={highlight.has('type-chain')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
