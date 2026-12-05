import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './locks-and-deadlocks.meta';

/**
 * Concurrency & Async · Locks & Deadlocks — left half: the teal stock count, a queue of orange baristas, and a violet
 * lock gate. Right half: the mocha station, with Ana and Ben (orange) and two tools, a teal milk jug and a pink
 * chocolate tin, which first sit in each barista's hands, then line up in one order. A row of violet test runs
 * rises along the front at the end.
 */

const ORDER = [
  'one-at-a-time',
  'threading-lock',
  'lock-the-stock-count',
  'the-price-of-a-lock',
  'what-is-a-deadlock',
  'lock-ordering',
  'timeouts-and-back-off',
  'prove-it-many-times',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const QUEUE = [0, 1, 2, 3];
const RUNS = Array.from({ length: 10 }, (_, i) => i);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const queue = reached(stepId, 'one-at-a-time');
  const gate = reached(stepId, 'threading-lock');
  const tight = reached(stepId, 'lock-the-stock-count');
  const longer = reached(stepId, 'the-price-of-a-lock');
  const mocha = reached(stepId, 'what-is-a-deadlock');
  const ordered = reached(stepId, 'lock-ordering');
  const backOff = stepId === 'timeouts-and-back-off';
  const tests = reached(stepId, 'prove-it-many-times');
  const spacing = longer ? 1 : 0.8;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The stock count */}
      <Block
        position={[-3, 0.75, -1]}
        size={[1, 1.5, 1]}
        color={palette.teal}
        highlighted={highlight.has('count')}
        reducedMotion={reducedMotion}
      />

      {/* The lock: a gate in front of the count */}
      <Block
        position={[-3, gate ? 0.6 : HIDDEN_Y, tight ? -0.3 : 0]}
        size={[1.8, 1.2, 0.12]}
        color={palette.violet}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />

      {/* The queue of baristas */}
      {QUEUE.map((i) => (
        <Block
          key={`queue-${i}`}
          position={[-3, queue ? 0.5 : HIDDEN_Y, 0.7 + i * spacing]}
          size={[0.5, 1, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('queue')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The mocha station: Ana and Ben */}
      <Block
        position={[backOff ? 1.6 : 2, mocha ? 0.5 : HIDDEN_Y, 0.6]}
        size={[0.5, 1, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('ana')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4, mocha ? 0.5 : HIDDEN_Y, 0.6]}
        size={[0.5, 1, 0.5]}
        color={palette.orange}
        highlighted={highlight.has('ben')}
        reducedMotion={reducedMotion}
      />

      {/* The tools: in each barista's hands, then in one agreed order */}
      <Block
        position={ordered ? [2.6, mocha ? 0.3 : HIDDEN_Y, -0.6] : [2.4, mocha ? 1.15 : HIDDEN_Y, 0.6]}
        size={[0.4, 0.6, 0.4]}
        color={palette.teal}
        highlighted={highlight.has('tools') || highlight.has('order')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={ordered ? [3.4, mocha ? 0.3 : HIDDEN_Y, -0.6] : [3.6, mocha ? 1.15 : HIDDEN_Y, 0.6]}
        size={[0.4, 0.6, 0.4]}
        color={palette.pink}
        highlighted={highlight.has('tools') || highlight.has('order')}
        reducedMotion={reducedMotion}
      />

      {/* 50 runs of the race test, shown as a row */}
      {RUNS.map((i) => (
        <Block
          key={`run-${i}`}
          position={[-4.5 + i, tests ? 0.15 : HIDDEN_Y, 4.4]}
          size={[0.6, 0.3, 0.4]}
          color={palette.violet}
          highlighted={highlight.has('tests')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
