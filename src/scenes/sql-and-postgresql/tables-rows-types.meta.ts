import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SQL & PostgreSQL · Tables, Rows & Types — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. The café's bookings table as a grid: a header of column blocks coloured by type, rows
 * sliding in, a bad row bouncing off, and see-through gaps for NULL.
 */
export default defineSceneMeta({
  title:
    'The bookings table as a grid of coloured column types, with rows sliding in, a bad row turned away, and see-through gaps where values are NULL',
  fallback: {
    image: '/scenes/sql-and-postgresql-tables-rows-types.svg',
    alt: 'The bookings table drawn as a grid. Its header has seven columns, each coloured by type: booking_id integer with a key symbol, customer_name text, party_size integer, booked_for timestamptz, deposit numeric(6,2), high_chair boolean with default false, and notes text. Two rows sit in the grid: 1, Sam, 4, 2026-07-04 12:30:00+00, an empty NULL deposit, f, and empty NULL notes; and 2, Priya, 6, 2026-07-04 13:00:00+00, 20.00, t, Birthday: cake at 2. A third row, Tom with a party size of two in words, is turned away with an error: invalid input syntax for type integer. A note reads: NULL = NULL is NULL, so use IS NULL. Beside the grid, a psql window shows \\d bookings listing each column’s Type, Nullable and Default.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0.5] },
    description: 'An empty space on the café’s floor, where the bookings table is about to be built.',
  },
  steps: {
    'tables-are-promises': {
      camera: { position: [0, 6, 9], target: [0, 0.4, 0.5] },
      highlight: ['header'],
      keyTerm: 'Columns and types',
      description:
        'A header of seven blocks appears, one for each column, each coloured by its type. Every row that ever joins the table must fit under it.',
    },
    'describe-with-d': {
      camera: { position: [-3, 5, 8], target: [-2.5, 0.6, 0.5] },
      highlight: ['describe'],
      keyTerm: '\\d',
      description:
        'A dark psql window rises beside the table. Its lines match the header’s blocks one for one: each column’s name, type, whether it may be empty, and its default.',
    },
    'create-table': {
      camera: { position: [0, 6, 9], target: [0, 0.4, 0.5] },
      highlight: ['header', 'key'],
      keyTerm: 'CREATE TABLE',
      description:
        'CREATE TABLE builds the header. The first column gets a small gold key on top: the primary key, a number the database fills in for every booking.',
    },
    'text-and-numbers': {
      camera: { position: [-1, 5, 8], target: [-1, 0.4, 0.5] },
      highlight: ['text-columns', 'number-columns'],
      keyTerm: 'text, integer, numeric',
      description:
        'The white text columns and the teal whole-number columns light up, then the yellow numeric column for the deposit: exact money, never a floating-point guess.',
    },
    'time-and-truth': {
      camera: { position: [1.5, 5, 8], target: [1.5, 0.4, 0.5] },
      highlight: ['time-column', 'bool-column'],
      keyTerm: 'timestamptz, boolean',
      description:
        'The violet timestamptz column, an exact moment with its time zone, and the pink boolean column, true or false, light up.',
    },
    'jsonb-at-a-glance': {
      camera: { position: [0, 6, 9], target: [0, 0.4, 0.5] },
      highlight: ['jsonb'],
      keyTerm: 'jsonb',
      description:
        'Behind the table, a menu item’s orange jsonb box opens into a cluster of small blocks of different sizes: the facts that vary from item to item.',
    },
    'build-bookings': {
      camera: { position: [0, 5.5, 9.5], target: [0, 0.3, 1.5] },
      highlight: ['rows', 'rejected'],
      keyTerm: 'Rules on the way in',
      description:
        'Two rows slide in under the header and fit: Sam’s and Priya’s bookings. A third row, with a party size in words, hits the table’s edge and is turned away.',
    },
    null: {
      camera: { position: [1, 5, 8], target: [1, 0.3, 1.5] },
      highlight: ['nulls'],
      keyTerm: 'NULL',
      description:
        'In Sam’s row, the deposit and notes cells are see-through and empty: NULL, no value at all. They are not zero and not blank text, and NULL = NULL is never true.',
    },
  },
  hotspots: [],
});
