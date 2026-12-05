import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './explain-indexes-in-postgresql.meta';

/**
 * SQL & PostgreSQL · EXPLAIN & Indexes in PostgreSQL — the orders table is a row of white page blocks along the
 * back. The planner (violet) hovers above it. A sequential scan lights every page; the primary key's index (a slate
 * three-level tree) and then the customer_id index (teal) light only a few. A composite index (yellow), a GIN index
 * (orange lists) and a pg_stat_statements leaderboard (bars) stand in front, and for the cost of indexes a pink new
 * row lands on the table and on every index at once.
 */

const HIDDEN = -2;
const PAGES = 14;
const PAGE_W = 0.42;
const PAGES_X = -5;
/** The pages customer 42's orders live on (a few, spread through the table). */
const HIT_PAGES = [2, 6, 9, 12];
/** The one page order 42 lives on. */
const PKEY_PAGE = [0];

const ORDER = [
  'how-postgresql-plans',
  'explain-analyze',
  'seq-vs-index-scans',
  'index-a-foreign-key',
  'composite-indexes',
  'gin-indexes',
  'pg-stat-statements',
  'cost-of-indexes',
];

/** A small three-level B-tree: one root, two branches, four leaves. */
function Tree({
  x,
  z,
  color,
  shown,
  highlighted,
  reducedMotion,
}: {
  x: number;
  z: number;
  color: string;
  shown: boolean;
  highlighted: boolean;
  reducedMotion: boolean;
}) {
  const levels: [number, number, number][] = [
    [x, 1.5, z],
    [x - 0.45, 0.95, z],
    [x + 0.45, 0.95, z],
    [x - 0.68, 0.4, z],
    [x - 0.22, 0.4, z],
    [x + 0.22, 0.4, z],
    [x + 0.68, 0.4, z],
  ];
  return (
    <>
      {levels.map((p, i) => (
        <Block
          key={i}
          position={shown ? p : [p[0], HIDDEN, p[2]]}
          size={i === 0 ? [0.6, 0.3, 0.4] : i < 3 ? [0.4, 0.25, 0.35] : [0.35, 0.2, 0.3]}
          color={color}
          highlighted={highlighted}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId ?? '';
  const at = ORDER.indexOf(step);
  const from = (id: string) => at >= ORDER.indexOf(id);
  const scanning = step === 'explain-analyze' || step === 'how-postgresql-plans';
  const litPages =
    step === 'seq-vs-index-scans'
      ? PKEY_PAGE
      : from('index-a-foreign-key') && step !== 'cost-of-indexes'
        ? HIT_PAGES
        : [];
  const showCost = step === 'cost-of-indexes';
  const leaderboard = [1.6, 1.1, 0.3, 0.15];

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The planner, above the table */}
      <Block
        position={[0, step === 'how-postgresql-plans' ? 2.4 : HIDDEN, -0.4]}
        size={[1.2, 0.5, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('planner')}
        reducedMotion={reducedMotion}
      />

      {/* The orders table: a row of pages */}
      {Array.from({ length: PAGES }, (_, i) => (
        <Block
          key={`page-${i}`}
          position={[PAGES_X + i * (PAGE_W + 0.06), 0.3, 0]}
          size={[PAGE_W, 0.6, 0.6]}
          color={litPages.includes(i) ? palette.yellow : '#ffffff'}
          highlighted={(highlight.has('pages') && scanning) || (highlight.has('hit-pages') && litPages.includes(i))}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[PAGES_X + 6 * (PAGE_W + 0.06), showCost ? 0.75 : HIDDEN, 0]}
        size={[PAGE_W, 0.25, 0.6]}
        color={palette.pink}
        highlighted={highlight.has('copies')}
        reducedMotion={reducedMotion}
      />

      {/* The primary key's index (slate) and the customer_id index (teal), behind the table */}
      <Tree
        x={-1.5}
        z={-1.4}
        color={palette.slate}
        shown={from('seq-vs-index-scans')}
        highlighted={highlight.has('pkey') || highlight.has('copies')}
        reducedMotion={reducedMotion}
      />
      <Tree
        x={3.5}
        z={-1.4}
        color={palette.teal}
        shown={from('index-a-foreign-key')}
        highlighted={highlight.has('customer-index') || highlight.has('copies')}
        reducedMotion={reducedMotion}
      />

      {/* The composite index: customer, then time */}
      {Array.from({ length: 6 }, (_, i) => (
        <Block
          key={`composite-${i}`}
          position={[1.3 + i * 0.45, from('composite-indexes') ? 0.2 : HIDDEN, 1.5]}
          size={[0.4, 0.3, 0.5]}
          color={i >= 3 ? palette.yellow : '#ffe9a8'}
          highlighted={highlight.has('composite') || (highlight.has('copies') && i === 0)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The GIN index: a short list for each key and value */}
      {[0.6, 0.3, 0.9, 0.45].map((h, i) => (
        <Block
          key={`gin-${i}`}
          position={[-3.4 + i * 0.6, from('gin-indexes') ? h / 2 : HIDDEN, 2.2]}
          size={[0.45, h, 0.45]}
          color={palette.orange}
          highlighted={highlight.has('gin') || (highlight.has('copies') && i === 0)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* pg_stat_statements: one bar per query, as tall as its mean time */}
      {leaderboard.map((h, i) => (
        <Block
          key={`bar-${i}`}
          position={[-0.6 + i * 0.55, step === 'pg-stat-statements' ? h / 2 : HIDDEN, 3]}
          size={[0.4, h, 0.4]}
          color={i === 0 ? palette.pink : palette.violet}
          highlighted={highlight.has('leaderboard') && i === 0}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
