import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './apps-stacks-constructs.meta';

/**
 * AWS CDK in TypeScript · Apps, Stacks & Constructs — the café's construct tree on the left (a slate App, a yellow
 * Cafe stack, a violet L2 MenuBucket holding two teal resources, and a lone teal L1 ReceiptsBucket), and on the right
 * an orange template sheet with one row for each resource, which rise when cdk synth writes them.
 */

// Anything that comes and goes rises from, and sinks back below, the floor.
const BELOW = -1.5;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  // The L1 receipts bucket only exists from the Step that adds it; the template rows exist once the app is synthesised.
  const showL1 = stepId === 'l1-beside-l2' || stepId === 'logical-ids';
  const showRows = stepId !== 'the-construct-tree';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The App, the root of the tree */}
      <Block
        position={[-2, 3.4, 0]}
        size={[1.6, 0.5, 1]}
        color={palette.slate}
        highlighted={highlight.has('app')}
        reducedMotion={reducedMotion}
      />
      {/* The Cafe stack, inside the App */}
      <Block
        position={[-2, 2.5, 0]}
        size={[3.6, 0.5, 1.2]}
        color={palette.yellow}
        highlighted={highlight.has('stack')}
        reducedMotion={reducedMotion}
      />
      {/* MenuBucket, an L2, holding the bucket (Resource) and its Policy */}
      <Block
        position={[-2.9, 1.6, 0]}
        size={[1.8, 0.5, 1]}
        color={palette.violet}
        highlighted={highlight.has('menu')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.4, 0.6, 0]}
        size={[0.7, 0.7, 0.7]}
        color={palette.teal}
        highlighted={highlight.has('menu-resource')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-2.4, 0.6, 0]}
        size={[0.7, 0.7, 0.7]}
        color={palette.teal}
        highlighted={highlight.has('menu-policy')}
        reducedMotion={reducedMotion}
      />
      {/* ReceiptsBucket, an L1, straight inside the stack */}
      <Block
        position={showL1 ? [-0.9, 1.1, 0] : [-0.9, BELOW, 0]}
        size={[0.8, 1.2, 0.8]}
        color={palette.teal}
        highlighted={highlight.has('receipts')}
        reducedMotion={reducedMotion}
      />

      {/* Cafe.template.json in cdk.out: an orange sheet with a row per resource */}
      <Block
        position={[3, 1.6, -0.3]}
        size={[2.6, 3.2, 0.15]}
        color={palette.orange}
        highlighted={highlight.has('template')}
        reducedMotion={reducedMotion}
      />
      {[2.6, 1.9, 1.2].map((y, row) => (
        <Block
          key={`row-${y}`}
          position={showRows && (row < 2 || showL1 || stepId === null) ? [3, y, -0.15] : [3, BELOW, -0.15]}
          size={[2, 0.35, 0.1]}
          color={palette.teal}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
