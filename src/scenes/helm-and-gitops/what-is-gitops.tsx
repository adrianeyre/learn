import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './what-is-gitops.meta';

/**
 * Helm & GitOps · What Is GitOps? — a slate cluster platform on the right runs the café's teal Pod. Three laptops on
 * the left each push in with a slate beam; then a teal Git block appears at the back as the source of truth. The
 * push beams fade, and an orange GitOps tool inside the cluster pulls from Git with a beam of its own. A pink extra
 * Pod appears (drift), and three small blocks (observe, compare, act) circle the tool and remove it again.
 */

const ORDER = [
  'who-runs-helm',
  'git-source-of-truth',
  'push-deployment',
  'pull-deployment',
  'drift',
  'reconciliation-loops',
  'how-it-fits',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const CLUSTER_X = 2.4;
const GIT_X = -1.2;
const GIT_Z = -2.4;
const LOOP_STEPS = 3;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const cluster = reached(stepId, 'who-runs-helm');
  const git = reached(stepId, 'git-source-of-truth');
  const pull = reached(stepId, 'pull-deployment');
  const push = reached(stepId, 'who-runs-helm') && !pull;
  const drifted = stepId === 'drift';
  const loop = reached(stepId, 'reconciliation-loops');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The cluster, running the café */}
      <Block
        position={[CLUSTER_X, cluster ? 0.1 : HIDDEN_Y, 0.6]}
        size={[4, 0.2, 3.2]}
        color={palette.slate}
        highlighted={highlight.has('cluster')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[CLUSTER_X + 0.6, cluster ? 0.5 : HIDDEN_Y, 1.2]}
        size={[0.6, 0.6, 0.6]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      {/* Drift: a Pod nobody asked for in Git */}
      <Block
        position={[CLUSTER_X + 1.4, drifted ? 0.5 : HIDDEN_Y, 1.2]}
        size={[0.6, 0.6, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('drift')}
        reducedMotion={reducedMotion}
      />

      {/* Push: three laptops outside the cluster, each beaming changes in */}
      {[0, 1, 2].map((laptop) => (
        <Block
          key={`laptop-${laptop}`}
          position={[-4.4, push ? 0.2 : HIDDEN_Y, -0.4 + laptop * 1.2]}
          size={[0.9, 0.4, 0.7]}
          color={palette.slate}
          highlighted={highlight.has('push')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[0, 1, 2].map((beam) => (
        <Block
          key={`push-beam-${beam}`}
          position={[-2.1, push ? 0.3 : HIDDEN_Y, -0.4 + beam * 1.2]}
          size={[3.6, 0.06, 0.06]}
          color={palette.slate}
          highlighted={highlight.has('push')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Git: the source of truth */}
      <Block
        position={[GIT_X, git ? 0.6 : HIDDEN_Y, GIT_Z]}
        size={[1.6, 1.2, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('git')}
        reducedMotion={reducedMotion}
      />

      {/* Pull: a GitOps tool inside the cluster, reaching out to Git */}
      <Block
        position={[CLUSTER_X - 0.8, pull ? 0.45 : HIDDEN_Y, -0.2]}
        size={[0.8, 0.7, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('tool')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[(GIT_X + CLUSTER_X - 0.8) / 2, pull ? 0.5 : HIDDEN_Y, (GIT_Z - 0.2) / 2]}
        size={[3.6, 0.06, 0.06]}
        color={palette.orange}
        highlighted={highlight.has('tool')}
        reducedMotion={reducedMotion}
      />

      {/* The reconciliation loop: observe, compare, act, around the tool */}
      {Array.from({ length: LOOP_STEPS }, (_, i) => {
        const angle = (i / LOOP_STEPS) * Math.PI * 2;
        return (
          <Block
            key={`loop-${i}`}
            position={[CLUSTER_X - 0.8 + Math.cos(angle) * 1.1, loop ? 0.2 : HIDDEN_Y, -0.2 + Math.sin(angle) * 1.1]}
            size={[0.35, 0.2, 0.35]}
            color={i === 2 ? palette.violet : palette.yellow}
            highlighted={highlight.has('loop')}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
