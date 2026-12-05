import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './securing-your-pipelines.meta';

/**
 * CI/CD with GitHub Actions · Securing Your Pipelines — a slate pipeline with three jobs, each running a violet action.
 * Pink threats wait on the left. Step by step: yellow pins, a teal Dependabot, a key per job, a wall against
 * pull_request_target, a teal env box around the untrusted title, and a yellow OIDC token to a violet cloud.
 */

const ORDER = [
  'the-pipeline-is-a-target',
  'pin-to-a-sha',
  'dependabot',
  'least-privilege',
  'pull-request-target',
  'untrusted-input',
  'oidc',
  'push-the-secured-pipeline',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const WALL_X = -4.4;
const CLOUD_X = 5.8;

/** The three jobs, left to right, and the colour of the key each one gets. */
const JOBS = [
  { id: 'test', x: -1.8, key: palette.slate },
  { id: 'publish', x: 0.4, key: palette.orange },
  { id: 'deploy', x: 2.6, key: palette.yellow },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = reached(stepId, 'the-pipeline-is-a-target');
  const pinned = reached(stepId, 'pin-to-a-sha');
  const botShown = reached(stepId, 'dependabot');
  const keysShown = reached(stepId, 'least-privilege');
  const walled = reached(stepId, 'pull-request-target');
  const boxed = reached(stepId, 'untrusted-input');
  const oidc = reached(stepId, 'oidc');
  const green = reached(stepId, 'push-the-secured-pipeline');

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The pipeline platform */}
      <Block
        position={[0.4, shown ? 0.15 : HIDDEN_Y, 0]}
        size={[7.2, 0.3, 2.6]}
        color={palette.slate}
        highlighted={highlight.has('pipeline')}
        reducedMotion={reducedMotion}
      />

      {JOBS.map((job) => (
        <group key={job.id}>
          {/* The job */}
          <Block
            position={[job.x, shown ? 0.55 : HIDDEN_Y, 0]}
            size={[1.8, 0.5, 1.6]}
            color={green ? palette.teal : palette.floor}
            highlighted={highlight.has('jobs')}
            reducedMotion={reducedMotion}
          />
          {/* The action it uses */}
          <Block
            position={[job.x - 0.3, shown ? 1.1 : HIDDEN_Y, 0]}
            size={[0.7, 0.6, 0.7]}
            color={palette.violet}
            highlighted={highlight.has('actions')}
            reducedMotion={reducedMotion}
          />
          {/* Pinned to a SHA */}
          <Block
            position={[job.x - 0.3, pinned ? 1.55 : HIDDEN_Y, 0]}
            size={[0.3, 0.3, 0.3]}
            color={palette.yellow}
            highlighted={highlight.has('pins')}
            reducedMotion={reducedMotion}
          />
          {/* The job's GITHUB_TOKEN permissions; deploy's id-token key arrives with OIDC */}
          <Block
            position={[job.x + 0.5, (job.id === 'deploy' ? oidc : keysShown) ? 0.95 : HIDDEN_Y, 0.4]}
            size={[0.5, 0.2, 0.2]}
            color={job.key}
            highlighted={highlight.has('keys')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* Dependabot, keeping the pins fresh */}
      <Block
        position={[-1.8, botShown ? 0.6 : HIDDEN_Y, -2]}
        size={[0.8, 1, 0.8]}
        color={palette.teal}
        highlighted={highlight.has('dependabot')}
        reducedMotion={reducedMotion}
      />

      {/* Threats on the left; they sink once every door is closed */}
      <Block
        position={[WALL_X - 1.4, shown && !green ? 0.5 : HIDDEN_Y, -0.6]}
        size={[0.8, 0.8, 0.8]}
        color={palette.pink}
        highlighted={highlight.has('threats')}
        reducedMotion={reducedMotion}
      />
      {/* The untrusted title: free at first, then boxed in by env */}
      <Block
        position={[boxed ? WALL_X + 0.9 : WALL_X - 1.4, shown && (!green || boxed) ? 0.5 : HIDDEN_Y, 1.4]}
        size={[0.6, 0.6, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('threats')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[WALL_X + 0.9, boxed ? 0.45 : HIDDEN_Y, 1.4]}
        size={[1.1, 0.9, 1.1]}
        color={palette.teal}
        highlighted={highlight.has('env-box')}
        reducedMotion={reducedMotion}
      />

      {/* No pull_request_target: a wall between the fork's code and the pipeline */}
      <Block
        position={[WALL_X, walled ? 0.7 : HIDDEN_Y, -0.6]}
        size={[0.25, 1.4, 1.4]}
        color={palette.slate}
        highlighted={highlight.has('wall')}
        reducedMotion={reducedMotion}
      />

      {/* OIDC: a short-lived token travels from the deploy job to the cloud */}
      <Block
        position={[CLOUD_X, oidc ? 1.4 : HIDDEN_Y, 0]}
        size={[1.6, 1, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('cloud')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[oidc ? 4.4 : 2.6, oidc ? 1.4 : HIDDEN_Y, 0]}
        size={[0.5, 0.15, 0.35]}
        color={palette.yellow}
        highlighted={highlight.has('token')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
