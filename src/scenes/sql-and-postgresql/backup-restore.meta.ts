import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SQL & PostgreSQL · Backup & Restore — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. The café's server (left) with its six tables, a backups folder on the laptop (middle) holding a
 * tall plain SQL dump and a small custom-format dump, and the empty fresh server (right) that the backup is
 * restored into and checked against. Last, a timeline of WAL blocks shows point-in-time recovery.
 */
export default defineSceneMeta({
  title:
    "The café's database backed up with pg_dump into a backups folder, restored into an empty fresh server with pg_restore, and checked",
  fallback: {
    image: '/scenes/sql-and-postgresql-backup-restore.svg',
    alt: 'Three parts from left to right. On the left, the db server, a purple block with six tables in front of it: customers, menu_items, orders, order_lines, stock and suppliers. An arrow labelled pg_dump leads to the middle, a backups folder on your laptop holding two files: cafe.sql, a tall white stack labelled plain format, SQL text, 12 MB, restore with psql; and cafe.dump, a small orange block labelled custom format, compressed, 2.4 MB, restore with pg_restore. An arrow labelled pg_restore leads to the right, the fresh server, a teal block that started empty and now has the same six tables. Between the two servers, a row of checks compares them: 163769 order lines on both, the same sum, the same md5 fingerprint. Along the bottom, a timeline for point-in-time recovery: a base backup, then a row of WAL files, and a marker just before a mistake at 10:14, where a restore can stop.',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0.6] },
    description:
      "On the left, the café's database server with its six tables in front of it. In the middle, an empty backups folder on your laptop. On the right, a second server, still switched off.",
  },
  steps: {
    'why-back-up': {
      camera: { position: [-3.5, 4.5, 7.5], target: [-3.5, 0.6, 0.6] },
      highlight: ['tables'],
      keyTerm: 'Backup',
      description:
        "The café's six tables light up. One of them, orders, turns pink: a mistake has damaged it. Without a copy kept somewhere else, the data is gone.",
    },
    'plain-dump': {
      camera: { position: [-1.5, 5, 8], target: [-1.2, 0.6, 0.6] },
      highlight: ['plain'],
      keyTerm: 'pg_dump, plain format',
      description:
        'pg_dump reads every table and writes a tall white stack into the backups folder: cafe.sql, a plain-text file of SQL commands that rebuild the tables and fill them.',
    },
    'custom-format': {
      camera: { position: [0, 4.5, 6.5], target: [0, 0.5, 0.6] },
      highlight: ['custom'],
      keyTerm: 'Custom format',
      description:
        'Beside it lands a much smaller orange block: cafe.dump, the custom format. It is compressed, five times smaller, and has a table of contents that pg_restore can list.',
    },
    'fresh-server': {
      camera: { position: [3.5, 4.5, 7.5], target: [3.5, 0.6, 0.6] },
      highlight: ['fresh'],
      keyTerm: 'A fresh server',
      description:
        'The second server, fresh, rises on the right. Nothing stands in front of it: it has no cafe database and no tables yet.',
    },
    restore: {
      camera: { position: [2, 5, 8.5], target: [2, 0.5, 0.6] },
      highlight: ['restored', 'custom'],
      keyTerm: 'pg_restore',
      description:
        'pg_restore reads the orange dump and builds the six tables in front of the fresh server, one by one, with their data, keys and rules.',
    },
    'check-the-backup': {
      camera: { position: [0, 6, 9.5], target: [0, 0.5, 0.8] },
      highlight: ['checks', 'tables', 'restored'],
      keyTerm: 'Test the restore',
      description:
        'A row of yellow checks lights up between the two servers: the same number of rows, the same totals, the same fingerprint. Only now is the backup known to work.',
    },
    'beyond-pg-dump': {
      camera: { position: [0, 5.5, 9.5], target: [0, 0.3, 2.6] },
      highlight: ['timeline'],
      keyTerm: 'Point-in-time recovery',
      description:
        'In front, a timeline: a large base backup, then a row of small WAL blocks recording every change. A marker stops just before the pink mistake: point-in-time recovery replays changes up to that moment.',
    },
  },
  hotspots: [
    {
      id: 'plain',
      label: 'Plain dump',
      explanation: 'cafe.sql: SQL text you can read. Restore it with psql.',
      position: [-0.6, 1.3, 0.6],
    },
    {
      id: 'custom',
      label: 'Custom dump',
      explanation: 'cafe.dump: compressed, with a table of contents. Restore it with pg_restore.',
      position: [0.6, 0.8, 0.6],
    },
    {
      id: 'fresh',
      label: 'Fresh server',
      explanation: 'An empty PostgreSQL, so a restore can be tested without touching the real database.',
      position: [4, 2.3, 0],
    },
  ],
});
