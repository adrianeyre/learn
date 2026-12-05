import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './writing-your-own-constructs.meta';

/**
 * AWS CDK in TypeScript · Writing Your Own Constructs — the CafeService construct is a see-through box at the back
 * holding a table and a function, with its props on its left and a grant between them. Two copies rise in front as
 * Feedback and Specials, both plugged into the café's one API, and a separate empty test stack on the right holds a
 * third copy with a green lamp. Each shot keeps what the shots before it added.
 */

const ORDER = [
  'what-is-a-construct',
  'design-the-props',
  'build-the-construct',
  'use-it-twice',
  'test-it-alone',
  'share-it',
];
const HIDDEN = -2.5;
const GREEN = '#3fbf6f';

const BLUEPRINT: Vec3 = [0, 0, -3.4];
const FEEDBACK: Vec3 = [-2.6, 0, 0.6];
const SPECIALS: Vec3 = [1.4, 0, 0.6];
const TEST_STACK: Vec3 = [5.6, 0, 0.4];

/** One CafeService: a see-through box holding a table, a function and (once granted) the grant between them. */
function Service({
  at,
  shown,
  grant,
  highlighted,
  reducedMotion,
}: {
  at: Vec3;
  shown: boolean;
  grant: boolean;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  const y = shown ? 0 : HIDDEN - 1;
  return (
    <>
      <Block
        position={[at[0], y + 0.8, at[2]]}
        size={[2.6, 1.6, 1.8]}
        color={palette.violet}
        opacity={0.3}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[at[0] - 0.6, y + 0.4, at[2]]}
        size={[0.9, 0.6, 0.9]}
        color={palette.teal}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[at[0] + 0.6, y + 0.5, at[2]]}
        size={[0.8, 0.8, 0.8]}
        color={palette.orange}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[at[0], grant && shown ? 0.5 : HIDDEN - 1, at[2]]}
        size={[0.4, 0.2, 0.3]}
        color={palette.pink}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : ORDER.indexOf(stepId);
  const from = (id: string) => index >= ORDER.indexOf(id);

  const blueprint = from('what-is-a-construct');
  const props = from('design-the-props');
  const grant = from('build-the-construct');
  const reused = from('use-it-twice');
  const tested = from('test-it-alone');

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The café's one API, along the front */}
      <Block
        position={[-0.6, 0.3, 2.6]}
        size={[6.4, 0.6, 0.8]}
        color={palette.slate}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />

      {/* The construct itself, at the back */}
      <Service
        at={BLUEPRINT}
        shown={blueprint}
        grant={grant}
        highlighted={highlight.has('blueprint') || highlight.has('grant')}
        reducedMotion={reducedMotion}
      />

      {/* Its six props, on its left */}
      {[-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((dz) => (
        <Block
          key={`prop-${dz}`}
          position={[BLUEPRINT[0] - 1.75, props ? 0.5 : HIDDEN, BLUEPRINT[2] + dz]}
          size={[0.25, 0.25, 0.25]}
          color={palette.violet}
          highlighted={highlight.has('props')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Two copies on the café stack: Feedback and Specials */}
      <Service
        at={FEEDBACK}
        shown={reused}
        grant={grant}
        highlighted={highlight.has('feedback')}
        reducedMotion={reducedMotion}
      />
      <Service
        at={SPECIALS}
        shown={reused}
        grant={grant}
        highlighted={highlight.has('specials')}
        reducedMotion={reducedMotion}
      />

      {/* The empty test stack, its small API, one more copy and a green lamp */}
      <Block
        position={tested ? [TEST_STACK[0], 0.05, TEST_STACK[2]] : [TEST_STACK[0], HIDDEN, TEST_STACK[2]]}
        size={[3.4, 0.1, 3.6]}
        color={palette.slate}
        highlighted={highlight.has('test-stack')}
        reducedMotion={reducedMotion}
      />
      <Service
        at={[TEST_STACK[0], 0, -0.2]}
        shown={tested}
        grant={grant}
        highlighted={false}
        reducedMotion={reducedMotion}
      />
      <Block
        position={tested ? [TEST_STACK[0], 0.3, 1.6] : [TEST_STACK[0], HIDDEN, 1.6]}
        size={[2.4, 0.4, 0.5]}
        color={palette.slate}
        highlighted={highlight.has('test-stack')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={tested ? [TEST_STACK[0] + 1.4, 1.9, -0.2] : [TEST_STACK[0] + 1.4, HIDDEN, -0.2]}
        size={[0.4, 0.4, 0.4]}
        color={GREEN}
        highlighted={highlight.has('lamp')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
