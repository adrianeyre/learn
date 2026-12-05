import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './why-package-kubernetes-apps.meta';

/**
 * Helm & GitOps · Why Package Kubernetes Apps? — two platforms (cafe-dev and cafe-prod) run the café's Pods. Behind
 * each stands a stack of five slate YAML sheets; one prod sheet turns pink (drift) and a prod Pod vanishes (scaled by
 * hand). The stacks then merge into one violet chart with a yellow and an orange values card, and a teal Git block and
 * an orange Argo CD block appear above it.
 */

const ORDER = [
  'one-cafe-many-places',
  'copy-paste-yaml',
  'where-copies-break',
  'what-a-package-manager-adds',
  'meet-helm',
  'meet-gitops',
  'where-each-helps',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const DEV_X = -2.6;
const PROD_X = 2.6;
const PLATFORM_Z = 1.6;
const SHEETS = 5;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const platforms = reached(stepId, 'one-cafe-many-places');
  const packaged = reached(stepId, 'what-a-package-manager-adds');
  const copies = reached(stepId, 'copy-paste-yaml') && !packaged;
  const drifted = stepId === 'where-copies-break';
  const values = reached(stepId, 'meet-helm');
  const gitops = reached(stepId, 'meet-gitops');
  const prodPods = drifted ? 2 : 3;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The two environments: a platform each */}
      <Block
        position={[DEV_X, platforms ? 0.1 : HIDDEN_Y, PLATFORM_Z]}
        size={[3.4, 0.2, 2.2]}
        color={palette.slate}
        highlighted={highlight.has('dev')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROD_X, platforms ? 0.1 : HIDDEN_Y, PLATFORM_Z]}
        size={[3.4, 0.2, 2.2]}
        color={palette.slate}
        highlighted={highlight.has('prod')}
        reducedMotion={reducedMotion}
      />

      {/* Dev's one Pod, prod's three (two after it's scaled by hand) */}
      <Block
        position={[DEV_X, platforms ? 0.55 : HIDDEN_Y, PLATFORM_Z]}
        size={[0.7, 0.7, 0.7]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((pod) => (
        <Block
          key={`prod-pod-${pod}`}
          position={[PROD_X - 1 + pod, platforms && pod < prodPods ? 0.55 : HIDDEN_Y, PLATFORM_Z]}
          size={[0.7, 0.7, 0.7]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The hand-made copies: five sheets behind each platform; one prod sheet drifts */}
      {Array.from({ length: SHEETS }, (_, sheet) => (
        <Block
          key={`dev-sheet-${sheet}`}
          position={[copies ? DEV_X : 0, copies ? 0.15 + sheet * 0.26 : HIDDEN_Y, -1.2]}
          size={[2.2, 0.18, 1.5]}
          color={palette.slate}
          highlighted={highlight.has('copies')}
          reducedMotion={reducedMotion}
        />
      ))}
      {Array.from({ length: SHEETS }, (_, sheet) => (
        <Block
          key={`prod-sheet-${sheet}`}
          position={[copies ? PROD_X : 0, copies ? 0.15 + sheet * 0.26 : HIDDEN_Y, -1.2]}
          size={[2.2, 0.18, 1.5]}
          color={drifted && sheet === 2 ? palette.pink : palette.slate}
          highlighted={highlight.has('copies') || (sheet === 2 && highlight.has('drift'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* One package: the chart */}
      <Block
        position={[0, packaged ? 0.6 : HIDDEN_Y, -1.2]}
        size={[2.4, 1.2, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('chart')}
        reducedMotion={reducedMotion}
      />

      {/* A values card per environment */}
      <Block
        position={[-0.6, values ? 1.32 : HIDDEN_Y, -1.2]}
        size={[0.9, 0.14, 1.1]}
        color={palette.yellow}
        highlighted={highlight.has('values')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.6, values ? 1.32 : HIDDEN_Y, -1.2]}
        size={[0.9, 0.14, 1.1]}
        color={palette.orange}
        highlighted={highlight.has('values')}
        reducedMotion={reducedMotion}
      />

      {/* GitOps: the Git repository and Argo CD above the chart */}
      <Block
        position={[-0.9, gitops ? 2.6 : HIDDEN_Y, -2.6]}
        size={[1.4, 1, 1]}
        color={palette.teal}
        highlighted={highlight.has('git')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.9, gitops ? 2.6 : HIDDEN_Y, -2.6]}
        size={[1.2, 0.8, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('argo')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
