import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './refactoring-with-solid.meta';

/**
 * SOLID Principles · Refactoring with SOLID — six grey parts packed into one big block (the class that does
 * everything) on a safety net of tests. Smells glow on top; then the parts pull apart into coloured parts with
 * one job each, a flag for each principle lights up over the part it changed, and finally a small loyalty
 * discount plugs in beside the discounts without moving anything else.
 */

const PART = 0.9;
const Y = PART / 2 + 0.1;

interface Part {
  id: string;
  color: string;
  /** Where it sits when packed into the tangled block. */
  packed: Vec3;
  /** Where it sits once refactored. */
  split: Vec3;
}

const PARTS: readonly Part[] = [
  { id: 'menu', color: palette.teal, packed: [-PART, Y, 0], split: [-2.6, Y, 0] },
  { id: 'pricing', color: palette.violet, packed: [0, Y, 0], split: [0, Y, 0] },
  { id: 'discounts', color: palette.orange, packed: [PART, Y, 0], split: [2.6, Y, 0] },
  { id: 'payments', color: palette.pink, packed: [-PART, Y, -PART], split: [-2.6, Y, -2.4] },
  { id: 'kitchen', color: palette.yellow, packed: [0, Y, -PART], split: [0, Y, -2.4] },
  { id: 'printer', color: palette.teal, packed: [PART, Y, -PART], split: [2.6, Y, -2.4] },
];

/** Which part each principle's flag sits over. */
const FLAGS: readonly string[] = ['menu', 'discounts', 'payments', 'kitchen', 'printer'];

const SPLIT_STEPS = new Set(['small-steps', 'the-payoff']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const split = stepId !== null && SPLIT_STEPS.has(stepId);
  const smells = stepId === 'smells-to-principles';
  const payoff = stepId === 'the-payoff';

  return (
    <>
      <Lights />
      <Floor />

      {/* The safety net of tests: a flat, see-through slab under the code */}
      <Block
        position={[0, 0.06, -1.2]}
        size={split ? [7.4, 0.08, 4.4] : [3.4, 0.08, 2.6]}
        color={palette.teal}
        opacity={0.55}
        highlighted={highlight.has('net')}
        reducedMotion={reducedMotion}
      />

      {/* The café's parts: grey and packed together, then coloured and pulled apart */}
      {PARTS.map((part) => (
        <Block
          key={part.id}
          position={split ? part.split : [part.packed[0], part.packed[1], part.packed[2] - 0.2]}
          size={[PART, PART, PART]}
          color={split ? part.color : palette.slate}
          highlighted={highlight.has(part.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Code smells: small cubes on top of the tangled block */}
      {smells
        ? PARTS.slice(0, 5).map((part) => (
            <Block
              key={`smell-${part.id}`}
              position={[part.packed[0] * 0.9, PART + 0.35, part.packed[2] - 0.2]}
              size={[0.3, 0.3, 0.3]}
              color={palette.pink}
              highlighted={highlight.has('smells')}
              reducedMotion={reducedMotion}
            />
          ))
        : null}

      {/* A flag for each principle over the part its step changed: S, O, L, I, D */}
      {split
        ? FLAGS.map((id) => {
            const part = PARTS.find((p) => p.id === id)!;
            return (
              <group key={`flag-${id}`}>
                <Block
                  position={[part.split[0], PART + 0.75, part.split[2]]}
                  size={[0.06, 0.6, 0.06]}
                  color={palette.slate}
                  reducedMotion={reducedMotion}
                />
                <Block
                  position={[part.split[0] + 0.25, PART + 0.95, part.split[2]]}
                  size={[0.5, 0.3, 0.06]}
                  color={palette.yellow}
                  highlighted={highlight.has('principles')}
                  reducedMotion={reducedMotion}
                />
              </group>
            );
          })
        : null}

      {/* The payoff: a new loyalty discount plugs in beside the discounts */}
      {payoff ? (
        <Block
          position={[3.9, 0.4, 0]}
          size={[0.6, 0.6, 0.6]}
          color={palette.pink}
          highlighted={highlight.has('loyalty')}
          reducedMotion={reducedMotion}
        />
      ) : null}
    </>
  );
}

export default defineScene({ ...meta, Model });
