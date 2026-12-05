import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Clean Code · Why Readability Matters — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A tangled function is a slab of uneven, jumbled lines; a reader's eye (an orange marker) wanders
 * over it while a tall violet "reading" bar dwarfs a short yellow "typing" bar. A pink bug hides inside the lines,
 * a teal light shows the tests passing, and at the end the lines straighten while the light stays on.
 */
export default defineSceneMeta({
  title:
    'A tangled receipt function being read, with the time spent reading towering over the time spent typing, a hidden bug, and the tests staying green as the lines straighten',
  fallback: {
    image: '/scenes/clean-code-why-readability-matters.svg',
    alt: 'Two panels. First, "Tangled": eight lines of code of uneven lengths in jumbled colours, pushed left and right, with a reader\'s eye following a winding dotted path across them, and a small pink bug hidden between two lines. Beside it, two bars: a tall violet bar labelled "reading" and a tiny yellow bar labelled "typing". A teal light marked "13 passed" glows even though the bug is there. Second, "Clear": the same eight lines lined up neatly in one colour, the eye going straight down them, the bug caught and lifted out, the reading bar much shorter, and the teal light still on: "tests stay green".',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0, 0.4, 0] },
    description:
      "A slab of code lies on the floor: eight lines of uneven lengths and jumbled colours, pushed left and right. This is calc, the café's receipt function.",
  },
  steps: {
    'read-more-than-written': {
      camera: { position: [2.5, 5.5, 9], target: [1.5, 1, 0] },
      highlight: ['reading-bar', 'typing-bar'],
      keyTerm: 'Read far more than written',
      description:
        'Two bars rise beside the code. The yellow one, the time spent typing it, is tiny. The violet one, the time spent reading it, towers over it.',
    },
    'cost-of-hard-to-read': {
      camera: { position: [3, 5.5, 9], target: [2, 1, 0] },
      highlight: ['hours'],
      keyTerm: 'The cost',
      description:
        'A stack of yellow blocks, hours, piles up beside the code: every change to tangled code starts with working out what it does.',
    },
    'what-readable-means': {
      camera: { position: [0, 6, 8.5], target: [-0.5, 0.4, 0] },
      highlight: ['code-top'],
      keyTerm: 'Readable code',
      description:
        'The top three lines line up neatly in one colour, a preview of where the Course is going: names, small functions and a tidy layout.',
    },
    'build-the-practice-repo': {
      camera: { position: [0, 7, 11], target: [0, 0.4, 0] },
      highlight: ['tests'],
      keyTerm: 'Practice Repository',
      description:
        'The tangle comes back, and a teal light on a post switches on beside it: the practice repository is built and its 13 tests pass.',
    },
    'read-the-tangled-function': {
      camera: { position: [-1.5, 5, 7], target: [-0.8, 0.4, 0] },
      highlight: ['eye'],
      keyTerm: 'Reading calc',
      description:
        "An orange marker, the reader's eye, wanders back and forth across the jumbled lines, stopping at each name it has to guess.",
    },
    'bugs-hide-in-tangled-code': {
      camera: { position: [-1, 5, 7], target: [-0.5, 0.6, 0] },
      highlight: ['bug', 'tests'],
      keyTerm: 'Hidden bugs',
      description:
        'A small pink bug is lifted out from between two lines: the bare except that makes a mocha vanish. The teal test light stays on, because no test looks there.',
    },
    'green-while-you-clean': {
      camera: { position: [0, 7, 11], target: [0, 0.4, 0] },
      highlight: ['code', 'tests'],
      keyTerm: 'Keep the tests green',
      description:
        'One small step at a time, every line straightens into a neat violet row and the reading bar shrinks. The teal light never goes out: the tests stay green throughout.',
    },
  },
  hotspots: [],
});
