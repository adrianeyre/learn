import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SQL & PostgreSQL · EXPLAIN & Indexes in PostgreSQL — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture. The orders table is a long row of pages; a sequential scan lights every page,
 * an index (a small three-level B-tree beside it) lights only the few pages it points at. A composite index, a GIN
 * index over JSONB options, a pg_stat_statements leaderboard and a pile of index copies for the write cost follow.
 */
export default defineSceneMeta({
  title:
    "The café's orders table as a row of pages, read end to end by a sequential scan or reached through a B-tree index, with GIN, composite indexes and pg_stat_statements",
  fallback: {
    image: '/scenes/sql-and-postgresql-explain-indexes-in-postgresql.svg',
    alt: "At the top, a query: EXPLAIN SELECT * FROM orders WHERE customer_id = 42. Below it, two ways to answer. On the left, Seq Scan: the orders table as a long row of 893 pages, every one read, with 99,933 rows removed by the filter to keep 44; cost 2142.71, about 3 ms. On the right, a B-tree index, orders_customer_id_idx, drawn as a small tree three levels deep, with arrows from its bottom level to just 41 pages of the table; Bitmap Index Scan, cost 148.88, about 0.1 ms. Below them, three more boxes. A composite index on customer_id then ordered_at, with customer 42's orders already in time order, so the newest five are read straight off the end. A GIN index over the JSONB options, with a list for each key and value, such as syrup is lavender in 148 rows. And pg_stat_statements, a leaderboard of queries by mean time, with SELECT count(*) FROM orders WHERE ordered_at::date = $1 at the top. A note at the bottom says every index takes space and makes each insert, update and delete a little slower.",
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.4, 0.5] },
    description:
      "The café's orders table: a long row of white pages, one block for each page of rows on disk. Beside it, space for an index.",
  },
  steps: {
    'how-postgresql-plans': {
      camera: { position: [0, 7, 11], target: [0, 0.4, 0.5] },
      highlight: ['planner'],
      keyTerm: 'Query plan',
      description:
        'A violet block, the planner, sits above the table. It weighs the ways to find customer 42’s orders and picks the cheapest, before anything is read.',
    },
    'explain-analyze': {
      camera: { position: [-1, 5, 9], target: [-1, 0.3, 0.5] },
      highlight: ['pages'],
      keyTerm: 'EXPLAIN ANALYZE',
      description:
        'A sequential scan runs for real: every page of the table lights up in turn, all 893 of them, to find 44 rows. EXPLAIN ANALYZE reports the pages, rows and time it took.',
    },
    'seq-vs-index-scans': {
      camera: { position: [0, 6, 9.5], target: [0, 0.4, 0.5] },
      highlight: ['pkey', 'hit-pages'],
      keyTerm: 'Index scan',
      description:
        'A small tree of blocks, the primary key’s index, stands beside the table. Looking up one order walks down its three levels and lights a single page instead of the whole row.',
    },
    'index-a-foreign-key': {
      camera: { position: [1, 5.5, 9], target: [1, 0.4, 0.5] },
      highlight: ['customer-index', 'hit-pages'],
      keyTerm: 'B-tree on a foreign key',
      description:
        'A second, teal tree appears: the new index on customer_id. It points at just the handful of pages that hold customer 42’s orders, and only those light up.',
    },
    'composite-indexes': {
      camera: { position: [2.5, 5, 8], target: [2.5, 0.4, 1.5] },
      highlight: ['composite'],
      keyTerm: 'Composite index',
      description:
        'A wider index sorted by customer, then by time. Customer 42’s entries sit together in time order, so the newest five come straight off the end with no sorting.',
    },
    'gin-indexes': {
      camera: { position: [-2.5, 5, 8], target: [-2.5, 0.4, 2.2] },
      highlight: ['gin'],
      keyTerm: 'GIN index',
      description:
        'In front, an orange GIN index: one short list for each key and value found inside the JSONB options, such as syrup is lavender. A lookup reads one list.',
    },
    'pg-stat-statements': {
      camera: { position: [0, 6, 9.5], target: [0, 0.6, 2.4] },
      highlight: ['leaderboard'],
      keyTerm: 'pg_stat_statements',
      description:
        'A leaderboard of bars rises at the front, one for each query, as tall as its average time. The tallest, the orders-by-date query, glows: that’s the one to fix first.',
    },
    'cost-of-indexes': {
      camera: { position: [0, 7, 11.5], target: [0, 0.4, 1] },
      highlight: ['copies'],
      keyTerm: 'The cost of an index',
      description:
        'A new order arrives, and a small pink block is added to the table and to every index at once. More indexes mean more copies to keep up to date and more space.',
    },
  },
  hotspots: [
    {
      id: 'pages',
      label: 'The orders table',
      explanation: '893 pages of rows. A Seq Scan reads every one.',
      position: [-1, 0.8, 0],
    },
    {
      id: 'customer-index',
      label: 'orders_customer_id_idx',
      explanation: 'A B-tree on the foreign key: sorted customer ids, each pointing at its row.',
      position: [3.5, 1.6, -1.4],
    },
    {
      id: 'gin',
      label: 'GIN index',
      explanation: 'A list of rows for every key and value inside the JSONB options.',
      position: [-2.5, 0.8, 2.2],
    },
  ],
});
