import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './argo-cd-basics.meta';

/**
 * Helm & GitOps · Argo CD Basics — an orange argocd platform in the middle holds three parts: the repo server, the
 * application controller and the API server. A teal Git block rises at the back left, with a violet chart and two
 * yellow Application cards on it. A beam joins Git to the repo server. On the right, dev and prod platforms fill with
 * the café's teal Pods (prod also gets a pink Redis Pod). On the self-heal Step, a pink extra Pod in dev sinks away.
 */

const ORDER = [
  'meet-argo-cd',
  'install-argo-cd',
  'push-your-repository',
  'what-is-an-application',
  'sync-the-cafe',
  'self-heal',
  'how-it-fits',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const ARGO_X = -0.6;
const ARGO_Z = 1.4;
const GIT_X = -3.6;
const GIT_Z = -2;
const ENV_X = 3.4;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const argoSketch = reached(stepId, 'meet-argo-cd');
  const installed = reached(stepId, 'install-argo-cd');
  const pushed = reached(stepId, 'push-your-repository');
  const applications = reached(stepId, 'what-is-an-application');
  const synced = reached(stepId, 'sync-the-cafe');
  const healing = stepId === 'self-heal';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The argocd namespace and its three main parts */}
      <Block
        position={[ARGO_X, argoSketch ? 0.1 : HIDDEN_Y, ARGO_Z]}
        size={[3.6, 0.2, 2]}
        color={palette.orange}
        highlighted={highlight.has('argocd')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((part) => (
        <Block
          key={`argo-part-${part}`}
          position={[ARGO_X - 1.1 + part * 1.1, installed ? 0.5 : HIDDEN_Y, ARGO_Z]}
          size={[0.8, 0.6, 0.8]}
          color={part === 1 ? palette.violet : palette.slate}
          highlighted={highlight.has(part === 1 ? 'controller' : 'argocd')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Git, with the chart and the Applications in it */}
      <Block
        position={[GIT_X, pushed ? 0.5 : HIDDEN_Y, GIT_Z]}
        size={[2, 1, 1.6]}
        color={palette.teal}
        highlighted={highlight.has('git')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[GIT_X - 0.4, pushed ? 1.2 : HIDDEN_Y, GIT_Z]}
        size={[0.7, 0.4, 0.7]}
        color={palette.violet}
        highlighted={highlight.has('git')}
        reducedMotion={reducedMotion}
      />
      {[0, 1].map((app) => (
        <Block
          key={`application-${app}`}
          position={[GIT_X + 0.45 + app * 0.35, applications ? 1.25 : HIDDEN_Y, GIT_Z + 0.3]}
          size={[0.25, 0.5, 0.06]}
          color={palette.yellow}
          highlighted={highlight.has('applications')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The repo server reads Git */}
      <Block
        position={[(GIT_X + ARGO_X - 1.1) / 2, applications ? 0.6 : HIDDEN_Y, (GIT_Z + ARGO_Z) / 2]}
        size={[0.06, 0.06, 3.8]}
        color={palette.orange}
        highlighted={highlight.has('applications')}
        reducedMotion={reducedMotion}
      />

      {/* dev and prod, synced from Git */}
      <Block
        position={[ENV_X, synced ? 0.1 : HIDDEN_Y, -0.6]}
        size={[2.6, 0.2, 1.6]}
        color={palette.slate}
        highlighted={highlight.has('dev')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ENV_X - 0.6, synced ? 0.5 : HIDDEN_Y, -0.6]}
        size={[0.55, 0.6, 0.55]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      {/* Drift in dev, being undone by self-heal */}
      <Block
        position={[ENV_X + 0.4, healing ? 0.5 : HIDDEN_Y, -0.6]}
        size={[0.55, 0.6, 0.55]}
        color={palette.pink}
        highlighted={highlight.has('drift')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[ENV_X, synced ? 0.1 : HIDDEN_Y, 2]}
        size={[2.6, 0.2, 1.6]}
        color={palette.slate}
        highlighted={highlight.has('prod')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((pod) => (
        <Block
          key={`prod-pod-${pod}`}
          position={[ENV_X - 0.9 + pod * 0.6, synced ? 0.5 : HIDDEN_Y, 2]}
          size={[0.45, 0.6, 0.45]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[ENV_X + 0.95, synced ? 0.5 : HIDDEN_Y, 2]}
        size={[0.45, 0.6, 0.45]}
        color={palette.pink}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
