import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './executors-with-concurrent-futures.meta';

/**
 * Concurrency & Async · Executors with concurrent.futures — a queue of yellow jobs on the left, a violet pool of three
 * orange workers in the middle, and a row of seven futures on the right that rise from flat (empty) to full (ready).
 * The seventh is pink: the milkshake's exception. Four teal tills and four slate process pads come in for the last
 * two Steps.
 */

const ORDER = [
  'why-a-pool',
  'submit-and-futures',
  'the-pool-in-the-kitchen',
  'exceptions-in-workers',
  'as-they-finish',
  'map-the-tills',
  'swap-for-processes',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const WORKERS = [0, 1, 2];
const JOBS = [0, 1, 2, 3, 4, 5, 6];
const TILLS = [0, 1, 2, 3];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const pool = reached(stepId, 'why-a-pool');
  const jobs = reached(stepId, 'submit-and-futures');
  const filled = reached(stepId, 'the-pool-in-the-kitchen');
  const failed = reached(stepId, 'exceptions-in-workers');
  const tills = reached(stepId, 'map-the-tills');
  const processes = reached(stepId, 'swap-for-processes');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The pool and its three workers */}
      <Block
        position={[0, pool ? 0.05 : HIDDEN_Y, 0]}
        size={[3.4, 0.1, 2.2]}
        color={palette.violet}
        highlighted={highlight.has('pool')}
        reducedMotion={reducedMotion}
      />
      {WORKERS.map((i) => (
        <Block
          key={`worker-${i}`}
          position={[-1 + i, pool ? 0.55 : HIDDEN_Y, 0]}
          size={[0.5, 0.9, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('pool')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The queue of submitted jobs */}
      {JOBS.map((i) => (
        <Block
          key={`job-${i}`}
          position={[-3.2 - (i % 2) * 0.8, jobs ? 0.12 + Math.floor(i / 2) * 0.2 : HIDDEN_Y, 0]}
          size={[0.7, 0.16, 0.9]}
          color={palette.yellow}
          highlighted={highlight.has('jobs')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The futures: flat when empty, full height when ready; the last one holds an exception */}
      {JOBS.map((i) => {
        const isError = i === 6;
        const ready = isError ? failed : filled;
        return (
          <Block
            key={`future-${i}`}
            position={[2.4 + i * 0.6, !jobs ? HIDDEN_Y : ready ? 0.45 : 0.06, 1.8]}
            size={[0.45, ready ? 0.9 : 0.12, 0.45]}
            color={isError && failed ? palette.pink : palette.teal}
            highlighted={isError ? highlight.has('error') : highlight.has('futures')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The four tills, handed to the pool with map */}
      {TILLS.map((i) => (
        <Block
          key={`till-${i}`}
          position={[-1.5 + i, tills ? 0.3 : HIDDEN_Y, -1.6]}
          size={[0.55, 0.5, 0.55]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Four process pads: the same pool, now of processes */}
      {TILLS.map((i) => (
        <Block
          key={`process-${i}`}
          position={[-2.7 + i * 1.8, processes ? 0.04 : HIDDEN_Y, -3.2]}
          size={[1.5, 0.08, 1.3]}
          color={palette.slate}
          highlighted={highlight.has('processes')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
