import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './composition-over-inheritance.meta';

/**
 * Object-Oriented Programming · Composition over Inheritance — a class tree grows forward from a slate MenuItem and
 * an orange Drink: Latte and Cappuccino, their yellow oat-milk and violet extra-shot children, and two-coloured
 * grandchildren. A field of small pink cubes bursts out (the classes more options would need), then everything but
 * MenuItem and Drink sinks, a shelf of parts appears, and the parts stack onto a latte, a cappuccino and a tea.
 */

const ORDER = [
  'options-the-hard-way',
  'why-the-tree-is-brittle',
  'has-a-not-is-a',
  'delegate-to-the-parts',
  'choosing-inheritance-or-composition',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const CLASS_SIZE: [number, number, number] = [1, 0.6, 0.6];

/** The option classes at lesson-8-start: where each stands in the tree, and its colours (two for a mix). */
const TREE = [
  { id: 'latte', position: [-2, -1], colors: [palette.orange] },
  { id: 'cappuccino', position: [2, -1], colors: [palette.orange] },
  { id: 'oat-latte', position: [-3, 0.2], colors: [palette.yellow] },
  { id: 'extra-shot-latte', position: [-1, 0.2], colors: [palette.violet] },
  { id: 'oat-cappuccino', position: [1, 0.2], colors: [palette.yellow] },
  { id: 'extra-shot-cappuccino', position: [3, 0.2], colors: [palette.violet] },
  { id: 'oat-extra-shot-latte', position: [-3, 1.4], colors: [palette.yellow, palette.violet] },
  { id: 'oat-extra-shot-cappuccino', position: [1, 1.4], colors: [palette.yellow, palette.violet] },
] as const;

/** The 28 more classes soya milk, syrup and options on tea would need: a 7 × 4 field of small cubes. */
const EXPLOSION = Array.from({ length: 28 }, (_, i) => ({ x: -3 + (i % 7), z: 2.6 + Math.floor(i / 7) * 0.7 }));

/** The parts: two milks and two extras, on a shelf to the right. */
const PARTS = [
  { id: 'oat', color: palette.yellow },
  { id: 'soya', color: palette.teal },
  { id: 'shot', color: palette.violet },
  { id: 'syrup', color: palette.pink },
] as const;

/** Three drinks at the till, and the colours of the parts each one holds, bottom to top. */
const DRINKS = [
  { id: 'latte', x: -2, parts: [palette.yellow, palette.violet] },
  { id: 'cappuccino', x: 0, parts: [palette.violet] },
  { id: 'tea', x: 2, parts: [palette.teal, palette.pink] },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const treeGrown = reached(stepId, 'options-the-hard-way');
  const exploded = reached(stepId, 'why-the-tree-is-brittle');
  const composed = reached(stepId, 'has-a-not-is-a');
  const delegated = reached(stepId, 'delegate-to-the-parts');
  const treeShown = treeGrown && !composed;

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* MenuItem and Drink: the inheritance that stays */}
      <Block
        position={[0, 0.3, -3.4]}
        size={CLASS_SIZE}
        color={palette.slate}
        highlighted={highlight.has('menu-item')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, 0.3, -2.2]}
        size={CLASS_SIZE}
        color={palette.orange}
        highlighted={highlight.has('menu-item')}
        reducedMotion={reducedMotion}
      />
      <Block position={[0, 0.06, -2.8]} size={[0.12, 0.12, 0.6]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The option classes: one for every mix */}
      {TREE.map((node) =>
        node.colors.map((color, half) => (
          <Block
            key={`${node.id}-${half}`}
            position={[
              node.position[0] + (node.colors.length === 2 ? (half === 0 ? -0.25 : 0.25) : 0),
              treeShown ? 0.3 : HIDDEN_Y,
              node.position[1],
            ]}
            size={node.colors.length === 2 ? [0.5, 0.6, 0.6] : CLASS_SIZE}
            color={color}
            highlighted={highlight.has('option-classes')}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The class explosion: what soya milk, syrup and tea would add */}
      {EXPLOSION.map((cube, i) => (
        <Block
          key={`explosion-${i}`}
          position={[cube.x, exploded && !composed ? 0.2 : HIDDEN_Y, cube.z]}
          size={[0.4, 0.4, 0.4]}
          color={palette.pink}
          highlighted={highlight.has('explosion')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The shelf of parts: Milk and Extra objects */}
      <Block
        position={[4.6, composed ? 0.15 : HIDDEN_Y, 0]}
        size={[0.9, 0.3, 3.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      {PARTS.map((part, i) => (
        <Block
          key={part.id}
          position={[4.6, composed ? 0.5 : HIDDEN_Y, -1.2 + i * 0.8]}
          size={[0.5, 0.4, 0.5]}
          color={part.color}
          highlighted={highlight.has('parts')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Three drinks at the till, each holding its parts */}
      {DRINKS.map((drink) => (
        <group key={drink.id}>
          <Block
            position={[drink.x, delegated ? 0.4 : HIDDEN_Y, 1.4]}
            size={[0.9, 0.8, 0.9]}
            color={palette.orange}
            highlighted={highlight.has('drinks')}
            reducedMotion={reducedMotion}
          />
          {drink.parts.map((color, level) => (
            <Block
              key={`${drink.id}-part-${level}`}
              position={[drink.x, delegated ? 1 + level * 0.42 : HIDDEN_Y, 1.4]}
              size={[0.5, 0.4, 0.5]}
              color={color}
              highlighted={highlight.has('drinks')}
              reducedMotion={reducedMotion}
            />
          ))}
        </group>
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
