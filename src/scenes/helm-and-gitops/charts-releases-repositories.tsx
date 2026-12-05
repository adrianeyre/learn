import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './charts-releases-repositories.meta';

/**
 * Helm & GitOps · Charts, Releases & Repositories — a violet chart box (with three layers for Chart.yaml, values.yaml
 * and templates) and a yellow version tag; a slate shelf of charts with a yellow index card (a classic repository);
 * a teal registry block holding a chart beside two image boxes (an OCI registry); two release platforms in front;
 * and a stack of orange revision cards behind the first release.
 */

const ORDER = [
  'what-is-a-chart',
  'chart-versions',
  'chart-repositories',
  'oci-registries',
  'releases',
  'revisions',
  'how-it-fits',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const RELEASE_Z = 2;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const chart = reached(stepId, 'what-is-a-chart');
  const versions = reached(stepId, 'chart-versions');
  const repository = reached(stepId, 'chart-repositories');
  const registry = reached(stepId, 'oci-registries');
  const releases = reached(stepId, 'releases');
  const revisions = reached(stepId, 'revisions');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The chart, with layers for Chart.yaml, values.yaml and templates/ */}
      <Block
        position={[0, chart ? 0.5 : HIDDEN_Y, -0.6]}
        size={[1.6, 1, 1.2]}
        color={palette.violet}
        highlighted={highlight.has('chart')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((layer) => (
        <Block
          key={`layer-${layer}`}
          position={[0, chart ? 1.08 + layer * 0.14 : HIDDEN_Y, -0.6]}
          size={[1.4 - layer * 0.2, 0.1, 1 - layer * 0.15]}
          color={layer === 1 ? palette.yellow : palette.slate}
          highlighted={highlight.has('chart')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The chart's version tag, and the app inside with its own appVersion */}
      <Block
        position={[0.95, versions ? 0.9 : HIDDEN_Y, -0.1]}
        size={[0.3, 0.4, 0.06]}
        color={palette.yellow}
        highlighted={highlight.has('version-tag')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, versions && !releases ? 1.75 : HIDDEN_Y, -0.6]}
        size={[0.4, 0.4, 0.4]}
        color={palette.teal}
        highlighted={highlight.has('version-tag')}
        reducedMotion={reducedMotion}
      />

      {/* A classic chart repository: a shelf of charts and an index card */}
      <Block
        position={[-3.4, repository ? 0.15 : HIDDEN_Y, -1.2]}
        size={[2.6, 0.3, 1.4]}
        color={palette.slate}
        highlighted={highlight.has('repository')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((box) => (
        <Block
          key={`repo-chart-${box}`}
          position={[-4.2 + box * 0.8, repository ? 0.6 : HIDDEN_Y, -1.4]}
          size={[0.6, 0.6, 0.6]}
          color={palette.violet}
          highlighted={highlight.has('repository')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[-3.4, repository ? 0.55 : HIDDEN_Y, -0.55]}
        size={[1.2, 0.5, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('index')}
        reducedMotion={reducedMotion}
      />

      {/* An OCI registry: a chart stored beside container images */}
      <Block
        position={[3.4, registry ? 0.15 : HIDDEN_Y, -1.2]}
        size={[2.6, 0.3, 1.4]}
        color={palette.teal}
        highlighted={highlight.has('registry')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[2.6, registry ? 0.6 : HIDDEN_Y, -1.2]}
        size={[0.6, 0.6, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('registry')}
        reducedMotion={reducedMotion}
      />
      {[0, 1].map((image) => (
        <Block
          key={`image-${image}`}
          position={[3.5 + image * 0.8, registry ? 0.6 : HIDDEN_Y, -1.2]}
          size={[0.6, 0.6, 0.6]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Two releases of the same chart, each with a Pod */}
      <Block
        position={[-1.8, releases ? 0.1 : HIDDEN_Y, RELEASE_Z]}
        size={[2.4, 0.2, 1.6]}
        color={palette.slate}
        highlighted={highlight.has('release-a')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.8, releases ? 0.1 : HIDDEN_Y, RELEASE_Z]}
        size={[2.4, 0.2, 1.6]}
        color={palette.slate}
        highlighted={highlight.has('release-b')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.8, releases ? 0.5 : HIDDEN_Y, RELEASE_Z]}
        size={[0.6, 0.6, 0.6]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.8, releases ? 0.5 : HIDDEN_Y, RELEASE_Z]}
        size={[0.6, 0.6, 0.6]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />

      {/* Revisions of the first release: one card per change, the newest on top */}
      {[0, 1].map((revision) => (
        <Block
          key={`revision-${revision}`}
          position={[-3.4, revisions ? 0.1 + revision * 0.22 : HIDDEN_Y, RELEASE_Z]}
          size={[0.7, 0.16, 0.9]}
          color={revision === 1 ? palette.orange : palette.yellow}
          highlighted={highlight.has('revisions')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
