import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './processes-and-the-gil.meta';

/**
 * Concurrency & Async · Processes & the GIL — one slate kitchen on the left where four orange threads queue for a
 * single yellow key (the GIL), and four small slate kitchens on the right, each with its own barista, key and teal
 * till. Timelines in front compare turns taken end to end with work side by side. On the free-threaded Step the
 * key sinks away.
 */

const ORDER = [
  'threads-dont-help-cpu',
  'the-gil',
  'why-python-has-a-gil',
  'processes',
  'multiprocessing-pool',
  'measure-it',
  'free-threaded-python',
  'threads-or-processes',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const FOUR = [0, 1, 2, 3];
const KITCHEN_X = (i: number): number => 2 + (i % 2) * 3;
const KITCHEN_Z = (i: number): number => -1.3 + Math.floor(i / 2) * 2.6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const threads = reached(stepId, 'threads-dont-help-cpu');
  const gil = reached(stepId, 'the-gil') && stepId !== 'free-threaded-python';
  const kitchens = reached(stepId, 'processes');
  const tills = reached(stepId, 'multiprocessing-pool');
  const timelines = reached(stepId, 'measure-it');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Left: one process, one kitchen */}
      <Block position={[-3.5, 0.03, 0]} size={[5, 0.06, 5.4]} color={palette.slate} reducedMotion={reducedMotion} />
      {FOUR.map((i) => (
        <Block
          key={`thread-${i}`}
          position={[-3.5, threads ? 0.5 : HIDDEN_Y, 1.6 - i * 0.9]}
          size={[0.5, 0.9, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('threads')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The one key: the GIL */}
      <Block
        position={[-3.5, gil ? 1.4 : HIDDEN_Y, 2.3]}
        size={[0.7, 0.25, 0.25]}
        color={palette.yellow}
        highlighted={highlight.has('gil')}
        reducedMotion={reducedMotion}
      />

      {/* Right: four processes, each a kitchen with its own barista, key and till */}
      {FOUR.map((i) => (
        <Block
          key={`kitchen-${i}`}
          position={[KITCHEN_X(i), kitchens ? 0.03 : HIDDEN_Y, KITCHEN_Z(i)]}
          size={[2.4, 0.06, 2.2]}
          color={palette.slate}
          highlighted={highlight.has('kitchens')}
          reducedMotion={reducedMotion}
        />
      ))}
      {FOUR.map((i) => (
        <Block
          key={`process-barista-${i}`}
          position={[KITCHEN_X(i) - 0.5, kitchens ? 0.5 : HIDDEN_Y, KITCHEN_Z(i)]}
          size={[0.5, 0.9, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('kitchens')}
          reducedMotion={reducedMotion}
        />
      ))}
      {FOUR.map((i) => (
        <Block
          key={`process-key-${i}`}
          position={[KITCHEN_X(i) - 0.5, kitchens ? 1.2 : HIDDEN_Y, KITCHEN_Z(i)]}
          size={[0.5, 0.18, 0.18]}
          color={palette.yellow}
          reducedMotion={reducedMotion}
        />
      ))}
      {FOUR.map((i) => (
        <Block
          key={`till-${i}`}
          position={[KITCHEN_X(i) + 0.5, tills ? 0.35 : HIDDEN_Y, KITCHEN_Z(i)]}
          size={[0.6, 0.6, 0.6]}
          color={palette.teal}
          highlighted={highlight.has('tills')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Timelines: turns end to end on the left, side by side on the right */}
      {FOUR.map((i) => (
        <Block
          key={`turn-${i}`}
          position={[-5.1 + i * 1.05, timelines ? 0.1 : HIDDEN_Y, 3.6]}
          size={[1, 0.14, 0.4]}
          color={palette.pink}
          highlighted={highlight.has('timelines')}
          reducedMotion={reducedMotion}
        />
      ))}
      {FOUR.map((i) => (
        <Block
          key={`parallel-${i}`}
          position={[3, timelines ? 0.1 + i * 0.16 : HIDDEN_Y, 3.6]}
          size={[1.1, 0.14, 0.4]}
          color={palette.pink}
          highlighted={highlight.has('timelines')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
