import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './async-in-practice.meta';

/**
 * Concurrency & Async · Async in Practice — a violet event loop on the left (the client's one thread), a teal kitchen
 * server on the right, and six task blocks between them on yellow connection lines. A slate tray (the TaskGroup) rises
 * under the tasks; a yellow clock stands over the pink cold brew task, which sinks out of the tray when cancelled.
 */

const ORDER = [
  'one-await-at-a-time',
  'the-kitchen-server',
  'gather',
  'taskgroup',
  'timeouts',
  'cancellation',
  'real-world-libraries',
  'using-asyncio-well',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const TASKS = [0, 1, 2, 3, 4, 5];
const COLD_BREW = 5;
const Z = (i: number): number => 2.2 - i * 0.9;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const together = reached(stepId, 'gather');
  const group = reached(stepId, 'taskgroup');
  const clock = reached(stepId, 'timeouts');
  const cancelled = reached(stepId, 'cancellation');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The client's event loop: one thread */}
      <Block
        position={[-4.5, 0.6, 0]}
        size={[1.4, 1.2, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('loop')}
        reducedMotion={reducedMotion}
      />

      {/* The kitchen server */}
      <Block
        position={[4.5, 0.9, 0]}
        size={[1.6, 1.8, 4.6]}
        color={palette.teal}
        highlighted={highlight.has('server')}
        reducedMotion={reducedMotion}
      />

      {/* The TaskGroup tray */}
      <Block
        position={[0, group ? 0.08 : HIDDEN_Y, -0.05]}
        size={[2.2, 0.16, 5.8]}
        color={palette.slate}
        highlighted={highlight.has('group')}
        reducedMotion={reducedMotion}
      />

      {/* Tasks: one at first, then all six together */}
      {TASKS.map((i) => {
        const shown = i === 0 || together;
        const isColdBrew = i === COLD_BREW;
        const y = !shown ? HIDDEN_Y : isColdBrew && cancelled ? -0.6 : 0.5;
        return (
          <Block
            key={`task-${i}`}
            position={[0, y, Z(i)]}
            size={[0.8, 0.6, 0.6]}
            color={isColdBrew ? palette.pink : palette.orange}
            highlighted={highlight.has('tasks') || (isColdBrew && highlight.has('cold-brew'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Connections from the loop to the kitchen, one per task */}
      {TASKS.map((i) => {
        const shown = i === 0 || together;
        const cut = i === COLD_BREW && cancelled;
        return (
          <Block
            key={`line-${i}`}
            position={[cut ? -2.3 : 0, shown ? 0.3 : HIDDEN_Y, Z(i)]}
            size={[cut ? 3.2 : 7.6, 0.06, 0.08]}
            color={palette.yellow}
            highlighted={highlight.has('tasks')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The timeout clock over the cold brew */}
      <Block
        position={[0, clock ? 1.6 : HIDDEN_Y, Z(COLD_BREW)]}
        size={[0.7, 0.7, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('clock')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
