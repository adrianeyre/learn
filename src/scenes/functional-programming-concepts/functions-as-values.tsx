import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './functions-as-values.meta';

/**
 * Functional Programming Concepts · Functions as Values — a violet cube (a function) with a yellow name tag, then a
 * second tag on the same cube. Violet cubes sit on a slate list tray and in the slots of a slate dictionary shelf,
 * each slot with an orange key tag. A small cube drops into a teal sorted machine as its key; a small pink cube with
 * no tag (a lambda) follows. An orange if/elif staircase sinks away while line_price lifts a cube from the shelf,
 * then teal test lights switch on beside every slot.
 */

const ORDER = [
  'functions-are-values',
  'functions-in-lists-and-dicts',
  'passing-functions',
  'lambda',
  'if-elif-to-dict',
  'dispatch-tables-and-tests',
  'functions-as-values-in-practice',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const SHELF_X = 2.5;
const SHELF_Z = -1.5;
const SLOTS = 4;
const SORTED_X = -3;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const value = reached(stepId, 'functions-are-values');
  const collections = reached(stepId, 'functions-in-lists-and-dicts');
  const passed = reached(stepId, 'passing-functions');
  const lambda = reached(stepId, 'lambda');
  const chainStep = stepId === 'passing-functions' || stepId === 'lambda';
  const dispatched = reached(stepId, 'if-elif-to-dict');
  const tested = reached(stepId, 'dispatch-tables-and-tests');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* A function as a value: one violet cube, with one name tag and then a second */}
      <Block
        position={[0, value ? 0.4 : HIDDEN_Y, 1.5]}
        size={[0.8, 0.8, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('function')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.6, value ? 0.95 : HIDDEN_Y, 1.5]}
        size={[0.5, 0.25, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('names')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.6, value ? 0.95 : HIDDEN_Y, 1.5]}
        size={[0.5, 0.25, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('names')}
        reducedMotion={reducedMotion}
      />

      {/* A list of functions: a slate tray with two violet cubes on it */}
      <Block
        position={[0, collections ? 0.05 : HIDDEN_Y, -1.5]}
        size={[2, 0.1, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('list')}
        reducedMotion={reducedMotion}
      />
      {[-0.5, 0.5].map((x) => (
        <Block
          key={`list-${x}`}
          position={[x, collections ? 0.4 : HIDDEN_Y, -1.5]}
          size={[0.55, 0.55, 0.55]}
          color={palette.violet}
          highlighted={highlight.has('list')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A dictionary of functions: a shelf of slots, each with an orange key tag and a violet function */}
      <Block
        position={[SHELF_X + 1.2, collections ? 0.05 : HIDDEN_Y, SHELF_Z]}
        size={[3.6, 0.1, 1]}
        color={palette.slate}
        highlighted={highlight.has('dict')}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: SLOTS }, (_, i) => {
        const lifted = dispatched && i === 1;
        return (
          <group key={`slot-${i}`}>
            <Block
              position={[SHELF_X + i * 0.8, collections ? 0.2 : HIDDEN_Y, SHELF_Z + 0.6]}
              size={[0.5, 0.2, 0.08]}
              color={palette.orange}
              highlighted={highlight.has('keys')}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[SHELF_X + i * 0.8, collections ? (lifted ? 1.6 : 0.4) : HIDDEN_Y, SHELF_Z]}
              size={[0.55, 0.55, 0.55]}
              color={palette.violet}
              highlighted={lifted ? highlight.has('lookup') : highlight.has('dict')}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[SHELF_X + i * 0.8, tested ? 0.25 : HIDDEN_Y, SHELF_Z - 0.75]}
              size={[0.25, 0.3, 0.25]}
              color={palette.teal}
              highlighted={highlight.has('tests')}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* line_price: a violet bar above the shelf that lifts out the function it needs */}
      <Block
        position={[SHELF_X + 0.8, dispatched ? 2.4 : HIDDEN_Y, SHELF_Z]}
        size={[1.6, 0.3, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('lookup')}
        reducedMotion={reducedMotion}
      />

      {/* An if/elif chain: an orange staircase that sinks away once the shelf replaces it */}
      {Array.from({ length: SLOTS }, (_, i) => (
        <Block
          key={`chain-${i}`}
          position={[SHELF_X + 1.2, chainStep ? 0.25 + i * 0.5 : HIDDEN_Y, 1.6 - i * 0.2]}
          size={[2.4 - i * 0.4, 0.4, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('chain')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* sorted, a higher-order function: a teal machine with a slot on top for its key function */}
      <Block
        position={[SORTED_X, passed ? 0.7 : HIDDEN_Y, 0]}
        size={[1.6, 1.4, 1.4]}
        color={palette.teal}
        highlighted={highlight.has('sorted')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SORTED_X - 0.4, passed ? 1.75 : HIDDEN_Y, 0]}
        size={[0.45, 0.45, 0.45]}
        color={palette.violet}
        highlighted={highlight.has('key')}
        reducedMotion={reducedMotion}
      />
      {/* A lambda: a small pink function with no name tag */}
      <Block
        position={[SORTED_X + 0.4, lambda ? 1.7 : HIDDEN_Y, 0]}
        size={[0.35, 0.35, 0.35]}
        color={palette.pink}
        highlighted={highlight.has('lambda')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
