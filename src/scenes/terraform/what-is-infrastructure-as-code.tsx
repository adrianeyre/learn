import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './what-is-infrastructure-as-code.meta';

/**
 * Terraform · What Is Infrastructure as Code? — the café's menu page (a teal container) at the back, with three ways
 * to make it in front: a slate screen to click, an orange staircase of script steps and a violet file of code. The
 * script clashes when run twice; the file feeds a yellow Terraform block, which reaches Docker and a cloud through
 * provider plugs; last, a teal OpenTofu block rises beside Terraform, reading the same file.
 */

// Anything that comes and goes rises from, and sinks back below, the floor.
const BELOW = -1.5;

const MENU: Vec3 = [0, 0.6, -2.5];
const CLASH: Vec3 = [1.4, 0.6, -2.1];

const SCRIPT_STEPS: Vec3[] = [
  [-4.6, 0.15, 0.4],
  [-4.1, 0.45, 0],
  [-3.6, 0.75, -0.4],
  [-3.1, 1.05, -0.8],
];

const TOOLS: { x: number; color: string }[] = [
  { x: -0.7, color: palette.orange },
  { x: 0, color: palette.teal },
  { x: 0.7, color: palette.violet },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const setUp = stepId === 'get-set-up';
  const clash = stepId === 'imperative-script';
  const terraform = stepId === 'where-terraform-fits' || stepId === 'licence-and-opentofu';
  const opentofu = stepId === 'licence-and-opentofu';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The café's menu page: one nginx container */}
      <Block
        position={MENU}
        size={[1.6, 1.2, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('menu')}
        reducedMotion={reducedMotion}
      />

      {/* Running the script a second time: a clashing container with the same name */}
      <Block
        position={clash ? CLASH : [CLASH[0], BELOW, CLASH[2]]}
        size={[1.2, 1, 1]}
        color={palette.pink}
        highlighted={highlight.has('clash')}
        reducedMotion={reducedMotion}
      />

      {/* Clicking: a slate screen with a pink pointer */}
      <Block
        position={[-4.2, 1, 2.6]}
        size={[1.6, 1.1, 0.12]}
        color={palette.slate}
        highlighted={highlight.has('console')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-4.2, 0.25, 2.6]}
        size={[0.15, 0.5, 0.15]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.85, 0.85, 2.7]}
        size={[0.18, 0.18, 0.08]}
        color={palette.pink}
        reducedMotion={reducedMotion}
      />

      {/* Typing commands: a script's four steps, one after another */}
      {SCRIPT_STEPS.map((at) => (
        <Block
          key={`step-${at.join(',')}`}
          position={at}
          size={[0.9, 0.3, 0.7]}
          color={palette.orange}
          highlighted={highlight.has('script')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Code: main.tf, a violet file standing on its end */}
      <Block
        position={[4.2, 0.9, 0.6]}
        size={[1.2, 1.8, 0.15]}
        color={palette.violet}
        highlighted={highlight.has('code')}
        reducedMotion={reducedMotion}
      />

      {/* Getting set up: a laptop with Git, Docker and Terraform rising from it */}
      <Block
        position={setUp ? [0, 0.1, 2.4] : [0, BELOW, 2.4]}
        size={[2.4, 0.2, 1.4]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      {TOOLS.map((tool) => (
        <Block
          key={`tool-${tool.color}`}
          position={setUp ? [tool.x, 0.6, 2.4] : [tool.x, BELOW, 2.4]}
          size={[0.5, 0.5, 0.5]}
          color={tool.color}
          highlighted={highlight.has('tools')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Terraform: a yellow block between the file and the real things */}
      <Block
        position={terraform ? [2.4, 0.5, -0.6] : [2.4, BELOW, -0.6]}
        size={[1.1, 1, 1.1]}
        color={palette.yellow}
        highlighted={highlight.has('terraform')}
        reducedMotion={reducedMotion}
      />
      {/* Provider plugs: teal for Docker (to the menu), orange for AWS (to a grey cloud) */}
      <Block
        position={terraform ? [1.25, 0.3, -1.6] : [1.25, BELOW, -1.6]}
        size={[0.6, 0.3, 0.3]}
        color={palette.teal}
        highlighted={highlight.has('providers')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={terraform ? [3.6, 0.3, -1.6] : [3.6, BELOW, -1.6]}
        size={[0.6, 0.3, 0.3]}
        color={palette.orange}
        highlighted={highlight.has('providers')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={terraform ? [4.6, 1, -2.8] : [4.6, BELOW, -2.8]}
        size={[1.8, 0.9, 1.2]}
        color="#c9cdd8"
        reducedMotion={reducedMotion}
      />

      {/* OpenTofu: a teal engine beside Terraform, reading the same file */}
      <Block
        position={opentofu ? [2.4, 0.5, 0.8] : [2.4, BELOW, 0.8]}
        size={[1.1, 1, 1.1]}
        color={palette.teal}
        highlighted={highlight.has('opentofu')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
