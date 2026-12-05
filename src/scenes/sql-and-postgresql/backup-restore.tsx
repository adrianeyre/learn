import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './backup-restore.meta';

/**
 * SQL & PostgreSQL · Backup & Restore — the café's db server (left) with six tables in front of it, the backups
 * folder on the laptop (middle) holding a tall white plain dump and a small orange custom dump, and the fresh server
 * (right), which rises, gets the same six tables from pg_restore, and is checked against the original with a row of
 * yellow checks. Last, a timeline of a base backup and WAL blocks, with a marker before a pink mistake.
 */

const DB_X = -4;
const FOLDER_X = 0;
const FRESH_X = 4;
const HIDDEN = -2;
const TABLE_Z = 1.4;

/** Six tables in front of a server, in two rows of three; `orders` is the third. */
const TABLES = ['customers', 'menu_items', 'orders', 'order_lines', 'stock', 'suppliers'];
function tablePosition(serverX: number, i: number): [number, number, number] {
  return [serverX - 0.6 + (i % 3) * 0.6, 0.15, TABLE_Z + Math.floor(i / 3) * 0.6];
}

const ORDER = [
  'why-back-up',
  'plain-dump',
  'custom-format',
  'fresh-server',
  'restore',
  'check-the-backup',
  'beyond-pg-dump',
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const at = ORDER.indexOf(stepId ?? '');
  const from = (id: string) => at >= ORDER.indexOf(id);
  const damaged = stepId === 'why-back-up' || stepId === 'beyond-pg-dump';
  const showPlain = from('plain-dump');
  const showCustom = from('custom-format');
  const showFresh = from('fresh-server');
  const showRestored = from('restore');
  const showChecks = stepId === 'check-the-backup';
  const showTimeline = stepId === 'beyond-pg-dump';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The café's db server and its six tables */}
      <Block position={[DB_X, 1, 0]} size={[1.4, 2, 1.2]} color={palette.violet} reducedMotion={reducedMotion} />
      {TABLES.map((name, i) => (
        <Block
          key={`db-${name}`}
          position={tablePosition(DB_X, i)}
          size={[0.5, 0.3, 0.5]}
          color={damaged && name === 'orders' ? palette.pink : '#ffffff'}
          highlighted={highlight.has('tables')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The backups folder on the laptop, with the plain and custom dumps */}
      <Block
        position={[FOLDER_X, 0.05, 0.6]}
        size={[2.4, 0.1, 1.6]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FOLDER_X - 0.6, showPlain ? 0.7 : HIDDEN, 0.6]}
        size={[0.8, 1.2, 0.8]}
        color="#ffffff"
        highlighted={highlight.has('plain')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[FOLDER_X + 0.6, showCustom ? 0.3 : HIDDEN, 0.6]}
        size={[0.6, 0.4, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('custom')}
        reducedMotion={reducedMotion}
      />

      {/* The fresh server: switched off (sunk) until it starts, then its restored tables */}
      <Block
        position={[FRESH_X, showFresh ? 1 : -0.9, 0]}
        size={[1.4, 2, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('fresh')}
        reducedMotion={reducedMotion}
      />
      {TABLES.map((name, i) => {
        const [x, y, z] = tablePosition(FRESH_X, i);
        return (
          <Block
            key={`fresh-${name}`}
            position={[x, showRestored ? y : HIDDEN, z]}
            size={[0.5, 0.3, 0.5]}
            color="#ffffff"
            highlighted={highlight.has('restored')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Checks between the two servers: rows, totals, fingerprint */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`check-${i}`}
          position={[-1 + i, showChecks ? 0.2 : HIDDEN, 2.3]}
          size={[0.7, 0.2, 0.4]}
          color={palette.yellow}
          highlighted={highlight.has('checks')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Point-in-time recovery: a base backup, WAL blocks, a marker, and the mistake */}
      <Block
        position={[-3, showTimeline ? 0.3 : HIDDEN, 3.2]}
        size={[1, 0.6, 0.6]}
        color={palette.orange}
        highlighted={highlight.has('timeline')}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: 7 }, (_, i) => (
        <Block
          key={`wal-${i}`}
          position={[-2 + i * 0.6, showTimeline ? 0.15 : HIDDEN, 3.2]}
          size={[0.45, 0.3, 0.45]}
          color={i === 6 ? palette.pink : palette.violet}
          highlighted={highlight.has('timeline') && i < 6}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[1.75, showTimeline ? 0.6 : HIDDEN, 3.2]}
        size={[0.08, 1.2, 0.6]}
        color={palette.yellow}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
