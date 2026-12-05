import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './templates-values.meta';

/**
 * Helm & GitOps · Templates & Values — a violet template sheet with yellow gaps and an orange optional part, a teal
 * helpers block behind it, values cards on the left (the defaults, then a small card per environment), and two
 * rendered environments on the right: dev with one Pod, prod with three.
 */

const ORDER = [
  'templates-have-gaps',
  'values-yaml',
  'helm-template',
  'functions-and-pipelines',
  'if-and-with',
  'helpers',
  'dev-and-prod-values',
  'how-it-fits',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const template = reached(stepId, 'templates-have-gaps');
  const defaults = reached(stepId, 'values-yaml');
  const rendered = reached(stepId, 'helm-template');
  const optional = reached(stepId, 'if-and-with');
  const helpers = reached(stepId, 'helpers');
  const environments = reached(stepId, 'dev-and-prod-values');

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The template: a violet sheet with yellow gaps, and an orange part that only some values turn on */}
      <Block
        position={[0, template ? 1.2 : HIDDEN_Y, 0]}
        size={[1.8, 2.2, 0.1]}
        color={palette.violet}
        highlighted={highlight.has('template')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((gap) => (
        <Block
          key={`gap-${gap}`}
          position={[0.2, template ? 1.8 - gap * 0.45 : HIDDEN_Y, 0.07]}
          size={[0.9, 0.22, 0.06]}
          color={palette.yellow}
          highlighted={highlight.has('gaps')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[0, optional ? 0.45 : HIDDEN_Y, 0.07]}
        size={[1.4, 0.3, 0.06]}
        color={palette.orange}
        highlighted={highlight.has('optional')}
        reducedMotion={reducedMotion}
      />

      {/* _helpers.tpl: shared pieces behind the template */}
      <Block
        position={[0, helpers ? 0.5 : HIDDEN_Y, -0.8]}
        size={[1.6, 1, 0.8]}
        color={palette.teal}
        highlighted={highlight.has('helpers')}
        reducedMotion={reducedMotion}
      />

      {/* Values: the defaults, then one small card per environment on top */}
      <Block
        position={[-3.2, defaults ? 0.15 : HIDDEN_Y, 0]}
        size={[1.8, 0.3, 1.4]}
        color={palette.slate}
        highlighted={highlight.has('defaults')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.6, environments ? 0.4 : HIDDEN_Y, 0]}
        size={[0.7, 0.2, 0.9]}
        color={palette.yellow}
        highlighted={highlight.has('env-values')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-2.8, environments ? 0.4 : HIDDEN_Y, 0]}
        size={[0.7, 0.2, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('env-values')}
        reducedMotion={reducedMotion}
      />

      {/* The rendered environments: dev with one Pod, prod with three */}
      <Block
        position={[3.2, rendered ? 0.1 : HIDDEN_Y, -1]}
        size={[2.4, 0.2, 1.4]}
        color={palette.slate}
        highlighted={highlight.has('dev')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[3.2, rendered ? 0.5 : HIDDEN_Y, -1]}
        size={[0.6, 0.6, 0.6]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[3.2, environments ? 0.1 : HIDDEN_Y, 1.2]}
        size={[2.4, 0.2, 1.4]}
        color={palette.slate}
        highlighted={highlight.has('prod')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((pod) => (
        <Block
          key={`prod-pod-${pod}`}
          position={[2.5 + pod * 0.7, environments ? 0.5 : HIDDEN_Y, 1.2]}
          size={[0.5, 0.5, 0.5]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
