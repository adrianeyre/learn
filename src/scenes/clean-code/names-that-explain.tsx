import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './names-that-explain.meta';

/**
 * Clean Code · Names That Explain — five things from the café's code (order, price list, loyalty card, a function
 * and the subtotal) each wear a name tag above them. Tags start as short grey stubs, grow into whole words, take a
 * colour for their PEP 8 kind, and shed the small type blocks stuck to two of them. A pink misleading tag moves from
 * the subtotal to a new box, the real total. Last, three callers change their tags with the function, and a teal
 * light shows the tests still pass.
 */

const ORDER = [
  'names-carry-meaning',
  'reveal-intent',
  'pep-8-conventions',
  'avoid-abbreviations',
  'misleading-names',
  'dont-encode-types',
  'rename-safely',
  'compare-your-renames',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const SHORT = 0.5;
const LONG = 1.5;

/** The five things: where they stand, how big they are, what colour, and the colour of their tag by kind. */
const THINGS = [
  { x: -4, size: [1.1, 0.9, 1.1], color: palette.yellow, kind: palette.slate },
  { x: -2, size: [1.2, 0.5, 1.4], color: palette.slate, kind: palette.yellow },
  { x: 0, size: [1.0, 0.15, 0.7], color: palette.violet, kind: palette.violet },
  { x: 2, size: [0.9, 0.9, 0.9], color: palette.orange, kind: palette.orange },
  { x: 4, size: [0.8, 0.8, 0.8], color: palette.teal, kind: palette.slate },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const longFirstTwo = reached(stepId, 'reveal-intent');
  const coloured = reached(stepId, 'pep-8-conventions');
  const spelt = reached(stepId, 'avoid-abbreviations');
  const movedTotal = reached(stepId, 'misleading-names');
  const noTypes = reached(stepId, 'dont-encode-types');
  const renamed = reached(stepId, 'rename-safely');

  function tagWidth(thing: number): number {
    if (thing === 4) return movedTotal ? LONG : SHORT;
    if (thing < 2) return longFirstTwo ? LONG : SHORT;
    return spelt ? LONG : SHORT;
  }

  function tagColor(thing: number): string {
    if (thing === 4 && !movedTotal) return palette.pink;
    return coloured ? THINGS[thing]!.kind : palette.slate;
  }

  return (
    <>
      <Lights />
      <Floor size={18} />

      {THINGS.map((thing, i) => {
        const [w, h, d] = thing.size;
        return (
          <group key={`thing-${i}`}>
            <Block position={[thing.x, h / 2, 0]} size={[w, h, d]} color={thing.color} reducedMotion={reducedMotion} />
            {/* The name tag above it */}
            <Block
              position={[thing.x, h + 0.55, 0]}
              size={[tagWidth(i), 0.3, 0.1]}
              color={tagColor(i)}
              highlighted={
                highlight.has('tags') || highlight.has(`tag-${i}`) || (i === 4 && highlight.has('misleading'))
              }
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* The type blocks stuck to the front of two tags (dict_ and lst), until they drop off */}
      {[0, 1].map((i) => (
        <Block
          key={`type-${i}`}
          position={
            noTypes ? [-3.4 + i * 2, 0.1, 1.2] : [THINGS[i]!.x - tagWidth(i) / 2 - 0.15, THINGS[i]!.size[1] + 0.55, 0]
          }
          size={[0.25, 0.25, 0.12]}
          color={palette.slate}
          highlighted={highlight.has('type-blocks')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The real total, with the old misleading tag moved onto it */}
      <Block
        position={[5.6, movedTotal ? 0.4 : HIDDEN_Y, 0]}
        size={[0.8, 0.8, 0.8]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[5.6, movedTotal ? 1.35 : HIDDEN_Y, 0]}
        size={[0.9, 0.3, 0.1]}
        color={coloured ? palette.slate : palette.pink}
        highlighted={highlight.has('misleading')}
        reducedMotion={reducedMotion}
      />

      {/* Three callers of the function: their tags always match the function's, because a rename changes them all */}
      {[0, 1, 2].map((c) => (
        <group key={`caller-${c}`}>
          <Block
            position={[0.8 + c * 1.2, stepId === null ? HIDDEN_Y : 0.25, 2.2]}
            size={[0.5, 0.5, 0.5]}
            color={palette.orange}
            highlighted={highlight.has('callers')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[0.8 + c * 1.2, stepId === null ? HIDDEN_Y : 0.75, 2.2]}
            size={[tagWidth(3) * 0.7, 0.2, 0.08]}
            color={tagColor(3)}
            highlighted={highlight.has('callers')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* The tests: a teal light on a post */}
      <Block
        position={[-1.6, renamed ? 0.6 : HIDDEN_Y, 2.4]}
        size={[0.3, 1.2, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.6, renamed ? 1.45 : HIDDEN_Y, 2.4]}
        size={[0.55, 0.45, 0.55]}
        color={palette.teal}
        highlighted={highlight.has('tests')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
