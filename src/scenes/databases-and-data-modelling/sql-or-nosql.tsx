import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './sql-or-nosql.meta';

/**
 * Databases & Data Modelling · SQL or NoSQL? — three pads. Left: four small tables (orders, customers, order_lines,
 * menu_items) joined by white bars, with an email chip on customers. Middle: a receipt (the document) with a header,
 * a customer block holding a pink email copy, and two nested line blocks; more receipts stack behind it. Right: a
 * slate peg with a yellow bag (a value under a key), then a second peg. A white arrow runs from tables to receipts.
 */

const ORDER = [
  'three-ways',
  'documents-in-sqlite',
  'query-documents',
  'document-trade-offs',
  'key-value',
  'decision-guide',
  'use-more-than-one',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -3;
const LEFT = -4;
const MIDDLE = 0;
const RIGHT = 4;
const PAD_COLORS = [palette.violet, palette.orange, palette.yellow];

/** The four small tables on the left, as [x, z] centres. */
const TABLES: [number, number][] = [
  [LEFT - 0.9, -0.8],
  [LEFT + 0.9, -0.8],
  [LEFT - 0.9, 0.8],
  [LEFT + 0.9, 0.8],
];

function at(shown: boolean, position: Vec3): Vec3 {
  return shown ? position : [position[0], HIDDEN_Y, position[2]];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = stepId !== null;
  const collection = reached(stepId, 'documents-in-sqlite');
  const emailChanged = reached(stepId, 'document-trade-offs');
  const secondPeg = reached(stepId, 'key-value');
  const pathOn = stepId === 'query-documents';
  const arrowOn = stepId === 'use-more-than-one';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* Three pads, one per model */}
      {[LEFT, MIDDLE, RIGHT].map((x, index) => (
        <Block
          key={`pad-${x}`}
          position={[x, 0.03, 0]}
          size={[3, 0.06, 3.2]}
          color={PAD_COLORS[index] ?? palette.slate}
          opacity={0.35}
          highlighted={highlight.has('pads')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Relational: four small tables, linked by keys */}
      {TABLES.map(([x, z]) => (
        <Block
          key={`table-${x}-${z}`}
          position={at(shown, [x, 0.25, z])}
          size={[1.2, 0.4, 1]}
          color="#ffffff"
          highlighted={highlight.has('tables')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={at(shown, [LEFT, 0.3, -0.8])}
        size={[0.6, 0.06, 0.1]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at(shown, [LEFT - 0.9, 0.3, 0])}
        size={[0.1, 0.06, 0.6]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at(shown, [LEFT, 0.3, 0.8])}
        size={[0.6, 0.06, 0.1]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      {/* The one email, in customers */}
      <Block
        position={at(shown, [LEFT + 0.9, 0.5, -0.8])}
        size={[0.6, 0.1, 0.4]}
        color={emailChanged ? palette.yellow : palette.pink}
        highlighted={highlight.has('email')}
        reducedMotion={reducedMotion}
      />

      {/* Document: a receipt, with more behind it once it's a collection */}
      {[0, 1, 2].map((behind) => (
        <Block
          key={`receipt-${behind}`}
          position={at(behind === 0 ? shown : collection, [MIDDLE, 0.9, -behind * 0.5])}
          size={[1.6, 1.6, 0.2]}
          color="#ffffff"
          opacity={behind === 0 ? 1 : 0.6}
          highlighted={highlight.has('document') || (behind > 0 && highlight.has('collection'))}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Its customer, with a copy of the email */}
      <Block
        position={at(shown, [MIDDLE, 1.45, 0.15])}
        size={[1.2, 0.25, 0.1]}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((behind) => (
        <Block
          key={`copy-${behind}`}
          position={at(behind === 0 ? shown : collection, [MIDDLE + 0.45, 1.45, 0.22 - behind * 0.5])}
          size={[0.3, 0.2, 0.06]}
          color={palette.pink}
          highlighted={highlight.has('copies')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* Its two nested lines */}
      {[0, 1].map((line) => (
        <Block
          key={`line-${line}`}
          position={at(shown, [MIDDLE, 0.95 - line * 0.4, 0.15])}
          size={[1.2, 0.25, 0.1]}
          color={palette.orange}
          highlighted={highlight.has('lines')}
          reducedMotion={reducedMotion}
        />
      ))}
      {/* A path reaching in: json_each over the lines */}
      <Block
        position={pathOn ? [MIDDLE - 1.2, 0.75, 0.3] : [MIDDLE - 1.2, HIDDEN_Y, 0.3]}
        size={[0.9, 0.06, 0.06]}
        color={palette.teal}
        highlighted={highlight.has('lines')}
        reducedMotion={reducedMotion}
      />

      {/* Key-value: pegs, each with a sealed bag */}
      {[0, 1].map((peg) => {
        const on = peg === 0 ? shown : secondPeg;
        const x = RIGHT - 0.6 + peg * 1.2;
        return (
          <group key={`peg-${peg}`}>
            <Block
              position={at(on, [x, 1, -0.6])}
              size={[0.15, 2, 0.15]}
              color={palette.slate}
              reducedMotion={reducedMotion}
            />
            <Block
              position={at(on, [x, 1.95, -0.3])}
              size={[0.1, 0.1, 0.6]}
              color={palette.slate}
              reducedMotion={reducedMotion}
            />
            <Block
              position={at(on, [x, 1.3, 0])}
              size={[0.7, 0.9, 0.5]}
              color={palette.yellow}
              highlighted={highlight.has('peg')}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* One source of truth: tables → documents */}
      <Block
        position={arrowOn ? [(LEFT + MIDDLE) / 2, 0.5, 1.8] : [(LEFT + MIDDLE) / 2, HIDDEN_Y, 1.8]}
        size={[2.6, 0.08, 0.12]}
        color="#ffffff"
        highlighted={highlight.has('arrow')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={arrowOn ? [MIDDLE - 0.8, 0.5, 1.8] : [MIDDLE - 0.8, HIDDEN_Y, 1.8]}
        size={[0.3, 0.2, 0.4]}
        color="#ffffff"
        highlighted={highlight.has('arrow')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
