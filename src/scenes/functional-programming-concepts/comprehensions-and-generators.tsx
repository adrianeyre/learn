import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './comprehensions-and-generators.meta';

/**
 * Functional Programming Concepts · Comprehensions & Generators — on the left, a slate loop stacks grey blocks one
 * append at a time, then a whole row of teal blocks (a comprehension) appears at once, with a shorter yellow row for
 * a set and violet-and-teal pairs for a dict. On the right, a violet generator box sits beside an orange sales file
 * and hands out one orange cube at a time; the cube slides further out with each yield.
 */

const ORDER = [
  'loops-that-build-lists',
  'list-comprehensions',
  'dict-and-set-comprehensions',
  'rewrite-the-loops',
  'generator-expressions',
  'generator-functions-and-yield',
  'read-sales-with-a-generator',
  'choosing-the-right-one',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const LIST_X = -3.5;
const GEN_X = 3;
const ROW = 6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const loop = reached(stepId, 'loops-that-build-lists') && !reached(stepId, 'rewrite-the-loops');
  const list = reached(stepId, 'list-comprehensions');
  const setAndDict = reached(stepId, 'dict-and-set-comprehensions');
  const generator = reached(stepId, 'generator-expressions');
  const yielded = reached(stepId, 'generator-functions-and-yield');
  const file = reached(stepId, 'read-sales-with-a-generator');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The loop: a slate block with a short stack it appends to, one at a time */}
      <Block
        position={[LIST_X - 1.6, loop ? 0.4 : HIDDEN_Y, 1.6]}
        size={[0.8, 0.8, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('loop')}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: 3 }, (_, i) => (
        <Block
          key={`appended-${i}`}
          position={[LIST_X - 0.4, loop ? 0.2 + i * 0.42 : HIDDEN_Y, 1.6]}
          size={[0.4, 0.4, 0.4]}
          color={palette.slate}
          highlighted={highlight.has('loop')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A list comprehension: the whole row at once */}
      {Array.from({ length: ROW }, (_, i) => (
        <Block
          key={`list-${i}`}
          position={[LIST_X - 1.25 + i * 0.5, list ? 0.2 : HIDDEN_Y, 0]}
          size={[0.4, 0.4, 0.4]}
          color={palette.teal}
          highlighted={highlight.has('list')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A set comprehension: fewer blocks, duplicates gone */}
      {Array.from({ length: 4 }, (_, i) => (
        <Block
          key={`set-${i}`}
          position={[LIST_X - 0.75 + i * 0.5, setAndDict ? 0.2 : HIDDEN_Y, -1.2]}
          size={[0.4, 0.4, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('set')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A dict comprehension: key and value pairs */}
      {Array.from({ length: 3 }, (_, i) => (
        <group key={`dict-${i}`}>
          <Block
            position={[LIST_X - 1 + i * 1, setAndDict ? 0.2 : HIDDEN_Y, -2.4]}
            size={[0.4, 0.4, 0.4]}
            color={palette.violet}
            highlighted={highlight.has('dict')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[LIST_X - 0.55 + i * 1, setAndDict ? 0.2 : HIDDEN_Y, -2.4]}
            size={[0.4, 0.4, 0.4]}
            color={palette.teal}
            highlighted={highlight.has('dict')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* The generator: a violet box that hands out one orange cube at a time */}
      <Block
        position={[GEN_X, generator ? 0.6 : HIDDEN_Y, 0]}
        size={[1.2, 1.2, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('generator')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[GEN_X + (yielded ? 1.8 : 1), generator ? 0.25 : HIDDEN_Y, 0]}
        size={[0.4, 0.4, 0.4]}
        color={palette.orange}
        highlighted={highlight.has('value')}
        reducedMotion={reducedMotion}
      />

      {/* The sales file it reads from, one row at a time */}
      <Block
        position={[GEN_X, file ? 0.5 : HIDDEN_Y, -1.8]}
        size={[1, 1, 0.2]}
        color={palette.orange}
        highlighted={highlight.has('file')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
