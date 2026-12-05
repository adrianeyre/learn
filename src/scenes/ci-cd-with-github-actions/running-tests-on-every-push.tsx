import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './running-tests-on-every-push.meta';

/**
 * CI/CD with GitHub Actions · Running Tests on Every Push — two runner platforms (Lint and Test) each get a Python
 * block, a block of pinned packages and their check on top. A pull request waits on the left; main is a long platform
 * on the right behind a ruleset gate. A pink lint check keeps the gate shut; when both checks are teal it drops and
 * the pull request slides onto main.
 */

const ORDER = [
  'a-ci-workflow',
  'set-up-python',
  'install-dependencies',
  'lint-and-test',
  'write-the-ci-workflow',
  'a-failing-check',
  'required-status-checks',
  'merge-when-green',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const PR_X = -4.6;
const MAIN_X = 4.6;
const GATE_X = 2.6;

/** The two jobs' runners, back and front. */
const RUNNERS = [
  { id: 'lint', z: -1.1, check: palette.orange },
  { id: 'test', z: 1.1, check: palette.teal },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = reached(stepId, 'a-ci-workflow');
  const runners = reached(stepId, 'set-up-python');
  const packages = reached(stepId, 'install-dependencies');
  const checks = reached(stepId, 'lint-and-test');
  const green = stepId === 'write-the-ci-workflow' || stepId === 'merge-when-green';
  const lintRed = stepId === 'a-failing-check' || stepId === 'required-status-checks';
  const gateUp = stepId === 'required-status-checks';
  const gateShown = reached(stepId, 'required-status-checks');
  const merged = stepId === 'merge-when-green';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* main: a long platform on the right */}
      <Block
        position={[MAIN_X, shown ? 0.15 : HIDDEN_Y, 0]}
        size={[2.6, 0.3, 4.4]}
        color={palette.slate}
        highlighted={highlight.has('main')}
        reducedMotion={reducedMotion}
      />

      {/* The pull request: waits on the left, then slides onto main */}
      <Block
        position={[merged ? MAIN_X : PR_X, shown ? (merged ? 0.6 : 0.4) : HIDDEN_Y, 0]}
        size={[1.2, 0.6, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('pr')}
        reducedMotion={reducedMotion}
      />

      {/* The ruleset gate in front of main: up while a required check is red */}
      <Block
        position={[GATE_X, gateShown ? (gateUp ? 0.9 : 0.05) : HIDDEN_Y, 0]}
        size={[0.25, gateUp ? 1.8 : 0.1, 4.4]}
        color={palette.slate}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />

      {/* Two runners, each with Python, the pinned packages and its check */}
      {RUNNERS.map((r) => {
        const checkColor = r.id === 'lint' && lintRed ? palette.pink : green ? palette.teal : r.check;
        return (
          <group key={r.id}>
            <Block
              position={[-0.6, runners ? 0.12 : HIDDEN_Y, r.z]}
              size={[2.4, 0.24, 1.8]}
              color={palette.slate}
              highlighted={highlight.has('runners')}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[-0.6, runners ? 0.45 : HIDDEN_Y, r.z]}
              size={[1.6, 0.4, 1.2]}
              color={palette.yellow}
              highlighted={highlight.has('python')}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[-0.6, packages ? 0.88 : HIDDEN_Y, r.z]}
              size={[1.6, 0.4, 1.2]}
              color={palette.violet}
              highlighted={highlight.has('packages')}
              reducedMotion={reducedMotion}
            />
            <Block
              position={[-0.6, checks ? 1.31 : HIDDEN_Y, r.z]}
              size={[1.6, 0.4, 1.2]}
              color={checkColor}
              highlighted={
                highlight.has('checks') || highlight.has('ticks') || (r.id === 'lint' && highlight.has('lint-check'))
              }
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
