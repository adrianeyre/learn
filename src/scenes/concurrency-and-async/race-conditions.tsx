import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './race-conditions.meta';

/**
 * Concurrency & Async · Race Conditions — one teal milk count with two orange baristas either side, then two more
 * for the Saturday rush. Yellow notepads above them are each barista's own copy of the count; a pink block marks
 * the lost update. A yellow pour bar is the gap between read and write. A violet test and a slate database rise
 * behind for the last two Steps.
 */

const ORDER = [
  'what-is-a-race',
  'the-saturday-rush',
  'read-modify-write',
  'plus-equals-is-not-atomic',
  'forcing-the-race',
  'why-races-hide',
  'catch-it-in-a-test',
  'the-same-bug-in-a-database',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const PAIR = [-2, 2];
const RUSH = [-1, 1];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const baristas = reached(stepId, 'what-is-a-race');
  const rush = reached(stepId, 'the-saturday-rush');
  const notepads = reached(stepId, 'read-modify-write');
  const layers = reached(stepId, 'plus-equals-is-not-atomic');
  const pour = reached(stepId, 'forcing-the-race');
  const hidden = reached(stepId, 'why-races-hide');
  const test = reached(stepId, 'catch-it-in-a-test');
  const database = reached(stepId, 'the-same-bug-in-a-database');

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The shared milk count */}
      <Block
        position={[0, 0.75, 0]}
        size={[1, 1.5, 1]}
        color={palette.teal}
        highlighted={highlight.has('count')}
        reducedMotion={reducedMotion}
      />

      {/* Ana and Ben, either side of the count */}
      {PAIR.map((x) => (
        <Block
          key={`barista-${x}`}
          position={[x, baristas ? 0.5 : HIDDEN_Y, 0]}
          size={[0.5, 1, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('baristas')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Two more baristas for the Saturday rush */}
      {RUSH.map((x) => (
        <Block
          key={`rush-${x}`}
          position={[x * 1.2, rush ? 0.5 : HIDDEN_Y, 1.6]}
          size={[0.5, 1, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('rush')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Each barista's own copy of the count: a notepad, split into load, add, store once += is explained */}
      {PAIR.map((x) =>
        [0, 1, 2].map((layer) => (
          <Block
            key={`notepad-${x}-${layer}`}
            position={[x, notepads ? 1.35 + (layers ? layer * 0.22 : layer * 0.1) : HIDDEN_Y, 0]}
            size={[0.7, layers ? 0.14 : 0.1, 0.5]}
            color={palette.yellow}
            highlighted={highlight.has('notepads')}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The lost update */}
      <Block
        position={[0, notepads && !hidden ? 1.8 : HIDDEN_Y, 0]}
        size={[0.5, 0.5, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('lost')}
        reducedMotion={reducedMotion}
      />

      {/* The pour: the gap between read and write */}
      <Block
        position={[0, pour ? 0.1 : HIDDEN_Y, 0.9]}
        size={[hidden ? 0.2 : 4.4, 0.2, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('pour')}
        reducedMotion={reducedMotion}
      />

      {/* The race test */}
      <Block
        position={[3, test ? 0.6 : HIDDEN_Y, -1.8]}
        size={[1.2, 1.2, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('test')}
        reducedMotion={reducedMotion}
      />

      {/* A database with the same bug */}
      <Block
        position={[-3, database ? 0.7 : HIDDEN_Y, -1.8]}
        size={[1.2, 1.4, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('database')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
