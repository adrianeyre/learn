import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SQL & PostgreSQL · Joins — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback
 * picture. Tables stand at the back as stacks of coloured rows; a join builds result rows in front, one per match,
 * with see-through glass cells where a side is NULL.
 */
export default defineSceneMeta({
  title:
    'Tables as stacks of coloured rows, joined into result rows in front: matches pair up, left and full joins fill gaps with see-through NULLs, and one order repeats once per line',
  fallback: {
    image: '/scenes/sql-and-postgresql-joins.svg',
    alt: 'At the top, three tables linked by arrows: orders (teal), order_lines (orange) and menu_items (violet). order_lines.order_id points at orders and order_lines.menu_item_id points at menu_items. Below, four panels show stock (yellow) joined to suppliers (pink). JOIN keeps only the 3 matched pairs. LEFT JOIN keeps every stock row, so an ingredient with no supplier gets an empty dashed NULL cell. RIGHT JOIN keeps every supplier, so a supplier with no stock gets a NULL cell on the left. FULL JOIN keeps both kinds of gap. At the bottom, a duplicated-rows panel shows order 16016 three times, paired with Latte, Flat white and Latte, with the note: one order, three lines, three rows; fix with DISTINCT or EXISTS.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0.8] },
    description: 'An empty patch of the café floor, where its tables are about to be joined.',
  },
  steps: {
    'split-across-tables': {
      camera: { position: [0, 6, 9.5], target: [0, 0.6, -1] },
      highlight: ['tables'],
      keyTerm: 'Foreign keys',
      description:
        'Three stacks of rows stand at the back: orders in teal, order lines in orange and menu items in violet. Each order line holds the ids of one order and one menu item, which link the stacks together.',
    },
    'inner-join': {
      camera: { position: [0, 6, 10], target: [0, 0.4, 1] },
      highlight: ['results'],
      keyTerm: 'Inner join',
      description:
        'Each orange order line pairs up with the violet menu item whose id matches. Every pair becomes one result row in front: a line glued to its item.',
    },
    'chain-joins': {
      camera: { position: [0, 6, 10], target: [0, 0.4, 1] },
      highlight: ['results'],
      keyTerm: 'Chained joins',
      description:
        'A third table joins on: each result row gains a teal order block on its left, so every row now holds an order, one of its lines and that line’s menu item.',
    },
    'left-join': {
      camera: { position: [0, 6, 10], target: [0, 0.4, 1] },
      highlight: ['nulls'],
      keyTerm: 'LEFT JOIN',
      description:
        'Starting from the menu items, every violet row is kept. The one nobody has ordered has no orange partner, so a see-through glass block, a NULL, fills its place.',
    },
    'right-and-full-joins': {
      camera: { position: [0, 6, 10], target: [0, 0.4, 1] },
      highlight: ['nulls'],
      keyTerm: 'FULL JOIN',
      description:
        'Stock in yellow and suppliers in pink, joined with a full join. Matched pairs sit together, an ingredient with no supplier gets a glass NULL on the right, and a supplier with no stock gets one on the left.',
    },
    'duplicated-rows': {
      camera: { position: [0, 6, 10], target: [0, 0.4, 1] },
      highlight: ['repeats'],
      keyTerm: 'One-to-many',
      description:
        'One teal order joined to its order lines comes back three times, once for each orange line. The glowing teal blocks are the same order repeated, which is how counts grow by mistake.',
    },
    'join-mistakes': {
      camera: { position: [0, 7, 11], target: [0, 0.4, 1.6] },
      highlight: ['results'],
      keyTerm: 'Cross join',
      description:
        'With no join condition, every violet menu item pairs with every pink supplier, and the result rows pile up far beyond what either table holds.',
    },
  },
  hotspots: [],
});
