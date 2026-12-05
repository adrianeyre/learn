import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './tables-rows-types.meta';

/**
 * SQL & PostgreSQL · Tables, Rows & Types — the café's bookings table as a grid. A header row of seven column
 * blocks is coloured by type (teal integer, white text, violet timestamptz, yellow numeric, pink boolean); a gold
 * key sits on the primary key. Two rows slide in under it; Sam's deposit and notes are see-through NULL cells. A
 * bad row is turned away at the side. A psql window (\d) stands to the left, and a jsonb box behind.
 */

const HIDDEN = -1.5;
const COLUMN_W = 1;
const GAP = 0.1;
const HEADER_Z = -0.6;

type Kind = 'integer' | 'text' | 'timestamptz' | 'numeric' | 'boolean';

const COLOURS: Record<Kind, string> = {
  integer: palette.teal,
  text: '#ffffff',
  timestamptz: palette.violet,
  numeric: palette.yellow,
  boolean: palette.pink,
};

/** The bookings table's columns, in order. */
const COLUMNS: { id: string; kind: Kind }[] = [
  { id: 'booking_id', kind: 'integer' },
  { id: 'customer_name', kind: 'text' },
  { id: 'party_size', kind: 'integer' },
  { id: 'booked_for', kind: 'timestamptz' },
  { id: 'deposit', kind: 'numeric' },
  { id: 'high_chair', kind: 'boolean' },
  { id: 'notes', kind: 'text' },
];

function columnX(i: number): number {
  return (i - (COLUMNS.length - 1) / 2) * (COLUMN_W + GAP);
}

const STEPS = [
  'tables-are-promises',
  'describe-with-d',
  'create-table',
  'text-and-numbers',
  'time-and-truth',
  'jsonb-at-a-glance',
  'build-bookings',
  'null',
] as const;

/** Which cells in each row are NULL: Sam has no deposit and no notes. */
const ROWS: { id: string; nulls: string[] }[] = [
  { id: 'sam', nulls: ['deposit', 'notes'] },
  { id: 'priya', nulls: [] },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = stepId ? STEPS.indexOf(stepId as (typeof STEPS)[number]) : -1;
  const showHeader = at >= 0;
  const showDescribe = at === 1;
  const showJsonb = at === 5;
  const showRows = at >= 6;
  const showRejected = at === 6;

  function headerHighlighted(kind: Kind): boolean {
    return (
      highlight.has('header') ||
      (highlight.has('text-columns') && kind === 'text') ||
      (highlight.has('number-columns') && (kind === 'integer' || kind === 'numeric')) ||
      (highlight.has('time-column') && kind === 'timestamptz') ||
      (highlight.has('bool-column') && kind === 'boolean')
    );
  }

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The header: one block per column, coloured by type */}
      {COLUMNS.map((column, i) => (
        <Block
          key={column.id}
          position={[columnX(i), showHeader ? 0.25 : HIDDEN, HEADER_Z]}
          size={[COLUMN_W, 0.5, 0.7]}
          color={COLOURS[column.kind]}
          highlighted={headerHighlighted(column.kind)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The primary key's gold key */}
      <Block
        position={[columnX(0), showHeader && at >= 2 ? 0.6 : HIDDEN, HEADER_Z]}
        size={[0.3, 0.2, 0.3]}
        color="#ffd34d"
        highlighted={highlight.has('key')}
        reducedMotion={reducedMotion}
      />

      {/* Two rows: Sam's (with NULL deposit and notes) and Priya's */}
      {ROWS.flatMap((row, r) =>
        COLUMNS.map((column, i) => {
          const isNull = row.nulls.includes(column.id);
          return (
            <Block
              key={`${row.id}-${column.id}`}
              position={[columnX(i), showRows ? 0.12 : HIDDEN, 0.4 + r * 0.8]}
              size={[COLUMN_W, 0.24, 0.6]}
              color={isNull ? palette.slate : COLOURS[column.kind]}
              opacity={isNull ? 0.2 : 0.85}
              highlighted={(highlight.has('rows') && !isNull) || (highlight.has('nulls') && isNull)}
              reducedMotion={reducedMotion}
            />
          );
        }),
      )}

      {/* A bad row (a party size in words), turned away at the side */}
      <Block
        position={[columnX(COLUMNS.length - 1) + 2, showRejected ? 0.12 : HIDDEN, 2.4]}
        size={[1.6, 0.24, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('rejected')}
        reducedMotion={reducedMotion}
      />

      {/* psql's \d window, to the left */}
      <Block
        position={[columnX(0) - 2, showDescribe ? 1 : HIDDEN - 1, 0]}
        size={[1.8, 2, 0.12]}
        color="#2a2140"
        highlighted={highlight.has('describe')}
        reducedMotion={reducedMotion}
      />
      {COLUMNS.map((column, i) => (
        <Block
          key={`describe-${column.id}`}
          position={[columnX(0) - 2, showDescribe ? 1.7 - i * 0.22 : HIDDEN, 0.1]}
          size={[1.4, 0.1, 0.04]}
          color={COLOURS[column.kind]}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A jsonb box behind the table, opened into blocks of different sizes */}
      <Block
        position={[0, showJsonb ? 0.4 : HIDDEN, -2.2]}
        size={[1.2, 0.8, 0.8]}
        color={palette.orange}
        highlighted={highlight.has('jsonb')}
        reducedMotion={reducedMotion}
      />
      {[0.3, 0.5, 0.2, 0.4].map((size, i) => (
        <Block
          key={`jsonb-${i}`}
          position={[1.2 + i * 0.6, showJsonb ? size / 2 : HIDDEN, -2.2]}
          size={[size, size, size]}
          color={palette.orange}
          highlighted={highlight.has('jsonb')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
