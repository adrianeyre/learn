import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './workflows-jobs-steps.meta';

/**
 * CI/CD with GitHub Actions · Workflows, Jobs & Steps — a workflow file stands like a page in a violet
 * .github/workflows folder, with three bands (name, on, jobs). Two slate runner platforms appear for the jobs greet
 * and menu, joined by a yellow needs bar. Orange run steps and violet uses steps stack up on each runner; a push sends
 * a pulse across, and the steps light teal in order as the run goes green.
 */

const ORDER = [
  'a-workflow-is-a-file',
  'name-on-jobs',
  'runners',
  'jobs',
  'run-steps',
  'uses-steps',
  'write-and-push',
  'watch-the-run',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const FILE_X = -4.2;
const STEP_H = 0.42;

/** Each job's runner and its steps, bottom to top, in the order they run. */
const JOBS = [
  { id: 'greet', x: 1.2, steps: ['run', 'uses', 'run'] },
  { id: 'menu', x: 4.4, steps: ['uses', 'uses', 'run', 'run'] },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const fileShown = reached(stepId, 'a-workflow-is-a-file');
  const keysLit = reached(stepId, 'name-on-jobs');
  const runnersShown = reached(stepId, 'runners');
  const needsShown = reached(stepId, 'jobs');
  const runShown = reached(stepId, 'run-steps');
  const usesShown = reached(stepId, 'uses-steps');
  const pushing = stepId === 'write-and-push';
  const green = reached(stepId, 'watch-the-run');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The .github/workflows folder, and hello.yml standing in it like a page */}
      <Block
        position={[FILE_X, fileShown ? 0.3 : HIDDEN_Y, 0]}
        size={[2.6, 0.6, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('folder')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FILE_X, fileShown ? 1.9 : HIDDEN_Y - 2, 0]}
        size={[2, 2.6, 0.1]}
        color={palette.floor}
        highlighted={highlight.has('file')}
        reducedMotion={reducedMotion}
      />
      {/* name, on and jobs: three bands on the page */}
      {[2.75, 2.25, 1.75].map((y, i) => (
        <Block
          key={`key-${i}`}
          position={[FILE_X - 0.1, fileShown ? y : HIDDEN_Y, 0.08]}
          size={[i === 2 ? 1.6 : 1.1, 0.22, 0.06]}
          color={keysLit ? palette.yellow : palette.slate}
          highlighted={highlight.has('keys')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The push: a pulse travelling from the file to the runners */}
      <Block
        position={[pushing ? -0.2 : FILE_X, pushing ? 1.2 : HIDDEN_Y, 0]}
        size={[1.2, 0.18, 0.18]}
        color={palette.orange}
        highlighted={highlight.has('push')}
        reducedMotion={reducedMotion}
      />

      {/* A runner for each job, with its steps stacked on it */}
      {JOBS.map((job) => (
        <group key={job.id}>
          <Block
            position={[job.x, runnersShown ? 0.12 : HIDDEN_Y, 0]}
            size={[2.2, 0.24, 1.8]}
            color={palette.slate}
            highlighted={highlight.has('runners')}
            reducedMotion={reducedMotion}
          />
          {job.steps.map((kind, i) => {
            const shown = kind === 'run' ? runShown : usesShown;
            const color = green ? palette.teal : kind === 'run' ? palette.orange : palette.violet;
            return (
              <Block
                key={`${job.id}-${i}`}
                position={[job.x, shown ? 0.45 + i * STEP_H : HIDDEN_Y, 0]}
                size={[1.5, 0.34, 1.1]}
                color={color}
                highlighted={highlight.has(`${kind}-steps`) || highlight.has('ticks')}
                reducedMotion={reducedMotion}
              />
            );
          })}
        </group>
      ))}

      {/* needs: greet, a yellow bar from the greet runner to the menu runner */}
      <Block
        position={[2.8, needsShown ? 0.3 : HIDDEN_Y, 0]}
        size={[1, 0.16, 0.3]}
        color={palette.yellow}
        highlighted={highlight.has('needs')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
