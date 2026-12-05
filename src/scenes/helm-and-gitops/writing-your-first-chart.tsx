import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './writing-your-first-chart.meta';

/**
 * Helm & GitOps · Writing Your First Chart — slate manifest sheets on the left, a violet chart box in the middle
 * with a yellow Chart.yaml card, a values card and its templates, a teal lint gate in front, and a release platform
 * with two café Pods on the right.
 */

const ORDER = [
  'helm-create',
  'chart-layout',
  'chart-yaml',
  'bring-in-manifests',
  'helm-lint',
  'render-before-install',
  'install-your-chart',
  'how-it-fits',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const SHEETS = 7;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const created = reached(stepId, 'helm-create');
  const movedIn = reached(stepId, 'bring-in-manifests');
  const linted = reached(stepId, 'helm-lint');
  const installed = reached(stepId, 'install-your-chart');

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The café's manifests: a stack of sheets on the left until they move into the chart */}
      {Array.from({ length: SHEETS }, (_, sheet) => (
        <Block
          key={`sheet-${sheet}`}
          position={
            movedIn
              ? [-0.75 + (sheet % 4) * 0.5, 1.15, -0.25 + Math.floor(sheet / 4) * 0.5]
              : [-4, 0.08 + sheet * 0.1, 0]
          }
          size={movedIn ? [0.4, 0.5, 0.06] : [1, 0.08, 1.3]}
          color={palette.slate}
          highlighted={highlight.has('manifests') || (movedIn && highlight.has('templates'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The chart helm create made */}
      <Block
        position={[0, created ? 0.45 : HIDDEN_Y, 0]}
        size={[2.2, 0.9, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('chart')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.7, created ? 1.2 : HIDDEN_Y, -0.65]}
        size={[0.6, 0.6, 0.06]}
        color={palette.yellow}
        highlighted={highlight.has('chart-yaml')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.7, created ? 1.2 : HIDDEN_Y, -0.65]}
        size={[0.6, 0.6, 0.06]}
        color={palette.orange}
        highlighted={highlight.has('values')}
        reducedMotion={reducedMotion}
      />
      {/* The starter templates, which sink away when the café's manifests move in */}
      {[0, 1, 2, 3].map((starter) => (
        <Block
          key={`starter-${starter}`}
          position={[-0.75 + starter * 0.5, created && !movedIn ? 1.15 : HIDDEN_Y, 0.1]}
          size={[0.4, 0.5, 0.06]}
          color={palette.pink}
          highlighted={highlight.has('starters')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* helm lint: a teal gate in front of the chart */}
      <Block
        position={[-0.9, linted ? 0.5 : HIDDEN_Y, 1.6]}
        size={[0.2, 1, 0.2]}
        color={palette.teal}
        highlighted={highlight.has('lint')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0.9, linted ? 0.5 : HIDDEN_Y, 1.6]}
        size={[0.2, 1, 0.2]}
        color={palette.teal}
        highlighted={highlight.has('lint')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, linted ? 1.05 : HIDDEN_Y, 1.6]}
        size={[2, 0.14, 0.2]}
        color={palette.teal}
        highlighted={highlight.has('lint')}
        reducedMotion={reducedMotion}
      />

      {/* The release cafe, with two Pods */}
      <Block
        position={[3.6, installed ? 0.1 : HIDDEN_Y, 0]}
        size={[2.4, 0.2, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('release')}
        reducedMotion={reducedMotion}
      />
      {[0, 1].map((pod) => (
        <Block
          key={`pod-${pod}`}
          position={[3.1 + pod, installed ? 0.5 : HIDDEN_Y, 0]}
          size={[0.6, 0.6, 0.6]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
