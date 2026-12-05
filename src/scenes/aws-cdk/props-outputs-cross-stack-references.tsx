import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './props-outputs-cross-stack-references.meta';

/**
 * AWS CDK in TypeScript · Props, Outputs & Cross-Stack References — two stack platforms: CafeMessaging on the left
 * with its queue, Cafe on the right with its menu bucket. A props card and a tsc gate arrive in front of Cafe, then
 * its two output tags, then the CDK's output tag on the queue and a thin weak line between the stacks, which thickens
 * under a purple Export lock for the strong reference. Each shot keeps what the shots before it added.
 */

const ORDER = ['typed-props', 'type-checks', 'cfn-output', 'share-a-resource', 'strong-references'];
const HIDDEN = -2.5;
const CREAM = '#fff7ea';

const MESSAGING: Vec3 = [-4, 0.1, 0];
const CAFE: Vec3 = [3, 0.1, 0];
const QUEUE: Vec3 = [-4, 0.55, -0.6];
const BUCKET: Vec3 = [3, 0.75, -0.8];
const PROPS: Vec3 = [3, 1.1, 2.6];
const GATE: Vec3 = [3, 0.8, 1.7];
const MENU_OUTPUT: Vec3 = [2.2, 0.45, 1.1];
const QUEUE_OUTPUT: Vec3 = [3.8, 0.45, 1.1];
const PRODUCER_OUTPUT: Vec3 = [-4, 0.45, 1.1];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : ORDER.indexOf(stepId);
  const from = (id: string) => index >= ORDER.indexOf(id);

  const props = from('typed-props');
  const gate = from('type-checks');
  const outputs = from('cfn-output');
  const shared = from('share-a-resource');
  const strong = from('strong-references');

  // The line from the producer's output tag to the café's OrderPlacedQueueUrl tag: thin when weak, thick when strong.
  const lineLength = QUEUE_OUTPUT[0] - PRODUCER_OUTPUT[0];
  const lineMid: Vec3 = [(QUEUE_OUTPUT[0] + PRODUCER_OUTPUT[0]) / 2, 0.3, 1.45];
  const hide = (p: Vec3): Vec3 => [p[0], HIDDEN, p[2]];

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The two stacks: grey platforms */}
      <Block position={MESSAGING} size={[3.2, 0.2, 3.6]} color={palette.slate} reducedMotion={reducedMotion} />
      <Block position={CAFE} size={[4.2, 0.2, 3.6]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The "order placed" queue in CafeMessaging, and the menu bucket in Cafe */}
      <Block
        position={QUEUE}
        size={[2.4, 0.7, 0.8]}
        color={palette.yellow}
        highlighted={highlight.has('queue')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={BUCKET}
        size={[1.4, 1.1, 1.4]}
        color={palette.teal}
        highlighted={highlight.has('bucket')}
        reducedMotion={reducedMotion}
      />

      {/* CafeStackProps: a purple card in front of the café's stack */}
      <Block
        position={props ? PROPS : hide(PROPS)}
        size={[1.8, 1, 0.12]}
        color={palette.violet}
        highlighted={highlight.has('props')}
        reducedMotion={reducedMotion}
      />

      {/* tsc: a pink gate between the card and the stack */}
      <Block
        position={gate ? GATE : [GATE[0], HIDDEN - 1, GATE[2]]}
        size={[2.4, 1.4, 0.12]}
        color={palette.pink}
        opacity={0.55}
        highlighted={highlight.has('gate')}
        reducedMotion={reducedMotion}
      />

      {/* The café's two outputs: cream tags at the front of its platform */}
      {[MENU_OUTPUT, QUEUE_OUTPUT].map((tag) => (
        <Block
          key={`output-${tag[0]}`}
          position={outputs ? tag : hide(tag)}
          size={[1, 0.5, 0.3]}
          color={CREAM}
          highlighted={highlight.has('outputs')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The output the CDK adds to CafeMessaging for the reference */}
      <Block
        position={shared ? PRODUCER_OUTPUT : hide(PRODUCER_OUTPUT)}
        size={[1, 0.5, 0.3]}
        color={palette.orange}
        highlighted={highlight.has('producer-output')}
        reducedMotion={reducedMotion}
      />

      {/* The reference between the stacks: thin and weak, then thick and strong */}
      <Block
        position={shared ? lineMid : hide(lineMid)}
        size={strong ? [lineLength, 0.22, 0.32] : [lineLength, 0.08, 0.14]}
        color={CREAM}
        highlighted={highlight.has('weak-line') || highlight.has('strong-line')}
        reducedMotion={reducedMotion}
      />

      {/* The Export: a purple lock on the producer's output tag */}
      <Block
        position={strong ? [PRODUCER_OUTPUT[0], 0.95, PRODUCER_OUTPUT[2]] : hide(PRODUCER_OUTPUT)}
        size={[0.5, 0.4, 0.5]}
        color={palette.violet}
        highlighted={highlight.has('export')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
