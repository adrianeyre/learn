import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './encapsulation.meta';

/**
 * Object-Oriented Programming · Encapsulation — a latte MenuItem (orange, with a yellow price tag) and an Order
 * (a grey tray of latte cubes). Pink bad values drop straight in, then yellow rule plates and see-through violet
 * shells appear, teal gates bounce the bad values onto the floor, a pink value slips in through the back past a
 * slate underscore, and the order's two lattes merge into one stack while an orange receipt outside carries on.
 */

const ORDER = [
  'holes-in-the-shell',
  'invariants',
  'properties-guard-the-price',
  'guard-the-quantity',
  'private-names',
  'change-the-inside',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2.5;
const ITEM_X = -3;
const ORDER_X = 2;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const holes = reached(stepId, 'holes-in-the-shell');
  const ruled = reached(stepId, 'invariants');
  const priceGuarded = reached(stepId, 'properties-guard-the-price');
  const quantityGuarded = reached(stepId, 'guard-the-quantity');
  const trusted = reached(stepId, 'private-names');
  const changed = reached(stepId, 'change-the-inside');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Rules: yellow plates under both objects */}
      <Block
        position={[ITEM_X, ruled ? 0.03 : HIDDEN_Y, 0]}
        size={[2.2, 0.06, 2.2]}
        color={palette.yellow}
        highlighted={highlight.has('rules')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ORDER_X, ruled ? 0.03 : HIDDEN_Y, 0]}
        size={[3.6, 0.06, 2.6]}
        color={palette.yellow}
        highlighted={highlight.has('rules')}
        reducedMotion={reducedMotion}
      />

      {/* The latte MenuItem and its price tag */}
      <Block position={[ITEM_X, 0.7, 0]} size={[1.1, 1.1, 1.1]} color={palette.orange} reducedMotion={reducedMotion} />
      <Block position={[ITEM_X, 1.4, 0]} size={[0.6, 0.3, 0.6]} color={palette.yellow} reducedMotion={reducedMotion} />

      {/* The Order: a tray, and its latte lines. At the end the second latte stacks on the first. */}
      <Block position={[ORDER_X, 0.2, 0]} size={[2.6, 0.2, 1.6]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block
        position={[ORDER_X - 0.8, 0.55, 0]}
        size={[0.5, 0.5, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('inside')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[changed ? ORDER_X - 0.8 : ORDER_X, changed ? 1.05 : 0.55, 0]}
        size={[0.5, 0.5, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('inside')}
        reducedMotion={reducedMotion}
      />

      {/* Shells: see-through violet, round each object */}
      <Block
        position={[ITEM_X, ruled ? 1 : HIDDEN_Y - 1, 0]}
        size={[1.8, 2, 1.8]}
        color={palette.violet}
        opacity={0.28}
        highlighted={highlight.has('shells')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ORDER_X, ruled ? 1 : HIDDEN_Y - 1, 0]}
        size={[3.2, 2, 2.2]}
        color={palette.violet}
        opacity={0.28}
        highlighted={highlight.has('shells')}
        reducedMotion={reducedMotion}
      />

      {/* Gates: the price setter, and Order.add */}
      <Block
        position={[ITEM_X, priceGuarded ? 1 : HIDDEN_Y, 0.96]}
        size={[0.7, 0.9, 0.12]}
        color={palette.teal}
        highlighted={highlight.has('price-gate')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ORDER_X, quantityGuarded ? 1 : HIDDEN_Y, 1.16]}
        size={[0.8, 0.9, 0.12]}
        color={palette.teal}
        highlighted={highlight.has('add-door')}
        reducedMotion={reducedMotion}
      />

      {/* Bad values: -50 lands on the price tag until the setter bounces it out; 0 lands in the order until add does */}
      <Block
        position={
          priceGuarded ? [ITEM_X - 1.2, 0.2, 2.2] : holes ? [ITEM_X + 0.15, 1.75, 0] : [ITEM_X + 0.15, HIDDEN_Y, 0]
        }
        size={[0.35, 0.35, 0.35]}
        color={palette.pink}
        highlighted={highlight.has('bad-values') || highlight.has('bad-price')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={
          quantityGuarded ? [ORDER_X + 1.6, 0.2, 2.4] : holes ? [ORDER_X + 0.8, 0.55, 0] : [ORDER_X + 0.8, HIDDEN_Y, 0]
        }
        size={[0.4, 0.4, 0.4]}
        color={palette.pink}
        highlighted={highlight.has('bad-values') || highlight.has('bad-quantity')}
        reducedMotion={reducedMotion}
      />

      {/* Python trusts the caller: a slate underscore at the back, and a pink value slipping in past it */}
      <Block
        position={[ITEM_X, trusted ? 0.15 : HIDDEN_Y, -0.96]}
        size={[0.7, 0.1, 0.12]}
        color={palette.slate}
        highlighted={highlight.has('underscore')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ITEM_X - 0.15, trusted ? 1.75 : HIDDEN_Y, trusted ? -0.1 : -1.6]}
        size={[0.25, 0.25, 0.25]}
        color={palette.pink}
        highlighted={highlight.has('back-door')}
        reducedMotion={reducedMotion}
      />

      {/* The receipt outside the order, asking for lines() with a teal message */}
      <Block
        position={[ORDER_X, changed ? 0.6 : HIDDEN_Y, 3.4]}
        size={[0.9, 1.2, 0.9]}
        color={palette.orange}
        highlighted={highlight.has('receipt')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ORDER_X, changed ? 1 : HIDDEN_Y, 2.3]}
        size={[0.3, 0.3, 0.3]}
        color={palette.teal}
        highlighted={highlight.has('receipt')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
