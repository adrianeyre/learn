import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './refactoring-importing.meta';

/**
 * AWS CDK in TypeScript · Refactoring & Importing — the orders table and its logical-ID tag on the Cafe stack. Moved
 * into a CafeOrders box without its tag, a new empty table replaces it; with overrideLogicalId (or cdk refactor) it
 * keeps its tag and is kept. Then a hand-made bucket is imported, and the till's template becomes a stack of its own.
 */

const ORDER = [
  'how-logical-ids-are-made',
  'why-a-new-id-replaces',
  'move-without-replacing',
  'cdk-refactor',
  'import-things-made-by-hand',
  'migrate-a-template',
];

const HIDDEN = -3;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId === null ? -1 : ORDER.indexOf(stepId);
  const boxShown = at >= 1;
  const replaced = stepId === 'why-a-new-id-replaces';
  const moved = at >= 2;
  // The table sits on the stack at first, sinks when it is replaced, and sits inside the box once moved safely.
  const tableX = moved ? 1.5 : -1.5;
  const tableY = replaced ? HIDDEN : 0.55;
  const tagShown = at >= 0 && !replaced;
  const imported = at >= 4;
  const migrated = at >= 5;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The Cafe stack: a long slate platform */}
      <Block position={[0.5, 0.05, 0]} size={[6, 0.1, 4]} color="#cfd3dc" reducedMotion={reducedMotion} />

      {/* The CafeOrders construct: a violet box on the stack */}
      <Block
        position={[1.5, boxShown ? 0.15 : HIDDEN, 0]}
        size={[2, 0.1, 2]}
        color={palette.violet}
        highlighted={highlight.has('orders-box')}
        reducedMotion={reducedMotion}
      />

      {/* The orders table */}
      <Block
        position={[tableX, tableY, 0]}
        size={[1, 0.8, 1]}
        color={palette.teal}
        highlighted={highlight.has('table')}
        reducedMotion={reducedMotion}
      />

      {/* Its logical-ID tag, OrdersTable315BB997 */}
      <Block
        position={[tableX, tagShown ? 1.4 : HIDDEN, 0]}
        size={[1, 0.3, 0.08]}
        color={palette.yellow}
        highlighted={highlight.has('tag')}
        reducedMotion={reducedMotion}
      />

      {/* The new, empty table CloudFormation would make when the ID changes */}
      <Block
        position={[1.5, replaced ? 0.55 : HIDDEN, 0]}
        size={[1, 0.8, 1]}
        color={palette.pink}
        highlighted={highlight.has('new-table')}
        reducedMotion={reducedMotion}
      />

      {/* cdk refactor's arrow, from the old place to the new one */}
      <Block
        position={[0, stepId === 'cdk-refactor' ? 1.1 : HIDDEN, -0.9]}
        size={[2.4, 0.12, 0.12]}
        color={palette.orange}
        highlighted={highlight.has('arrow')}
        reducedMotion={reducedMotion}
      />

      {/* A bucket made by hand: outside any stack at first, imported onto the Cafe stack */}
      <Block
        position={[imported ? -1.5 : 5.5, at >= 3 ? 0.5 : HIDDEN, imported ? 1.3 : 2.5]}
        size={[0.8, 0.8, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('bucket')}
        reducedMotion={reducedMotion}
      />

      {/* The till's hand-made template, a yellow sheet */}
      <Block
        position={[-5, migrated ? 0.08 : HIDDEN, 2]}
        size={[1.2, 0.06, 1.5]}
        color={palette.yellow}
        highlighted={highlight.has('template')}
        reducedMotion={reducedMotion}
      />

      {/* The migrated CafeTill stack: a platform with a bucket and a table */}
      <Block
        position={[-5, migrated ? 0.05 : HIDDEN, -1]}
        size={[2.4, 0.1, 2]}
        color="#cfd3dc"
        highlighted={highlight.has('till')}
        reducedMotion={reducedMotion}
      />
      {[
        { x: -5.6, color: palette.orange },
        { x: -4.4, color: palette.teal },
      ].map(({ x, color }) => (
        <Block
          key={x}
          position={[x, migrated ? 0.45 : HIDDEN, -1]}
          size={[0.8, 0.7, 0.8]}
          color={color}
          highlighted={highlight.has('till')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
