import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './special-methods-and-dataclasses.meta';

/**
 * Object-Oriented Programming · Special Methods & Dataclasses — two identical receipt slips (orange) stand side by
 * side, each under its own violet name post: two objects. A bar between them is pink until __eq__ makes them equal,
 * then teal. Yellow label plates stand for __repr__ and __str__, teal hash tags lead to one pigeonhole in a slate
 * wall, five menu blocks line up cheapest first, pale frost caps freeze the slips, field blocks stack beside the
 * first, and the order's two x1 lines merge into one x2 while two Order boxes keep their own posts.
 */

const ORDER = [
  'two-equal-drinks',
  'repr-and-str',
  'eq-and-hash',
  'lt-and-sorting',
  'dataclasses',
  'field-and-defaults',
  'the-till-as-dataclasses',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const SLIPS = [-1.6, 1.6] as const;
/** The menu, cheapest first: tea, scone, cappuccino, latte, toastie, each as tall as its price. */
const MENU_PRICES = [2.2, 2.5, 3.1, 3.2, 4.5] as const;
const FIELD_COLOURS = [palette.yellow, palette.teal, palette.violet, palette.violet, palette.violet] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const compared = reached(stepId, 'two-equal-drinks');
  const labelled = reached(stepId, 'repr-and-str');
  const equal = reached(stepId, 'eq-and-hash');
  const sorted = reached(stepId, 'lt-and-sorting');
  const frozen = reached(stepId, 'dataclasses');
  const fielded = reached(stepId, 'field-and-defaults');
  const merged = reached(stepId, 'the-till-as-dataclasses');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {SLIPS.map((x, i) => (
        <group key={`slip-${i}`}>
          {/* The receipt slip: the same data in both */}
          <Block position={[x, 1, 0]} size={[1.4, 2, 0.2]} color={palette.orange} reducedMotion={reducedMotion} />
          {/* Its own name post: first, second */}
          <Block position={[x, 2.6, 0]} size={[0.12, 1.2, 0.12]} color={palette.violet} reducedMotion={reducedMotion} />
          <Block
            position={[x, 3.3, 0]}
            size={[0.35, 0.35, 0.35]}
            color={palette.violet}
            reducedMotion={reducedMotion}
          />
          {/* __repr__ and __str__: a label plate on the front */}
          <Block
            position={[x, labelled ? 1.3 : HIDDEN_Y, 0.15]}
            size={[1.1, 0.5, 0.06]}
            color={palette.yellow}
            highlighted={highlight.has('plates')}
            reducedMotion={reducedMotion}
          />
          {/* __hash__: a matching tag behind each slip */}
          <Block
            position={[x, equal ? 2.2 : HIDDEN_Y, -0.4]}
            size={[0.3, 0.3, 0.3]}
            color={palette.teal}
            highlighted={highlight.has('hash-tags')}
            reducedMotion={reducedMotion}
          />
          {/* frozen=True: a pale frost cap */}
          <Block
            position={[x, frozen ? 2.1 : HIDDEN_Y, 0]}
            size={[1.5, 0.15, 0.35]}
            color={palette.floor}
            opacity={0.7}
            highlighted={highlight.has('frost')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* == between them: pink while it only checks identity, teal once __eq__ compares values */}
      <Block
        position={[0, compared ? 1 : HIDDEN_Y, 0]}
        size={[1.8, 0.2, 0.2]}
        color={equal ? palette.teal : palette.pink}
        highlighted={highlight.has('equals-bar')}
        reducedMotion={reducedMotion}
      />

      {/* The dictionary's pigeonholes, with the one both hashes lead to */}
      {[-1, 0, 1].map((col) =>
        [0, 1, 2].map((row) => (
          <Block
            key={`hole-${col}-${row}`}
            position={[col * 0.7, equal ? 0.5 + row * 0.7 : HIDDEN_Y, -2.5]}
            size={[0.6, 0.6, 0.3]}
            color={col === 0 && row === 2 ? palette.teal : palette.slate}
            highlighted={highlight.has('pigeonholes') && col === 0 && row === 2}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The order's lines: two x1 lines, merged into one x2 at the end */}
      <Block
        position={[4.6, compared ? (merged ? 0.4 : 0.25) : HIDDEN_Y, 0]}
        size={merged ? [1.6, 0.8, 0.5] : [1.6, 0.4, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('order-lines')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.6, compared && !merged ? 0.8 : HIDDEN_Y, 0]}
        size={[1.6, 0.4, 0.5]}
        color={palette.yellow}
        highlighted={highlight.has('order-lines')}
        reducedMotion={reducedMotion}
      />

      {/* The menu, sorted cheapest first by __lt__ */}
      {MENU_PRICES.map((price, i) => (
        <Block
          key={`menu-${i}`}
          position={[-2.4 + i * 1.2, sorted ? (price * 0.3) / 2 : HIDDEN_Y, 2.6]}
          size={[0.8, price * 0.3, 0.8]}
          color={i === 3 ? palette.orange : palette.violet}
          highlighted={highlight.has('menu')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The first slip's fields: name, price, then size, milk and extras with defaults */}
      {FIELD_COLOURS.map((colour, i) => (
        <Block
          key={`field-${i}`}
          position={[-3.2, fielded ? 0.2 + i * 0.4 : HIDDEN_Y, 0]}
          size={[0.7, 0.35, 0.5]}
          color={colour}
          highlighted={highlight.has('fields')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Two Order boxes, each with its own post: identity matters for an order */}
      {[4, 5.6].map((x) => (
        <group key={`order-${x}`}>
          <Block
            position={[x, merged ? 0.5 : HIDDEN_Y, -1.8]}
            size={[1, 1, 1]}
            color={palette.slate}
            highlighted={highlight.has('orders')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[x, merged ? 1.6 : HIDDEN_Y, -1.8]}
            size={[0.12, 1.2, 0.12]}
            color={palette.violet}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
