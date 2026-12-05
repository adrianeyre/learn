import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Functional Programming Concepts · Immutability — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. A row of teal sales is held by two violet name posts; one sorts it in place and the
 * other sees it changed, and an orange default tray doubles it. Then slate lids freeze each sale, a yellow sorted
 * copy appears behind the row, replace makes a new yellow sale beside the old one, and a slate tuple with a pink list
 * inside it shows frozen is only skin deep.
 */
export default defineSceneMeta({
  title:
    'A shared row of sales changed under two names at once, then frozen, with new sorted and tidied copies made instead of changing the original',
  fallback: {
    image: '/scenes/functional-programming-concepts-immutability.svg',
    alt: 'Two panels. First, "Changed in place": two name tags, "daily_report" and "biggest_order", both point at one list of five bars of different heights. The list has been sorted tallest first, and the first bar is pink, labelled "first sale now 09:26". Underneath, an orange tray labelled "sales=[] default" holds ten bars, labelled "second call: 38 sales". Second, "Frozen, with new copies": the same five bars in their original order, each with a grey lid, labelled "tuple of frozen Sales: first sale 07:32". Behind them, a yellow row of the same bars sorted tallest first, labelled "sorted(): a new list". Beside them, a yellow bar labelled "replace(): a new Sale, the old one unchanged".',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description: 'An empty floor, ready for the day’s sales.',
  },
  steps: {
    'values-that-can-change': {
      camera: { position: [-1, 6, 10], target: [-1.4, 0.6, 0] },
      highlight: ['sales'],
      keyTerm: 'Mutable and immutable',
      description:
        'A row of five teal bars appears: the day’s sales, each as tall as its quantity. The row is a list, so it can be changed in place.',
    },
    'two-names-one-list': {
      camera: { position: [-2, 6, 9], target: [-2, 0.8, 0] },
      highlight: ['names', 'first-sale'],
      keyTerm: 'Two names, one list',
      description:
        'Two violet posts, daily_report and biggest_order, both point at the same row. One sorts it in place, and the tallest bar jumps to the front and turns pink: everyone holding the row now sees the wrong first sale.',
    },
    'mutable-default-argument': {
      camera: { position: [1.5, 7, 12], target: [1.5, 0.6, 0] },
      highlight: ['default'],
      keyTerm: 'Mutable default argument',
      description:
        'An orange tray, the default list, slides under the row, and a second call piles five more orange bars onto the same tray. The day is counted twice.',
    },
    tuples: {
      camera: { position: [-1, 6.5, 10], target: [-1.4, 0.6, -1] },
      highlight: ['sales', 'new-copy'],
      keyTerm: 'Tuple',
      description:
        'The tray is gone and the row is back in its real order, a tuple that cannot change. Behind it, sorted makes a new yellow row, tallest first, and leaves the original alone.',
    },
    'frozen-dataclasses': {
      camera: { position: [-1.4, 5.5, 8], target: [-1.4, 0.8, 0] },
      highlight: ['frozen'],
      keyTerm: 'Frozen dataclass',
      description:
        'A grey lid settles on top of every bar. Each sale is now frozen: none of its fields can be changed.',
    },
    'replace-makes-new-values': {
      camera: { position: [0.5, 6, 10], target: [0.5, 0.6, 0.6] },
      highlight: ['replace'],
      keyTerm: 'replace',
      description:
        'A new yellow bar appears beside the row: replace has made a tidied copy of a sale. The original, still under its lid, has not changed.',
    },
    'frozen-is-skin-deep': {
      camera: { position: [3.5, 5, 6], target: [4.2, 0.6, -1.4] },
      highlight: ['tuple', 'inner-list'],
      keyTerm: 'Skin deep',
      description:
        'A grey box, a tuple, holds a pink block, a list. The box cannot change, but the pink list inside it still grows.',
    },
    'immutability-in-practice': {
      camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
      highlight: ['frozen', 'new-copy', 'replace'],
      keyTerm: 'Immutability in practice',
      description:
        'The whole floor: frozen sales in their real order, with every change made as a new copy beside them instead of in place.',
    },
  },
  hotspots: [],
});
