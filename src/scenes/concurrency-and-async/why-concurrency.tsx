import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './why-concurrency.meta';

/**
 * Concurrency & Async · Why Concurrency? — six yellow orders end to end behind one orange barista (one after
 * another), and the same six overlapping in a short stack (at once), later worked by a team of three. Two pairs of
 * bars compare the wall clock (violet) with the work clock (teal) for the rush (waiting) and the tills (working). A
 * teal light shows the tests passing, and a pink bug hides in the stack at the end.
 */

const ORDER = [
  'many-things-at-once',
  'concurrency-and-parallelism',
  'waiting-or-working',
  'build-the-practice-repo',
  'time-the-baseline',
  'measure-waiting-and-working',
  'choosing-and-the-cost',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const ORDERS = [0, 1, 2, 3, 4, 5];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const orders = reached(stepId, 'many-things-at-once');
  const team = reached(stepId, 'concurrency-and-parallelism');
  const bars = reached(stepId, 'waiting-or-working');
  const tests = reached(stepId, 'build-the-practice-repo');
  const bug = reached(stepId, 'choosing-and-the-cost');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Sam, the one barista */}
      <Block
        position={[-4.4, 0.45, -1.5]}
        size={[0.5, 0.9, 0.5]}
        color={palette.orange}
        reducedMotion={reducedMotion}
      />

      {/* One after another: six orders end to end */}
      {ORDERS.map((i) => (
        <Block
          key={`row-${i}`}
          position={[-3.4 + i * 0.95, orders ? 0.2 : HIDDEN_Y, -1.5]}
          size={[0.85, 0.3, 0.5]}
          color={palette.yellow}
          highlighted={highlight.has('row')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* At once: the same six orders overlapping in a short stack */}
      {ORDERS.map((i) => (
        <Block
          key={`stack-${i}`}
          position={[-3.4 + (i % 2) * 0.12, orders ? 0.2 + i * 0.32 : HIDDEN_Y, 1.2]}
          size={[0.85, 0.28, 0.5]}
          color={palette.yellow}
          highlighted={highlight.has('stack')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The team: two more baristas working the stack in parallel */}
      {[0, 1].map((i) => (
        <Block
          key={`team-${i}`}
          position={[-2.2 + i * 0.7, team ? 0.45 : HIDDEN_Y, 1.2]}
          size={[0.5, 0.9, 0.5]}
          color={palette.orange}
          highlighted={highlight.has('team')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The rush: a tall wall-clock bar and a flat work bar (waiting) */}
      <Block
        position={[2.4, bars ? 1.35 : HIDDEN_Y, 0]}
        size={[0.6, 2.7, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('rush-clock')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[3.1, bars ? 0.05 : HIDDEN_Y, 0]}
        size={[0.6, 0.1, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('rush-work')}
        reducedMotion={reducedMotion}
      />

      {/* The tills: both bars the same height (working) */}
      <Block
        position={[4.4, bars ? 0.85 : HIDDEN_Y, 0]}
        size={[0.6, 1.7, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('tills-clock')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[5.1, bars ? 0.85 : HIDDEN_Y, 0]}
        size={[0.6, 1.7, 0.6]}
        color={palette.teal}
        highlighted={highlight.has('tills-work')}
        reducedMotion={reducedMotion}
      />

      {/* The tests: a post with a teal light on top */}
      <Block
        position={[4.6, tests ? 0.6 : HIDDEN_Y, -2.6]}
        size={[0.3, 1.2, 0.3]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.6, tests ? 1.45 : HIDDEN_Y, -2.6]}
        size={[0.55, 0.45, 0.55]}
        color={palette.teal}
        highlighted={highlight.has('tests')}
        reducedMotion={reducedMotion}
      />

      {/* The cost: a bug hiding in the overlapping stack */}
      <Block
        position={[-2.85, bug ? 1.0 : HIDDEN_Y, 1.55]}
        size={[0.22, 0.16, 0.16]}
        color={palette.pink}
        highlighted={highlight.has('bug')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
