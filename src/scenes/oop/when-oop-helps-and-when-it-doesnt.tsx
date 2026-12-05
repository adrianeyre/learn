import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './when-oop-helps-and-when-it-doesnt.meta';

/**
 * Object-Oriented Programming · When OOP Helps (and When It Doesn't) — a slate rail is a sliding scale with three
 * pads: teal (a plain function), yellow (a dataclass) and violet (a class with behaviour). The café's pieces stand
 * on the pads. Two pink blocks, PriceFormatter and ReceiptPrinter, start on the class pad with a one-method stub,
 * get and set tabs and (for PriceFormatter) a Formatter layer; they slide back to the function pad and turn teal,
 * then four signposts light up beyond the rail for the Courses to take next.
 */

const ORDER = [
  'a-teammates-change',
  'classes-with-one-method',
  'getters-and-setters',
  'deep-hierarchies',
  'objects-or-functions',
  'simplify-and-review',
  'where-next',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const PADS = [
  { x: -4.5, color: palette.teal },
  { x: 0, color: palette.yellow },
  { x: 4.5, color: palette.violet },
] as const;
/** The two needless classes: where they stand on the class pad, and where they slide back to as functions. */
const NEEDLESS = [
  { id: 'price-formatter', classX: 3.3, functionX: -5.4, abc: true },
  { id: 'receipt-printer', classX: 4.4, functionX: -4.2, abc: false },
] as const;
const SIGNPOSTS = [palette.violet, palette.orange, palette.teal, palette.yellow] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const arrived = stepId !== null;
  const simplified = reached(stepId, 'simplify-and-review');
  const onwards = reached(stepId, 'where-next');

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The sliding scale: a rail and three pads */}
      <Block position={[0, 0.08, 1.6]} size={[13.5, 0.15, 0.3]} color={palette.slate} reducedMotion={reducedMotion} />
      {PADS.map((pad) => (
        <Block
          key={`pad-${pad.x}`}
          position={[pad.x, 0.05, 0]}
          size={[4, 0.1, 2.4]}
          color={pad.color}
          opacity={0.6}
          highlighted={highlight.has('pads')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Plain function: row */}
      <Block position={[-3.4, 0.4, 0.5]} size={[0.6, 0.6, 0.6]} color={palette.teal} reducedMotion={reducedMotion} />

      {/* Dataclasses: Milk and Extra (plain values), Drink and Food (values with their own methods) */}
      {[-1.2, -0.5].map((x) => (
        <Block
          key={`value-${x}`}
          position={[x, 0.3, 0.3]}
          size={[0.5, 0.5, 0.5]}
          color={palette.yellow}
          reducedMotion={reducedMotion}
        />
      ))}
      {[0.5, 1.3].map((x) => (
        <group key={`item-${x}`}>
          <Block
            position={[x, 0.45, 0.3]}
            size={[0.6, 0.8, 0.6]}
            color={palette.yellow}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[x, 0.95, 0.3]}
            size={[0.25, 0.2, 0.25]}
            color={palette.orange}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* Classes with behaviour: Order, and PaymentMethod over Card, Cash and LoyaltyVoucher */}
      <Block position={[3, 0.7, 0.6]} size={[0.9, 1.3, 0.9]} color={palette.violet} reducedMotion={reducedMotion} />
      <Block position={[5.6, 1.4, 0.5]} size={[1.6, 0.35, 0.6]} color={palette.violet} reducedMotion={reducedMotion} />
      {[5, 5.6, 6.2].map((x) => (
        <Block
          key={`payment-${x}`}
          position={[x, 0.5, 0.5]}
          size={[0.45, 0.9, 0.45]}
          color={palette.violet}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The two needless classes, and what made them needless */}
      {NEEDLESS.map((n) => {
        const x = simplified ? n.functionX : n.classX;
        return (
          <group key={n.id}>
            <Block
              position={[x, arrived ? 0.45 : HIDDEN_Y, -0.6]}
              size={[0.7, 0.8, 0.7]}
              color={simplified ? palette.teal : palette.pink}
              highlighted={highlight.has(n.id)}
              reducedMotion={reducedMotion}
            />
            {/* Its one working method */}
            <Block
              position={[x, arrived && !simplified ? 0.95 : HIDDEN_Y, -0.6]}
              size={[0.25, 0.2, 0.25]}
              color={palette.orange}
              highlighted={highlight.has('one-method')}
              reducedMotion={reducedMotion}
            />
            {/* Get and set tabs */}
            {[-1, 1].map((side) => (
              <Block
                key={`tab-${side}`}
                position={[x + side * 0.45, arrived && !simplified ? 0.45 : HIDDEN_Y, -0.6]}
                size={[0.15, 0.4, 0.4]}
                color={palette.pink}
                highlighted={highlight.has('tabs')}
                reducedMotion={reducedMotion}
              />
            ))}
            {/* Formatter: an abstract base class with only one child */}
            {n.abc && (
              <Block
                position={[x, arrived && !simplified ? 1.35 : HIDDEN_Y, -0.6]}
                size={[0.9, 0.3, 0.9]}
                color={palette.slate}
                highlighted={highlight.has('formatter-abc')}
                reducedMotion={reducedMotion}
              />
            )}
          </group>
        );
      })}

      {/* Where next: SOLID, Design Patterns, Domain-Driven Design, Functional Programming Concepts */}
      {SIGNPOSTS.map((colour, i) => (
        <group key={`signpost-${i}`}>
          <Block
            position={[-3 + i * 2, onwards ? 0.9 : HIDDEN_Y, -3]}
            size={[0.15, 1.8, 0.15]}
            color={palette.slate}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[-3 + i * 2, onwards ? 1.8 : HIDDEN_Y, -2.9]}
            size={[1.4, 0.5, 0.1]}
            color={colour}
            highlighted={highlight.has('signposts')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
