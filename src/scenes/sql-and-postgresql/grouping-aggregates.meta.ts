import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SQL & PostgreSQL · Grouping & Aggregates — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. Orders are small blocks coloured by channel; aggregates turn them into single towers,
 * GROUP BY sorts them into buckets with a count each, HAVING removes a bucket, and the first week's daily takings
 * stand as bars with a running total rising behind them.
 */
export default defineSceneMeta({
  title:
    'Orders as small coloured blocks summarised into towers, sorted into one bucket per channel, a small bucket filtered out, and daily takings as bars with a running total rising behind',
  fallback: {
    image: '/scenes/sql-and-postgresql-grouping-aggregates.svg',
    alt: 'Top left, twelve small order blocks become one value: count(*) = 12. Next to it, count(*) is 12 but count(customer_id) is 9, because three of the blocks are dashed NULL customers. Top right, GROUP BY channel sorts the blocks into three buckets: counter 7 (teal), app 3 (violet) and phone 2 (pink), each with its count. HAVING count(*) > 2 crosses out the phone bucket. At the bottom, the first week of January as seven orange bars, one per day: 3,428.75, 3,352.65, 4,823.20, 4,359.05, 3,731.55, 3,685.30 and 3,120.20. Behind them, yellow running-total bars climb from 3,428.75 to 26,500.70, labelled sum(…) OVER (ORDER BY day).',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.6, 0] },
    description:
      'Twelve small blocks stand in a row at the back: the café’s orders, coloured by the channel they came through.',
  },
  steps: {
    'aggregate-functions': {
      camera: { position: [0, 5.5, 9], target: [0, 0.6, 0] },
      highlight: ['single'],
      keyTerm: 'Aggregate',
      description:
        'All twelve order blocks feed one yellow block in front: an aggregate function turns many rows into a single value.',
    },
    'count-star-vs-column': {
      camera: { position: [0, 5.5, 9], target: [0, 0.6, 0] },
      highlight: ['nulls', 'counts'],
      keyTerm: 'count(*) vs count(column)',
      description:
        'Three of the order blocks turn to see-through glass: walk-ins with no customer. The count(*) tower counts all twelve; the count(customer_id) tower beside it skips the glass ones and is shorter.',
    },
    'sum-and-avg-takings': {
      camera: { position: [0, 5.5, 9], target: [0, 0.8, 0] },
      highlight: ['sum'],
      keyTerm: 'sum and avg',
      description:
        'The values of the lines are added into one tall orange tower, the takings. A small block beside it is their average.',
    },
    'group-by': {
      camera: { position: [0, 6, 9.5], target: [0, 0.6, -0.4] },
      highlight: ['buckets'],
      keyTerm: 'GROUP BY',
      description:
        'The blocks sort themselves into three buckets, one per channel: seven teal counter orders, three violet app orders and two pink phone orders. Each bucket gets its own count tower.',
    },
    having: {
      camera: { position: [0, 6, 9.5], target: [0, 0.6, -0.4] },
      highlight: ['buckets'],
      keyTerm: 'HAVING',
      description:
        'HAVING count(*) > 2 tests each bucket after it’s counted. The phone bucket, with only two orders, drops away; the counter and app buckets stay.',
    },
    'daily-takings': {
      camera: { position: [0, 5.5, 9], target: [0, 1, 0] },
      highlight: ['days'],
      keyTerm: 'Daily takings',
      description:
        'Seven orange bars stand in a row, one for each day of the first week of January, as tall as that day’s takings. The weekend bars, the third and fourth, are the tallest.',
    },
    'window-functions': {
      camera: { position: [0, 6, 10], target: [0, 1.4, -0.4] },
      highlight: ['running'],
      keyTerm: 'Window function',
      description:
        'Behind each day’s bar, a yellow bar rises like a staircase: the running total, which adds that day to all the days before it. The daily bars stay where they are, because a window function keeps every row.',
    },
  },
  hotspots: [],
});
