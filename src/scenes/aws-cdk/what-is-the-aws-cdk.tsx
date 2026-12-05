import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './what-is-the-aws-cdk.meta';

/**
 * AWS CDK in TypeScript · What Is the AWS CDK? — a path from left to right: a slate laptop (your computer) under the
 * violet app file, an orange template sheet that cdk synth writes, a yellow CloudFormation block, and a grey AWS
 * cloud where the teal menu bucket appears once it is built. One shot per Lesson Step.
 */

// Anything that comes and goes rises from, and sinks back below, the floor.
const BELOW = -1.5;

// What is in view at each Step: the laptop (your computer), the template in cdk.out, and the built bucket.
const SHOWN: Record<string, { laptop: boolean; template: boolean; bucket: boolean }> = {
  'infrastructure-as-code': { laptop: false, template: false, bucket: false },
  'cdk-makes-cloudformation': { laptop: false, template: true, bucket: true },
  'cdk-cloudformation-terraform': { laptop: false, template: true, bucket: true },
  'get-set-up': { laptop: true, template: false, bucket: false },
  'typescript-in-5-minutes': { laptop: true, template: false, bucket: false },
  'synth-the-app': { laptop: true, template: true, bucket: false },
  'cdk-init': { laptop: true, template: false, bucket: false },
};
const BEFORE = { laptop: false, template: true, bucket: false };

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = (stepId ? SHOWN[stepId] : undefined) ?? BEFORE;
  const showLaptop = shown.laptop;
  const showTemplate = shown.template;
  const showBucket = shown.bucket;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* cdk init: a slate laptop the app rises from */}
      <Block
        position={showLaptop ? [-4.5, 0.1, 1.6] : [-4.5, BELOW, 1.6]}
        size={[2.2, 0.2, 1.3]}
        color={palette.slate}
        highlighted={highlight.has('laptop')}
        reducedMotion={reducedMotion}
      />

      {/* The café's TypeScript app: a violet file standing on its end */}
      <Block
        position={[-4.5, 0.95, 0]}
        size={[1.1, 1.7, 0.15]}
        color={palette.violet}
        highlighted={highlight.has('app')}
        reducedMotion={reducedMotion}
      />

      {/* The CloudFormation template that cdk synth writes into cdk.out */}
      <Block
        position={showTemplate ? [-1.5, 0.95, 0] : [-1.5, BELOW, 0]}
        size={[1.1, 1.7, 0.15]}
        color={palette.orange}
        highlighted={highlight.has('template')}
        reducedMotion={reducedMotion}
      />

      {/* CloudFormation, which does the building */}
      <Block
        position={[1.5, 0.6, 0]}
        size={[1.3, 1.2, 1.3]}
        color={palette.yellow}
        highlighted={highlight.has('cloudformation')}
        reducedMotion={reducedMotion}
      />

      {/* AWS: a grey cloud, with the menu bucket inside once it is built */}
      <Block
        position={[5, 0.25, -0.5]}
        size={[3, 0.5, 2.4]}
        color="#c9cdd8"
        highlighted={highlight.has('cloud')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={showBucket ? [5, 1, -0.5] : [5, BELOW, -0.5]}
        size={[1, 1, 1]}
        color={palette.teal}
        highlighted={highlight.has('bucket')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
