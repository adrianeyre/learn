import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './environments-approvals-deployments.meta';

/**
 * CI/CD with GitHub Actions · Environments, Approvals & Deployments — a slate pipeline strip holds the teal image.
 * Staging and production platforms stand on violet environment bases, each with a violet key. A yellow barrier guards
 * production. The image travels to staging by itself, waits at the barrier, and moves on once it lifts.
 */

const ORDER = [
  'staging-and-production',
  'github-environments',
  'protection-rules',
  'environment-secrets',
  'the-deploy-job',
  'staging-then-production',
  'approve-the-deploy',
  'when-it-goes-wrong',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const PIPELINE_X = -4.5;
const STAGING_X = 0.5;
const PRODUCTION_X = 5;
const BARRIER_X = 3;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const platformsShown = reached(stepId, 'staging-and-production');
  const environmentsShown = reached(stepId, 'github-environments');
  const barrierShown = reached(stepId, 'protection-rules');
  const keysShown = reached(stepId, 'environment-secrets');
  const onStaging = reached(stepId, 'the-deploy-job');
  const waiting = reached(stepId, 'staging-then-production');
  const approved = reached(stepId, 'approve-the-deploy');

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The pipeline: checks, image, push. The image waits on it until it is deployed */}
      <Block
        position={[PIPELINE_X, 0.15, 0]}
        size={[3, 0.3, 1.6]}
        color={palette.slate}
        highlighted={highlight.has('pipeline')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PIPELINE_X, 0.65, 0]}
        size={[0.9, 0.7, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('image')}
        reducedMotion={reducedMotion}
      />

      {/* Staging and production: a platform on a violet environment base each */}
      {[STAGING_X, PRODUCTION_X].map((x, i) => (
        <group key={i === 0 ? 'staging' : 'production'}>
          <Block
            position={[x, environmentsShown ? 0.1 : HIDDEN_Y, 0]}
            size={[3, 0.2, 2.2]}
            color={palette.violet}
            highlighted={highlight.has('environments')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[x, platformsShown ? 0.35 : HIDDEN_Y, 0]}
            size={[2.6, 0.3, 1.8]}
            color={palette.floor}
            highlighted={highlight.has('platforms')}
            reducedMotion={reducedMotion}
          />
          {/* The environment's own DEPLOY_TOKEN */}
          <Block
            position={[x + 0.85, keysShown ? 0.65 : HIDDEN_Y, 0.5]}
            size={[0.5, 0.2, 0.2]}
            color={palette.violet}
            highlighted={highlight.has('keys')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* The image deployed to staging, by itself */}
      <Block
        position={[onStaging ? STAGING_X - 0.3 : PIPELINE_X, onStaging ? 0.95 : HIDDEN_Y, 0]}
        size={[0.9, 0.9, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('staging-image')}
        reducedMotion={reducedMotion}
      />

      {/* The image on its way to production: waits at the barrier, then rolls on once approved */}
      <Block
        position={[approved ? PRODUCTION_X - 0.3 : BARRIER_X - 1, waiting ? 0.95 : HIDDEN_Y, 0]}
        size={[0.9, 0.9, 0.9]}
        color={palette.teal}
        highlighted={highlight.has('waiting-image') || highlight.has('production-image')}
        reducedMotion={reducedMotion}
      />

      {/* Production's protection rules: a yellow barrier, raised once a reviewer approves */}
      <Block
        position={[BARRIER_X, barrierShown ? (approved ? 2.4 : 0.9) : HIDDEN_Y, 0]}
        size={[0.2, 1.2, 2.2]}
        color={palette.yellow}
        highlighted={highlight.has('barrier')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
