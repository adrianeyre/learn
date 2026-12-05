import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './secrets-variables.meta';

/**
 * CI/CD with GitHub Actions · Secrets & Variables — a violet repository shelf holds a yellow variable board and a pink
 * secret box; a teal staging shelf rises behind it with its own pair. A slate runner carries the café (orange) with two
 * sockets, filled yellow and pink as the settings arrive, and the Smoke test's four steps, which fail pink while the
 * secret is missing and turn teal once it is set. On the right, a log page shows masked slate lines and one pink leak.
 */

const ORDER = [
  'settings-in-ci',
  'variables',
  'secrets',
  'the-smoke-test',
  'push-without-the-secret',
  'set-them-with-gh',
  'repository-or-environment',
  'masking-and-leaks',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const SHELF_X = -3.6;
const RUNNER_X = 0.8;
const LOG_X = 4.6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const runnerShown = reached(stepId, 'settings-in-ci');
  const shelfShown = reached(stepId, 'variables');
  const secretShown = reached(stepId, 'secrets');
  const stepsShown = reached(stepId, 'the-smoke-test');
  const failing = stepId === 'push-without-the-secret';
  const secretSet = reached(stepId, 'set-them-with-gh');
  const stagingShown = reached(stepId, 'repository-or-environment');
  const logShown = reached(stepId, 'masking-and-leaks');

  // The secret box is only empty while the first push fails.
  const secretFull = secretShown && !failing;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The repository shelf, with the variable board and the secret box */}
      <Block
        position={[SHELF_X, shelfShown ? 0.2 : HIDDEN_Y, 0]}
        size={[2.8, 0.4, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('shelf')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SHELF_X - 0.7, shelfShown ? 1.1 : HIDDEN_Y, 0]}
        size={[1, 1.4, 0.12]}
        color={palette.yellow}
        highlighted={highlight.has('variable')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SHELF_X + 0.7, secretShown ? 0.75 : HIDDEN_Y, 0]}
        size={[0.9, 0.7, 0.9]}
        color={secretFull ? palette.pink : palette.floor}
        highlighted={highlight.has('secret')}
        reducedMotion={reducedMotion}
      />
      {/* The secret box's lid: locked, so nothing can be read back */}
      <Block
        position={[SHELF_X + 0.7, secretShown ? 1.18 : HIDDEN_Y, 0]}
        size={[1, 0.16, 1]}
        color={palette.slate}
        highlighted={highlight.has('secret')}
        reducedMotion={reducedMotion}
      />

      {/* The staging environment's shelf, behind, with its own pair */}
      <Block
        position={[SHELF_X, stagingShown ? 0.5 : HIDDEN_Y, -2.2]}
        size={[2.4, 0.3, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('staging')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SHELF_X - 0.55, stagingShown ? 1.2 : HIDDEN_Y, -2.2]}
        size={[0.8, 1.1, 0.1]}
        color={palette.yellow}
        highlighted={highlight.has('staging')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SHELF_X + 0.6, stagingShown ? 0.95 : HIDDEN_Y, -2.2]}
        size={[0.7, 0.6, 0.7]}
        color={palette.pink}
        highlighted={highlight.has('staging')}
        reducedMotion={reducedMotion}
      />

      {/* The runner, the café and its two sockets */}
      <Block
        position={[RUNNER_X, runnerShown ? 0.12 : HIDDEN_Y, 0]}
        size={[3, 0.24, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('runner')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[RUNNER_X - 0.7, runnerShown ? 0.75 : HIDDEN_Y, 0]}
        size={[1.2, 1, 1.1]}
        color={palette.orange}
        highlighted={highlight.has('cafe')}
        reducedMotion={reducedMotion}
      />
      {[0, 1].map((i) => {
        const filled = i === 0 ? shelfShown : secretSet;
        const color = filled ? (i === 0 ? palette.yellow : palette.pink) : palette.floor;
        return (
          <Block
            key={`socket-${i}`}
            position={[RUNNER_X - 1.0 + i * 0.6, runnerShown ? 1.35 : HIDDEN_Y, 0]}
            size={[0.4, 0.2, 0.4]}
            color={color}
            highlighted={highlight.has('sockets')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The Smoke test's steps, bottom to top */}
      {[0, 1, 2, 3].map((i) => {
        let color: string = palette.orange;
        if (failing) color = i === 0 ? palette.pink : palette.floor;
        else if (secretSet) color = palette.teal;
        return (
          <Block
            key={`step-${i}`}
            position={[RUNNER_X + 0.8, stepsShown ? 0.45 + i * 0.42 : HIDDEN_Y, 0]}
            size={[1.1, 0.34, 1]}
            color={color}
            highlighted={highlight.has('steps') || (i === 0 && highlight.has('first-step'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The log page: two masked lines and one leak */}
      <Block
        position={[LOG_X, logShown ? 1.5 : HIDDEN_Y - 2, 0]}
        size={[2, 2.6, 0.1]}
        color={palette.floor}
        highlighted={highlight.has('log')}
        reducedMotion={reducedMotion}
      />
      {[2.3, 1.8, 1.3].map((y, i) => (
        <Block
          key={`line-${i}`}
          position={[LOG_X, logShown ? y : HIDDEN_Y, 0.08]}
          size={[1.5, 0.22, 0.06]}
          color={i === 2 ? palette.pink : palette.slate}
          highlighted={i === 2 && highlight.has('leak')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
