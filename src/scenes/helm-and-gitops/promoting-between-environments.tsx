import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './promoting-between-environments.meta';

/**
 * Helm & GitOps · Promoting Between Environments — a teal Git block holding a violet chart with a yellow dev card and
 * an orange prod card; an orange Argo CD block; dev and prod platforms with café Pods (slate for 1.0, teal for 1.1);
 * two slate branch rails with a pink gap; a teal image block; and two yellow pull-request cards.
 */

const ORDER = [
  'environments-in-git',
  'layout-folders',
  'layout-branches',
  'promotion',
  'pull-request-to-dev',
  'check-dev',
  'promote-to-prod',
  'how-it-fits',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const GIT_Z = -2.2;
const PLATFORM_Z = 2.2;
const DEV_X = -2.6;
const PROD_X = 2.6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const repo = reached(stepId, 'environments-in-git');
  const branches = stepId === 'layout-branches';
  const image = reached(stepId, 'promotion');
  const devPromoted = reached(stepId, 'pull-request-to-dev');
  const prodPromoted = reached(stepId, 'promote-to-prod');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The Git repository, with one chart and a values card per environment */}
      <Block
        position={[0, repo ? 0.3 : HIDDEN_Y, GIT_Z]}
        size={[4.6, 0.6, 1.6]}
        color={palette.teal}
        highlighted={highlight.has('git')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, repo ? 0.95 : HIDDEN_Y, GIT_Z]}
        size={[1.2, 0.7, 0.9]}
        color={palette.violet}
        highlighted={highlight.has('git')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.2, repo ? 0.85 : HIDDEN_Y, GIT_Z]}
        size={[0.7, 0.5, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('dev-values')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.2, repo ? 0.85 : HIDDEN_Y, GIT_Z]}
        size={[0.7, 0.5, 0.08]}
        color={palette.orange}
        highlighted={highlight.has('prod-values')}
        reducedMotion={reducedMotion}
      />

      {/* A branch per environment: two rails that drift apart, with a pink gap between them */}
      {[-1, 1].map((side) => (
        <Block
          key={`branch-${side}`}
          position={[side * 1.4, branches ? 0.08 : HIDDEN_Y, GIT_Z - 1.6]}
          size={[0.25, 0.16, 1.8]}
          color={palette.slate}
          highlighted={highlight.has('branches')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[0, branches ? 0.05 : HIDDEN_Y, GIT_Z - 1.8]}
        size={[2.2, 0.1, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('branches')}
        reducedMotion={reducedMotion}
      />

      {/* Argo CD, between Git and the cluster */}
      <Block
        position={[0, repo ? 0.4 : HIDDEN_Y, 0]}
        size={[1.4, 0.8, 1]}
        color={palette.orange}
        highlighted={highlight.has('argo')}
        reducedMotion={reducedMotion}
      />

      {/* The image, built once */}
      <Block
        position={[3.2, image ? 0.4 : HIDDEN_Y, GIT_Z]}
        size={[0.8, 0.8, 0.8]}
        color={palette.teal}
        highlighted={highlight.has('image')}
        reducedMotion={reducedMotion}
      />

      {/* Pull requests: one into dev's values, then one into prod's */}
      <Block
        position={[-1.2, devPromoted ? 1.35 : HIDDEN_Y, GIT_Z + 0.2]}
        size={[0.6, 0.4, 0.06]}
        color={palette.yellow}
        highlighted={highlight.has('pr-dev')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.2, prodPromoted ? 1.35 : HIDDEN_Y, GIT_Z + 0.2]}
        size={[0.6, 0.4, 0.06]}
        color={palette.yellow}
        highlighted={highlight.has('pr-prod')}
        reducedMotion={reducedMotion}
      />

      {/* The two environments: dev with one Pod, prod with three */}
      <Block
        position={[DEV_X, 0.1, PLATFORM_Z]}
        size={[2.4, 0.2, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('dev')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[DEV_X, 0.5, PLATFORM_Z]}
        size={[0.6, 0.6, 0.6]}
        color={devPromoted ? palette.teal : palette.slate}
        highlighted={highlight.has('dev')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROD_X, 0.1, PLATFORM_Z]}
        size={[2.8, 0.2, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('prod')}
        reducedMotion={reducedMotion}
      />
      {[-0.8, 0, 0.8].map((offset) => (
        <Block
          key={`prod-pod-${offset}`}
          position={[PROD_X + offset, 0.5, PLATFORM_Z]}
          size={[0.6, 0.6, 0.6]}
          color={prodPromoted ? palette.teal : palette.slate}
          highlighted={highlight.has('prod')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
