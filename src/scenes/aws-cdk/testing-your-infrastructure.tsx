import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './testing-your-infrastructure.meta';

/**
 * AWS CDK in TypeScript · Testing Your Infrastructure — the café stack on the left is synthesised into a tall
 * template sheet in the middle, with rows for the table, a function and its policy. Lamps light up beside single rows
 * (fine-grained assertions), a framed snapshot sheet slides in on the right, and at the end the table row changes,
 * a lamp at the front turns red and a wall stops the change before deploy. Each shot keeps what the shots before it
 * added.
 */

const ORDER = [
  'why-test',
  'build-the-app',
  'fine-grained-assertions',
  'match-and-capture',
  'snapshot-tests',
  'when-snapshots-mislead',
  'catch-a-risky-change',
];
const HIDDEN = -3;
const CREAM = '#fff7ea';
const GREEN = '#3fbf6f';
const RED = '#e5484d';

const APP: Vec3 = [-4, 0.8, 0];
const TEMPLATE: Vec3 = [0, 1.5, 0];
const SNAPSHOT: Vec3 = [3.2, 1.5, 0];
// The rows on the template: table (teal), function (orange), policy (pink).
const ROWS: { y: number; color: string; id: string }[] = [
  { y: 2.3, color: palette.teal, id: 'table-row' },
  { y: 1.6, color: palette.orange, id: 'function-row' },
  { y: 0.9, color: palette.pink, id: 'policy-row' },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const index = stepId === null ? -1 : ORDER.indexOf(stepId);
  const from = (id: string) => index >= ORDER.indexOf(id);

  const template = from('why-test');
  const context = from('build-the-app');
  const ticks = from('fine-grained-assertions');
  const policyTick = from('match-and-capture');
  const snapshot = from('snapshot-tests');
  const risky = from('catch-a-risky-change');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The café stack, built in a new App, and the context card from cdk.json */}
      <Block
        position={APP}
        size={[1.8, 1.6, 1.8]}
        color={palette.violet}
        highlighted={highlight.has('app')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={context ? [-4, 0.3, 1.6] : [-4, HIDDEN, 1.6]}
        size={[1, 0.6, 0.12]}
        color={palette.slate}
        highlighted={highlight.has('context')}
        reducedMotion={reducedMotion}
      />

      {/* The synthesised template, with three rows */}
      <Block
        position={template ? TEMPLATE : [TEMPLATE[0], HIDDEN, TEMPLATE[2]]}
        size={[2.2, 3, 0.15]}
        color={CREAM}
        highlighted={highlight.has('template')}
        reducedMotion={reducedMotion}
      />
      {ROWS.map((row) => (
        <Block
          key={row.id}
          position={template ? [risky && row.id === 'table-row' ? 0.25 : 0, row.y, 0.12] : [0, HIDDEN, 0.12]}
          size={[1.6, 0.4, 0.08]}
          color={row.color}
          highlighted={highlight.has(row.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Lamps: fine-grained assertions beside the table and function rows, then the policy row */}
      {ROWS.map((row) => {
        const shown = row.id === 'policy-row' ? policyTick : ticks;
        return (
          <Block
            key={`tick-${row.id}`}
            position={shown ? [-1.5, row.y, 0.2] : [-1.5, HIDDEN, 0.2]}
            size={[0.3, 0.3, 0.3]}
            color={GREEN}
            highlighted={highlight.has('ticks') || highlight.has(row.id)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The saved snapshot, in a see-through frame */}
      <Block
        position={snapshot ? SNAPSHOT : [SNAPSHOT[0], HIDDEN, SNAPSHOT[2]]}
        size={[2.4, 3.2, 0.4]}
        color={palette.violet}
        opacity={0.25}
        highlighted={highlight.has('snapshot')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={snapshot ? SNAPSHOT : [SNAPSHOT[0], HIDDEN, SNAPSHOT[2]]}
        size={[2.2, 3, 0.1]}
        color={CREAM}
        highlighted={highlight.has('snapshot')}
        reducedMotion={reducedMotion}
      />

      {/* The risky rename: a red lamp, and a wall before deploy */}
      <Block
        position={risky ? [0, 0.3, 2.2] : [0, HIDDEN, 2.2]}
        size={[0.5, 0.5, 0.5]}
        color={RED}
        highlighted={highlight.has('red-lamp')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={risky ? [0, 0.7, 3.4] : [0, HIDDEN - 1, 3.4]}
        size={[4, 1.4, 0.2]}
        color={palette.slate}
        highlighted={highlight.has('wall')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
