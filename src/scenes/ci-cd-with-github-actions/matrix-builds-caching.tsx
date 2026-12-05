import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './matrix-builds-caching.meta';

/**
 * CI/CD with GitHub Actions · Matrix Builds & Caching — one violet Test job on the left fans out into three slate
 * runners, each under a yellow Python block (3.13, 3.14, 3.15) with a check on top. An orange "internet" block on the
 * far right sends packages to every runner; then a teal cache cupboard beside each runner takes over.
 */

const ORDER = [
  'why-several-pythons',
  'strategy-matrix',
  'matrix-names-and-fail-fast',
  'add-the-matrix',
  'why-cache',
  'cache-keys',
  'see-it-get-faster',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const JOB_X = -4.4;
const RUNNER_X = -0.4;
const CUPBOARD_X = 1.6;
const INTERNET_X = 5;

/** One runner per Python version, back to front. */
const LANES = [-2, 0, 2] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const pythons = reached(stepId, 'why-several-pythons');
  const runners = reached(stepId, 'strategy-matrix');
  const checks = reached(stepId, 'matrix-names-and-fail-fast');
  const green = reached(stepId, 'add-the-matrix');
  const internet = reached(stepId, 'why-cache');
  const downloading = stepId === 'why-cache' || stepId === 'cache-keys';
  const cupboards = reached(stepId, 'cache-keys');
  const restoring = reached(stepId, 'see-it-get-faster');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The Test job, with its matrix */}
      <Block
        position={[JOB_X, runners ? 0.5 : HIDDEN_Y, 0]}
        size={[1.4, 1, 1.4]}
        color={palette.violet}
        highlighted={highlight.has('job')}
        reducedMotion={reducedMotion}
      />

      {/* The internet (PyPI), far right */}
      <Block
        position={[INTERNET_X, internet ? 0.8 : HIDDEN_Y, 0]}
        size={[1.2, 1.6, 4.8]}
        color={restoring ? palette.floor : palette.orange}
        highlighted={highlight.has('internet')}
        reducedMotion={reducedMotion}
      />

      {LANES.map((z, i) => (
        <group key={z}>
          {/* A fan-out bar from the job to this runner */}
          <Block
            position={[(JOB_X + RUNNER_X) / 2, runners ? 0.08 : HIDDEN_Y, z / 2]}
            size={[3, 0.08, 0.2 + Math.abs(z) / 1.4]}
            color={palette.floor}
            reducedMotion={reducedMotion}
          />
          {/* The runner, its Python (3.13, 3.14, 3.15 front to back) and its check */}
          <Block
            position={[RUNNER_X, runners ? 0.12 : HIDDEN_Y, z]}
            size={[2, 0.24, 1.5]}
            color={palette.slate}
            highlighted={highlight.has('runners')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[RUNNER_X, pythons ? 0.5 + i * 0.08 : HIDDEN_Y, z]}
            size={[1.4, 0.5 + i * 0.16, 1]}
            color={palette.yellow}
            highlighted={highlight.has('pythons')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[RUNNER_X, checks ? 1.2 : HIDDEN_Y, z]}
            size={[1.4, 0.3, 1]}
            color={green ? palette.teal : palette.slate}
            highlighted={highlight.has('checks')}
            reducedMotion={reducedMotion}
          />
          {/* Packages downloaded from the internet, then restored from the cupboard */}
          <Block
            position={[downloading ? 3.2 : restoring ? CUPBOARD_X - 0.9 : INTERNET_X, internet ? 0.4 : HIDDEN_Y, z]}
            size={[0.45, 0.45, 0.45]}
            color={palette.orange}
            highlighted={highlight.has('downloads') || highlight.has('restores')}
            reducedMotion={reducedMotion}
          />
          {/* The cache cupboard beside the runner */}
          <Block
            position={[CUPBOARD_X, cupboards ? 0.6 : HIDDEN_Y, z]}
            size={[0.8, 1.2, 1.2]}
            color={palette.teal}
            highlighted={highlight.has('cupboards')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
