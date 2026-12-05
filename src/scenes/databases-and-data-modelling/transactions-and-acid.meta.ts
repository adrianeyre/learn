import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Databases & Data Modelling · Transactions & ACID — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. An order moves across three tables (orders, order lines and the stock shelves) and
 * either completes fully inside a glass transaction box, or rolls back to how it was, never half done.
 */
export default defineSceneMeta({
  title:
    'An order moving across the café’s orders, order lines and stock tables inside a glass transaction box, either completing fully or rolling back',
  fallback: {
    image: '/scenes/databases-and-data-modelling-transactions-and-acid.svg',
    alt: 'Three tables in a row: orders, order_lines and stock, inside a dashed purple box labelled BEGIN … COMMIT or ROLLBACK. Two paths come out of it. The top path, labelled COMMIT, shows order 28, its Latte and Brownie lines, and the stock going from 200 Lattes and 10 Brownies to 199 and 8, all kept. The bottom path, labelled ROLLBACK, shows a red cross on 11 Brownies, CHECK constraint failed, and every table back as it was: no order 28, 200 Lattes and 10 Brownies. A note in the corner reads: never half done.',
  },
  initial: {
    camera: { position: [0, 8, 11], target: [0, 0.5, 0] },
    description:
      'Three tables stand in a row: orders on the left, order lines in the middle, and the stock shelves on the right, with a short stack of Lattes and a taller stack of Brownies.',
  },
  steps: {
    'half-an-order': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['error', 'slip', 'lines'],
      keyTerm: 'Half-done change',
      description:
        'An order slip lands in orders and two lines land in order lines; one Latte leaves its stack. Then a pink warning flashes over the Brownies and their stack stays as it was. The slip, the lines and the missing Latte are left behind: half an order.',
    },
    'all-or-nothing': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['box'],
      keyTerm: 'Transaction',
      description:
        'A glass purple box closes around all three tables. The slip, the two lines and the stock changes all happen inside it, together.',
    },
    'commit-and-roll-back': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['error', 'box'],
      keyTerm: 'ROLLBACK',
      description:
        'Inside the box, the pink warning flashes over the Brownies. Then the slip and both lines vanish and the Latte goes back on its stack: the box is empty again, and every table is exactly as it was.',
    },
    'errors-do-not-roll-back': {
      camera: { position: [2, 6, 9], target: [1, 0.5, 0] },
      highlight: ['error', 'slip', 'lines'],
      keyTerm: 'Roll back on every error',
      description:
        'The pink warning flashes, but the slip and the lines are still inside the open box. The error undid only its own step; the rest waits for a COMMIT or a ROLLBACK.',
    },
    'atomicity-and-consistency': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['slip', 'lines', 'stock'],
      keyTerm: 'Atomicity and consistency',
      description:
        'A smaller order goes through: the slip and both lines land, one Latte and two Brownies leave their stacks, all at once, inside the box. No stack ever drops below the shelf.',
    },
    'isolation-and-durability': {
      camera: { position: [0, 6, 11], target: [0, 0.3, 1] },
      highlight: ['office', 'disk'],
      keyTerm: 'Isolation and durability',
      description:
        'A grey office block stands in front of the box, looking in; it sees the tables as they were until the box commits. Underneath, a teal slab lights up: once committed, the order is on disk to stay.',
    },
    'transactions-in-code': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0.5] },
      highlight: ['test', 'box'],
      keyTerm: 'Transaction in code',
      description:
        'The box closes, the pink warning flashes, and everything rolls back at once. A teal test block in front lights up: every row is just as it was before.',
    },
    'keep-them-short': {
      camera: { position: [0, 7, 11], target: [-1, 0.5, 1] },
      highlight: ['second-order'],
      keyTerm: 'Short transactions',
      description:
        'A second order slip sits in front, in its own small glass box: another customer’s order, kept or thrown away on its own, never tied to the first.',
    },
  },
  hotspots: [],
});
