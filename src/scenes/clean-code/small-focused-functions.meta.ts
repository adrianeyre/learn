import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Clean Code · Small, Focused Functions — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. One long function is a row of twelve slices in six colours, one colour per job, woven together.
 * The slices sort into groups by job, then lift out one job at a time into six small helper towers, leaving a short
 * top function that holds one coloured "call" per job and reads like a recipe. Eight argument cubes shrink to fewer,
 * a hidden stamp moves from the function to the till's main block, and a teal light shows the tests still pass.
 */
export default defineSceneMeta({
  title:
    'One long receipt function, woven from six jobs, splitting into six small helpers and a short top function that reads like a recipe, with fewer arguments and the loyalty stamp moved into plain sight',
  fallback: {
    image: '/scenes/clean-code-small-focused-functions.svg',
    alt: 'Two panels. First, "One long function": make_receipt drawn as a long bar of twelve stripes in six colours mixed together (prices, kitchen, item lines, discount, totals, stamps), with eight small argument boxes on its left and a pink stamp hidden at its right end, touching a loyalty card. Second, "Small, focused functions": a short make_receipt bar holding six coloured call marks in order, like the steps of a recipe, above six small helper boxes, priced_items, kitchen_ticket, item_lines, discount_for, total_lines and stamp_lines. Its arguments are fewer: two have become the constants WIDTH and CURRENCY, and card_number has become card. The pink stamp now sits on a separate main box, beside a teal light reading "15 passed".',
  },
  initial: {
    camera: { position: [0, 6.5, 10.5], target: [0, 0.6, 0.6] },
    description:
      "The café's make_receipt function lies on the floor as one long bar of twelve stripes, with eight small argument cubes on its left and a loyalty card on its right.",
  },
  steps: {
    'one-thing': {
      camera: { position: [0, 5, 8], target: [0, 0.4, 0] },
      highlight: ['slices'],
      keyTerm: 'Do one thing',
      description:
        'The stripes light up in six colours, one for each job the function does: pricing, the kitchen ticket, item lines, the discount, the totals and the stamps. The colours are mixed all along the bar.',
    },
    'one-level-of-abstraction': {
      camera: { position: [0, 5, 8], target: [0, 0.4, 0] },
      highlight: ['slices'],
      keyTerm: 'One level of detail',
      description:
        'The stripes slide along the bar until each colour sits with its own kind: every job grouped together, so the bar can be read one job at a time.',
    },
    'extract-function': {
      camera: { position: [1.5, 5, 8.5], target: [1, 0.4, 1] },
      highlight: ['job-3', 'stub-3'],
      keyTerm: 'Extract Function',
      description:
        'The pink discount stripes lift out of the bar and stack into a small tower of their own in front of it: discount_for. A thin pink mark stays in the bar where they were: the call.',
    },
    'read-like-a-recipe': {
      camera: { position: [0, 6, 9], target: [0, 0.5, 1] },
      highlight: ['stubs', 'helpers'],
      keyTerm: 'Reads like a recipe',
      description:
        'Every other job lifts out the same way. Six small helper towers stand in a row, and the top function shrinks to a short bar holding six coloured calls in order, like the steps of a recipe.',
    },
    'short-argument-lists': {
      camera: { position: [-2.5, 5, 7.5], target: [-2.5, 0.3, 0] },
      highlight: ['args'],
      keyTerm: 'Short argument lists',
      description:
        'Of the eight argument cubes, two float to a yellow shelf behind as the constants WIDTH and CURRENCY, card_number turns violet to become the card itself, and three fade, waiting for later Lessons to remove them.',
    },
    'no-hidden-side-effects': {
      camera: { position: [3.5, 5, 7.5], target: [3.5, 0.4, 0.8] },
      highlight: ['stamp', 'main'],
      keyTerm: 'No hidden side effects',
      description:
        "A pink stamp that was hidden at the end of the function, touching the loyalty card, moves out onto a new teal block, the till's main(). Stamps are now added where everyone can see.",
    },
    'how-small': {
      camera: { position: [0, 4.5, 7.5], target: [0, 0.4, 2] },
      highlight: ['helpers'],
      keyTerm: 'Small enough',
      description:
        'The six helpers light up. Each is small, does one job, and has a name that says what it is; none is so tiny that it hides nothing.',
    },
    'compare-with-lesson-3-done': {
      camera: { position: [0, 6.5, 10.5], target: [0, 0.6, 0.6] },
      highlight: ['tests'],
      keyTerm: 'lesson-3-done',
      description:
        'The whole picture at lesson-3-done: a short recipe, six helpers, fewer arguments and the stamp in main(). A teal light comes on: 15 tests pass, and the receipt is unchanged.',
    },
  },
  hotspots: [],
});
