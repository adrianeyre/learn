import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './jsonb-full-text-search.meta';

/**
 * SQL & PostgreSQL · JSONB & Full-Text Search — two halves. Left: five menu_items rows (white slabs), each with a
 * teal JSONB document beside it, of different heights. The Mocha's document opens into key blocks, vegan rows light
 * up under a yellow template, a pink key is merged in, and a slate GIN index of tiles rises in front. Right: a
 * description slab passes through a sieve into orange word blocks (a tsvector); a violet search block passes
 * through the same sieve and two words match; then three result blocks stand as a podium, ranked.
 */

const HIDDEN = -1.5;
const ROWS_X = -4.6;
const DOC_X = -3.2;
const SIEVE_X = 3.2;

/** The menu rows, front to back: their document heights, and whether they're vegan. */
const ROWS: { id: string; docH: number; vegan: boolean }[] = [
  { id: 'mocha', docH: 0.9, vegan: false },
  { id: 'americano', docH: 0.8, vegan: true },
  { id: 'croissant', docH: 0.55, vegan: false },
  { id: 'falafel', docH: 0.55, vegan: true },
  { id: 'brownie', docH: 0.7, vegan: false },
];

function rowZ(i: number): number {
  return 1.6 - i * 0.8;
}

/** The Latte's words after to_tsvector; steam and milk are the ones the search matches. */
const WORDS = ['espresso', 'plenti', 'steam', 'milk', 'littl', 'foam', 'top'];
const MATCHED = new Set(['steam', 'milk']);

const STEPS = [
  'why-jsonb',
  'read-jsonb',
  'filter-jsonb',
  'change-jsonb',
  'index-jsonb',
  'tsvector',
  'tsquery',
  'search-index-rank',
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = STEPS.indexOf((stepId ?? '') as (typeof STEPS)[number]);
  const showDocs = at >= 0;
  const openKeys = stepId === 'read-jsonb';
  const showTemplate = stepId === 'filter-jsonb';
  const showNewKey = at >= 3;
  const showGin = at >= 4;
  const showText = at >= 5;
  const showQuery = at >= 6;
  const showPodium = at >= 7;

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* menu_items rows and their JSONB documents */}
      {ROWS.map((row, i) => (
        <Block
          key={`row-${row.id}`}
          position={[ROWS_X, 0.2, rowZ(i)]}
          size={[2, 0.4, 0.6]}
          color="#ffffff"
          highlighted={highlight.has('matches') && row.vegan}
          reducedMotion={reducedMotion}
        />
      ))}
      {ROWS.map((row, i) => (
        <Block
          key={`doc-${row.id}`}
          position={[DOC_X, showDocs && !(openKeys && i === 0) ? row.docH / 2 : HIDDEN, rowZ(i)]}
          size={[0.55, row.docH, 0.55]}
          color={palette.teal}
          highlighted={highlight.has('documents') || (highlight.has('matches') && row.vegan)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The Mocha's document opened into its keys; calories (the third) lifts out */}
      {['allergens', 'vegan', 'calories', 'caffeine_mg'].map((key, k) => (
        <Block
          key={`key-${key}`}
          position={[key === 'calories' && openKeys ? DOC_X + 0.9 : DOC_X, openKeys ? 0.2 + k * 0.38 : HIDDEN, rowZ(0)]}
          size={[0.55, 0.3, 0.55]}
          color={key === 'calories' ? palette.yellow : palette.teal}
          highlighted={highlight.has('keys') && key === 'calories'}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The {"vegan": true} template sliding past the documents */}
      <Block
        position={[DOC_X + 1, showTemplate ? 0.5 : HIDDEN, 0]}
        size={[0.3, 0.5, 3.8]}
        color={palette.yellow}
        opacity={0.6}
        reducedMotion={reducedMotion}
      />

      {/* A key merged into the Americano's document with || */}
      <Block
        position={[DOC_X, showNewKey ? ROWS[1]!.docH + 0.15 : HIDDEN, rowZ(1)]}
        size={[0.55, 0.3, 0.55]}
        color={palette.pink}
        highlighted={highlight.has('new-key')}
        reducedMotion={reducedMotion}
      />

      {/* The GIN index: a column of tiles, one per key and value */}
      {Array.from({ length: 5 }, (_, t) => (
        <Block
          key={`gin-${t}`}
          position={[-1.6, showGin ? 0.15 + t * 0.32 : HIDDEN, 2.6]}
          size={[1.4, 0.24, 0.5]}
          color={palette.slate}
          highlighted={highlight.has('gin')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Full-text search: the description, the sieve, and the words that come out */}
      <Block
        position={[SIEVE_X, showText ? 2.3 : HIDDEN, -1]}
        size={[4.6, 0.4, 0.5]}
        color="#ffffff"
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SIEVE_X, showText ? 1.5 : HIDDEN, -0.3]}
        size={[4.6, 0.08, 1.8]}
        color={palette.slate}
        opacity={0.5}
        reducedMotion={reducedMotion}
      />
      {WORDS.map((word, w) => (
        <Block
          key={`word-${word}`}
          position={[SIEVE_X - 2.1 + w * 0.7, showText ? 0.2 : HIDDEN, -0.3]}
          size={[0.6, 0.4, 0.6]}
          color={palette.orange}
          highlighted={highlight.has('lexemes') || (highlight.has('matched-words') && showQuery && MATCHED.has(word))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The search, a tsquery, coming through the same sieve */}
      <Block
        position={[SIEVE_X - 0.35, showQuery ? 0.2 : HIDDEN, 1]}
        size={[1.3, 0.4, 0.6]}
        color={palette.violet}
        highlighted={highlight.has('query')}
        reducedMotion={reducedMotion}
      />

      {/* Results ranked by ts_rank: a podium, tallest first */}
      {[1.2, 0.8, 0.5].map((h, r) => (
        <Block
          key={`rank-${r}`}
          position={[SIEVE_X - 1 + r * 1, showPodium ? h / 2 : HIDDEN, 2.6]}
          size={[0.8, h, 0.8]}
          color={r === 0 ? palette.yellow : palette.pink}
          highlighted={highlight.has('ranking') && r === 0}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
