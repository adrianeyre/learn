import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './terraform-in-the-cloud.meta';

/**
 * Terraform · Terraform in the Cloud — a laptop with the aws folder's code on the left, and an AWS Region on the
 * right. A provider block and a sign-in key join them; the plan shows see-through outlines with a price tag; the
 * apply makes a bucket (with the menu and a public access shield) and a table, each tagged; destroy empties it.
 */

const LAPTOP: Vec3 = [-3.8, 0, 0];
const REGION: Vec3 = [3, 0, 0];
const BUCKET: Vec3 = [REGION[0] - 1, 0, 0];
const TABLE: Vec3 = [REGION[0] + 1.3, 0, 0];

const CODE_SHEETS = [-0.6, -0.2, 0.2, 0.6];
const PROVIDER_SHOWN = new Set(['provider-and-tags', 'sign-in', 'plan-and-cost', 'apply-and-look', 'clean-up']);
const KEY_SHOWN = new Set(['sign-in', 'plan-and-cost', 'apply-and-look', 'clean-up']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const codeShown = stepId !== null;
  const provider = stepId !== null && PROVIDER_SHOWN.has(stepId);
  const key = stepId !== null && KEY_SHOWN.has(stepId);
  const planned = stepId === 'plan-and-cost';
  const made = stepId === 'apply-and-look';

  // Real resources rise out of the platform when applied, and sink away when destroyed.
  const up = (y: number): number => (made ? y : -2);

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Your laptop, with the aws folder's four files */}
      <Block
        position={[LAPTOP[0], 0.35, LAPTOP[2]]}
        size={[2.2, 0.7, 1.8]}
        color={palette.violet}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />
      {CODE_SHEETS.map((x, i) => (
        <Block
          key={`code-${i}`}
          position={[LAPTOP[0] + x, codeShown ? 1.05 : -1, LAPTOP[2]]}
          size={[0.3, 0.7, 0.9]}
          color={palette.yellow}
          highlighted={highlight.has('code')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The AWS Region: a platform where everything is made */}
      <Block
        position={[REGION[0], 0.1, REGION[2]]}
        size={[4.6, 0.2, 3.2]}
        color={palette.slate}
        highlighted={highlight.has('region')}
        reducedMotion={reducedMotion}
      />

      {/* The provider block joining the code to the Region, and the sign-in key on it */}
      <Block
        position={[-0.6, provider ? 0.25 : -1, 0]}
        size={[3.2, 0.25, 0.5]}
        color={palette.violet}
        highlighted={highlight.has('provider')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-0.6, key ? 0.75 : -1, 0]}
        size={[0.7, 0.35, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('key')}
        reducedMotion={reducedMotion}
      />

      {/* The plan: see-through outlines of what will be made, and a price tag */}
      <Block
        position={[BUCKET[0], planned ? 0.85 : -2, BUCKET[2]]}
        size={[1.6, 1.3, 1.6]}
        color={palette.teal}
        opacity={0.3}
        highlighted={highlight.has('ghost-bucket')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[TABLE[0], planned ? 0.6 : -2, TABLE[2]]}
        size={[1.4, 0.8, 1.4]}
        color={palette.pink}
        opacity={0.3}
        highlighted={highlight.has('ghost-table')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[REGION[0] + 0.2, planned ? 2.2 : -2, REGION[2] + 1]}
        size={[0.7, 0.4, 0.1]}
        color={palette.yellow}
        highlighted={highlight.has('price')}
        reducedMotion={reducedMotion}
      />

      {/* Applied: the bucket, the menu inside it, its public access shield, and the orders table */}
      <Block
        position={[BUCKET[0], up(0.85), BUCKET[2]]}
        size={[1.6, 1.3, 1.6]}
        color={palette.teal}
        highlighted={highlight.has('bucket')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BUCKET[0], up(1.6), BUCKET[2]]}
        size={[0.6, 0.15, 0.8]}
        color="#fff7ea"
        highlighted={highlight.has('menu')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[BUCKET[0], up(0.85), BUCKET[2] + 0.86]}
        size={[1, 0.9, 0.1]}
        color={palette.orange}
        highlighted={highlight.has('shield')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[TABLE[0], up(0.6), TABLE[2]]}
        size={[1.4, 0.8, 1.4]}
        color={palette.pink}
        highlighted={highlight.has('table')}
        reducedMotion={reducedMotion}
      />

      {/* The learn-cafe tag each resource wears, from default_tags */}
      <Block
        position={[BUCKET[0] + 0.82, up(1.3), BUCKET[2] - 0.4]}
        size={[0.08, 0.3, 0.3]}
        color={palette.orange}
        highlighted={highlight.has('tags')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[TABLE[0] + 0.72, up(0.8), TABLE[2] - 0.4]}
        size={[0.08, 0.3, 0.3]}
        color={palette.orange}
        highlighted={highlight.has('tags')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
