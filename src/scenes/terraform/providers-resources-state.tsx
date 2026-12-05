import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './providers-resources-state.meta';

/**
 * Terraform · Providers, Resources & State — three areas side by side: the code (a violet file with its resources),
 * the state (a yellow ledger) and the real world (Docker, a slate platform). A teal plug, the Docker provider, joins
 * Terraform to Docker; apply makes the real image and container; the ledger's rows link each resource to its real
 * thing; last, the real container is replaced after being removed by hand.
 */

const BELOW = -1.5;
const CODE_X = -3.8;
const REAL_X = 3.8;

// Each resource, in the code and in the real world: the image (orange) and the menu container (teal).
interface Resource {
  z: number;
  size: Vec3;
  color: string;
}
const IMAGE: Resource = { z: -0.9, size: [0.8, 0.6, 0.8], color: palette.orange };
const CONTAINER: Resource = { z: 0.9, size: [1, 0.9, 0.9], color: palette.teal };
const RESOURCES = [IMAGE, CONTAINER];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const made = stepId === 'apply' || stepId === 'state' || stepId === 'state-and-reality';
  const stateShown = stepId === 'state' || stepId === 'state-and-reality';
  const replaced = stepId === 'state-and-reality';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The code: main.tf, a violet file at the back of the left area */}
      <Block position={[CODE_X, 1, -2.2]} size={[1.6, 2, 0.15]} color={palette.violet} reducedMotion={reducedMotion} />
      {/* The lock file: a small orange tab beside it */}
      <Block
        position={[CODE_X + 1.2, 0.35, -2.2]}
        size={[0.5, 0.7, 0.1]}
        color={palette.orange}
        highlighted={highlight.has('lock')}
        reducedMotion={reducedMotion}
      />

      {/* The resources, as written in the code */}
      {RESOURCES.map((r) => (
        <Block
          key={`code-${r.color}`}
          position={[CODE_X, r.size[1] / 2, r.z]}
          size={r.size}
          color={r.color}
          highlighted={highlight.has('resources')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* The reference: the container uses the image's id */}
      <Block
        position={[CODE_X, 0.05, 0]}
        size={[0.15, 0.08, 1]}
        color={palette.yellow}
        highlighted={highlight.has('reference')}
        reducedMotion={reducedMotion}
      />

      {/* The real world: Docker on your computer, a slate platform */}
      <Block position={[REAL_X, 0.1, 0]} size={[2.6, 0.2, 3.6]} color={palette.slate} reducedMotion={reducedMotion} />
      {/* The Docker provider: a teal plug between the state and Docker */}
      <Block
        position={[2, 0.25, 0]}
        size={[0.7, 0.3, 0.35]}
        color={palette.teal}
        highlighted={highlight.has('provider')}
        reducedMotion={reducedMotion}
      />

      {/* The real image and container, made by apply */}
      <Block
        position={made ? [REAL_X, 0.5, IMAGE.z] : [REAL_X, BELOW, IMAGE.z]}
        size={IMAGE.size}
        color={IMAGE.color}
        highlighted={highlight.has('real')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={made ? [REAL_X, 0.65, CONTAINER.z] : [REAL_X, BELOW, CONTAINER.z]}
        size={CONTAINER.size}
        color={CONTAINER.color}
        highlighted={highlight.has('real') || highlight.has('real-container')}
        reducedMotion={reducedMotion}
      />
      {/* The container removed by hand: a pink ghost sinking away beside its replacement */}
      <Block
        position={replaced ? [REAL_X + 0.9, 0.1, 1.7] : [REAL_X + 0.9, BELOW, 1.7]}
        size={[0.7, 0.15, 0.7]}
        color={palette.pink}
        opacity={0.5}
        reducedMotion={reducedMotion}
      />

      {/* The state: a yellow ledger with a row for each resource, linked to both sides */}
      <Block
        position={stateShown ? [0, 0.6, -2] : [0, BELOW, -2]}
        size={[1.8, 1.2, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('state')}
        reducedMotion={reducedMotion}
      />
      {RESOURCES.map((r) => (
        <Block
          key={`row-${r.color}`}
          position={stateShown ? [0, 0.08, r.z] : [0, BELOW, r.z]}
          size={[6.2, 0.06, 0.12]}
          color={r.color}
          highlighted={highlight.has('state')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
