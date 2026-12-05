import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Databases & Data Modelling · Isolation & Lost Updates — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture. Two tills update the same Brownie count at once and one sale vanishes; then an
 * atomic UPDATE, and a lock taken with BEGIN IMMEDIATE, make every sale count.
 */
export default defineSceneMeta({
  title:
    'Two tills selling from the same stack of Brownies at once, one sale vanishing, then an atomic update and a lock making both sales count',
  fallback: {
    image: '/scenes/databases-and-data-modelling-isolation-and-lost-updates.svg',
    alt: 'Two tills, Till 1 on the left and Till 2 on the right, either side of a stack of 10 Brownies. Top row, labelled lost update: both tills read 10, both write 9, and the stack shows 9 with a faded pink Brownie marked "Till 1’s sale, lost". Middle row, labelled UPDATE on_hand = on_hand - 1: each till takes one off inside the database, and the stack shows 8. Bottom row, labelled BEGIN IMMEDIATE: a yellow lock sits on the stack for Till 1 while Till 2 waits, then Till 2 reads 9 and writes 8.',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 1, 0] },
    description:
      'A stack of 10 orange Brownies stands in the middle. A purple till waits on the left and a teal till on the right.',
  },
  steps: {
    'two-tills-one-count': {
      camera: { position: [0, 7, 11], target: [0, 1, 0] },
      highlight: ['till-1', 'till-2'],
      keyTerm: 'Two connections',
      description:
        'The two tills light up, each with its own line to the same stack of 10 Brownies: two connections to one stock count.',
    },
    'read-modify-write': {
      camera: { position: [0, 6, 10], target: [0, 1.5, 0] },
      highlight: ['reads', 'lost'],
      keyTerm: 'Lost update',
      description:
        'A small block saying 10 floats to each till: both have read the same count. Each writes 9 back, and the stack drops by only one. A faded pink Brownie hangs above it: Till 1’s sale, lost.',
    },
    'atomic-update': {
      camera: { position: [0, 7, 10], target: [0, 1, 0] },
      highlight: ['stack'],
      keyTerm: 'Atomic UPDATE',
      description:
        'Neither till reads. Each sends one update straight into the stack, which drops by one, then by one more: 8 Brownies, and both sales count.',
    },
    'begin-immediate': {
      camera: { position: [-1.5, 6.5, 10], target: [-1, 1, 0] },
      highlight: ['lock', 'till-2'],
      keyTerm: 'BEGIN IMMEDIATE',
      description:
        'A yellow lock bar drops over the stack on Till 1’s side. Till 2 turns grey: it has to wait. Till 1 takes one off and lets go, leaving 9 for Till 2 to read.',
    },
    'isolation-levels': {
      camera: { position: [0, 7, 12], target: [0, 2, -2.5] },
      highlight: ['ladder'],
      keyTerm: 'Isolation levels',
      description:
        'A ladder of four rungs rises behind the stack: read uncommitted, read committed, repeatable read and serializable. The top rung, serializable, glows.',
    },
    'optimistic-check': {
      camera: { position: [1.5, 6, 9], target: [0.5, 1.5, 0] },
      highlight: ['version'],
      keyTerm: 'Version check',
      description:
        'A yellow tag on the side of the stack shows its version number. A write only lands if the tag still matches the version the till read.',
    },
    'test-and-fix': {
      camera: { position: [0, 7, 11], target: [0, 1, 0.5] },
      highlight: ['test', 'stack'],
      keyTerm: 'Test the timing',
      description:
        'Both tills sell at the worst possible moment, and the stack still drops to 8. A teal test block in front lights up: no sale lost.',
    },
  },
  hotspots: [],
});
