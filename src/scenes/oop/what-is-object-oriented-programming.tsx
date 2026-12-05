import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './what-is-object-oriented-programming.meta';

/**
 * Object-Oriented Programming · What Is Object-Oriented Programming? — three yellow dictionary slabs and three
 * orange function blocks drift apart on the floor (procedural code), then snap together in pairs inside violet
 * glass shells (objects). A slate till base appears, pink warning cubes rise over the loose dictionaries, four
 * pillars rise behind the objects, and a lock, a plate and an underscore stand for private, interface and Python's
 * convention.
 */

const ORDER = [
  'a-till-made-of-dictionaries',
  'objects-bundle-data-and-behaviour',
  'build-the-till',
  'where-change-is-risky',
  'the-four-pillars',
  'python-java-and-csharp',
] as const;

type StepName = (typeof ORDER)[number];

function indexOf(stepId: string | null): number {
  if (stepId === null) return -1;
  return ORDER.indexOf(stepId as StepName);
}

const HIDDEN_Y = -3;

/** Where each object sits. */
const OBJECT_X = [-3, 0, 3] as const;
/**
 * Each pair: where it sits once it's an object (x), and where its loose pieces drift to when they're apart: the
 * data at the front and the functions at the back, mixed up.
 */
const PAIRS = [
  { x: OBJECT_X[0], dx: -4, dz: 2.4, fx: 3.4, fz: -2.2 },
  { x: OBJECT_X[1], dx: 0.4, dz: 2.8, fx: -3.9, fz: -2.6 },
  { x: OBJECT_X[2], dx: 4.2, dz: 2.2, fx: 1, fz: -2.9 },
] as const;

const PILLARS = [
  { x: -3.9, color: palette.teal },
  { x: -1.3, color: palette.violet },
  { x: 1.3, color: palette.orange },
  { x: 3.9, color: palette.pink },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = indexOf(stepId);
  const together = step === 1 || step >= 4;
  const tillShown = step >= 2;
  const risky = step === 3;
  const pillarsShown = step >= 4;
  const languages = step >= 5;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The till: a slate base under everything, from the Practice Repository Step on */}
      <Block
        position={[0, tillShown ? 0.05 : HIDDEN_Y, 0]}
        size={[10.5, 0.1, 7]}
        color={palette.slate}
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
        opacity={0.35}
      />

      {PAIRS.map(({ x, dx, dz, fx, fz }) => {
        return (
          <group key={`pair-${x}`}>
            {/* Data: a yellow dictionary slab */}
            <Block
              position={together ? [x, 1.3, 0] : [dx, 0.25, dz]}
              size={[1.2, 0.25, 0.9]}
              color={palette.yellow}
              highlighted={highlight.has('dictionaries') || highlight.has('objects')}
              reducedMotion={reducedMotion}
            />
            {/* Behaviour: an orange function block */}
            <Block
              position={together ? [x, 0.65, 0] : [fx, 0.5, fz]}
              size={[1, 0.9, 0.9]}
              color={palette.orange}
              highlighted={highlight.has('functions') || highlight.has('objects')}
              reducedMotion={reducedMotion}
            />
            {/* The object: a violet glass shell around the pair */}
            <Block
              position={[x, together ? 0.95 : HIDDEN_Y, 0]}
              size={[1.8, 1.8, 1.6]}
              color={palette.violet}
              highlighted={highlight.has('objects')}
              reducedMotion={reducedMotion}
              opacity={0.3}
            />
            {/* Risk: a pink cube over each loose dictionary */}
            <Block
              position={[dx, risky ? 1.1 : HIDDEN_Y, dz]}
              size={[0.4, 0.4, 0.4]}
              color={palette.pink}
              highlighted={highlight.has('risks')}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* The four pillars, and the roof they hold up */}
      {PILLARS.map((pillar) => (
        <Block
          key={`pillar-${pillar.x}`}
          position={[pillar.x, pillarsShown ? 1.6 : HIDDEN_Y - 1, -2.6]}
          size={[0.6, 3.2, 0.6]}
          color={pillar.color}
          highlighted={highlight.has('pillars')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[0, pillarsShown ? 3.35 : HIDDEN_Y, -2.6]}
        size={[9.2, 0.3, 1]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* Java and C#: a lock for private, a plate for interface. Python: a small underscore */}
      <Block
        position={[OBJECT_X[0], languages ? 2.15 : HIDDEN_Y, 0]}
        size={[0.6, 0.5, 0.3]}
        color={palette.slate}
        highlighted={highlight.has('lock')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[OBJECT_X[1], languages ? 0.95 : HIDDEN_Y, 0.95]}
        size={[1.4, 1.4, 0.08]}
        color={palette.teal}
        highlighted={highlight.has('interface')}
        reducedMotion={reducedMotion}
        opacity={0.6}
      />
      <Block
        position={[OBJECT_X[2], languages ? 2.0 : HIDDEN_Y, 0]}
        size={[0.6, 0.1, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('underscore')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
