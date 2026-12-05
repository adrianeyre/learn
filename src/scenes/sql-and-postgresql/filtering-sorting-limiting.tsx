import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './filtering-sorting-limiting.meta';

/**
 * SQL & PostgreSQL · Filtering, Sorting & Limiting — ten menu items stand in a row as bars whose height is their
 * price (violet coffee, teal tea, pink cakes). WHERE sinks the bars that fail its test, BETWEEN shows two yellow
 * rails, LIKE tags the lattes, IS NULL keeps the two bars with an empty glass cap, ORDER BY lines the bars up by
 * height, and a glass frame holds the page LIMIT and OFFSET choose. Five stations along the back are the clauses.
 */

type Category = 'coffee' | 'tea' | 'cakes';

interface Item {
  category: Category;
  price: number;
  latte: boolean;
  nullCap: boolean;
}

const ITEMS: Item[] = [
  { category: 'coffee', price: 2.2, latte: false, nullCap: false }, // Espresso
  { category: 'tea', price: 3.4, latte: true, nullCap: false }, // Chai latte
  { category: 'coffee', price: 3.2, latte: false, nullCap: true }, // Flat white
  { category: 'cakes', price: 3.75, latte: false, nullCap: false }, // Carrot cake
  { category: 'coffee', price: 3.3, latte: true, nullCap: false }, // Latte
  { category: 'tea', price: 2.5, latte: false, nullCap: false }, // English breakfast tea
  { category: 'coffee', price: 3.9, latte: true, nullCap: false }, // Pumpkin spice latte
  { category: 'cakes', price: 3.2, latte: false, nullCap: false }, // Chocolate brownie
  { category: 'tea', price: 2.4, latte: false, nullCap: true }, // Peppermint tea
  { category: 'coffee', price: 3.6, latte: false, nullCap: false }, // Mocha
];

const COLOURS: Record<Category, string> = { coffee: palette.violet, tea: palette.teal, cakes: palette.pink };
const SPACING = 0.8;
const HIDDEN = -3;
const STATIONS = ['from', 'where', 'select', 'order', 'limit'];

/** Bar height for a price: £2 is short, £4 is tall. */
function height(price: number): number {
  return 0.4 + (price - 2) * 1.1;
}

function xAt(i: number): number {
  return (i - (ITEMS.length - 1) / 2) * SPACING;
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';

  // Which items are kept, by step.
  const keep = (item: Item): boolean => {
    switch (step) {
      case 'where':
        return item.category === 'coffee';
      case 'and-or-not':
        return (item.category === 'tea' || item.category === 'cakes') && item.price < 3.3;
      case 'in-and-between':
        return item.price >= 3.2 && item.price <= 3.4;
      case 'like':
        return item.latte;
      case 'is-null':
        return item.nullCap;
      case 'clause-order':
        return item.category === 'coffee';
      default:
        return true;
    }
  };

  // Sorted steps line the bars up by price; clause-order sorts dearest first.
  const indexes = ITEMS.map((_, i) => i);
  const priceOf = (i: number): number => ITEMS[i]?.price ?? 0;
  const sorted = ['order-by', 'limit-offset'].includes(step)
    ? [...indexes].sort((a, b) => priceOf(a) - priceOf(b) || a - b)
    : step === 'clause-order'
      ? indexes.filter((i) => ITEMS[i] !== undefined && keep(ITEMS[i])).sort((a, b) => priceOf(b) - priceOf(a))
      : indexes;
  const slot = (i: number): number => {
    const at = sorted.indexOf(i);
    return at >= 0 ? at : i;
  };

  // The page frame: OFFSET 5 LIMIT 5 on the sorted menu, or LIMIT 3 at the end.
  const frame =
    step === 'limit-offset' ? { start: 5, count: 5 } : step === 'clause-order' ? { start: 0, count: 3 } : null;
  const inFrame = (i: number): boolean => !frame || (slot(i) >= frame.start && slot(i) < frame.start + frame.count);
  const frameCentre = frame ? (xAt(frame.start) + xAt(frame.start + frame.count - 1)) / 2 : 0;
  const frameWidth = frame ? frame.count * SPACING : 1;

  const lit = (name: string): boolean => highlight.has(name);

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The stations along the back: FROM, WHERE, SELECT, ORDER BY, LIMIT/OFFSET */}
      {STATIONS.map((station, i) => (
        <Block
          key={station}
          position={[(i - 2) * 1.6, 0.3, -2.2]}
          size={[1.2, 0.6, 0.5]}
          color={palette.slate}
          highlighted={
            lit('stations') ||
            (station === 'where' && lit('station-where')) ||
            (station === 'order' && lit('station-order')) ||
            (station === 'limit' && lit('station-limit'))
          }
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The bars: one per menu item */}
      {ITEMS.map((item, i) => {
        const h = height(item.price);
        const kept = keep(item);
        const x = xAt(slot(i));
        return (
          <Block
            key={`bar-${i}`}
            position={[x, kept ? h / 2 : HIDDEN, 0]}
            size={[0.55, h, 0.55]}
            color={COLOURS[item.category]}
            opacity={inFrame(i) ? 1 : 0.3}
            highlighted={kept && lit('kept') && step !== ''}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Caps on top of each bar: a value, or an empty glass slot for NULL (only in the IS NULL shot) */}
      {ITEMS.map((item, i) => {
        const shown = step === 'is-null' || (step === 'like' && item.latte);
        const h = height(item.price);
        const isNullSlot = step === 'is-null' && item.nullCap;
        return (
          <Block
            key={`cap-${i}`}
            position={[xAt(slot(i)), shown ? h + 0.12 : HIDDEN, 0]}
            size={[0.55, 0.2, 0.55]}
            color={isNullSlot ? '#ffffff' : step === 'like' ? palette.yellow : palette.orange}
            opacity={isNullSlot ? 0.3 : 1}
            highlighted={isNullSlot && lit('null-slots')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* BETWEEN's two rails at 3.20 and 3.40 */}
      {[3.2, 3.4].map((price) => (
        <Block
          key={`rail-${price}`}
          position={[0, step === 'in-and-between' ? height(price) : HIDDEN, 0.45]}
          size={[ITEMS.length * SPACING, 0.04, 0.06]}
          color={palette.yellow}
          highlighted={lit('range')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The page frame for LIMIT and OFFSET */}
      <Block
        position={[frameCentre, frame ? 0.02 : HIDDEN, 0]}
        size={[frameWidth, 0.04, 1.1]}
        color={palette.yellow}
        highlighted={lit('window')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
