import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Functional Programming Concepts · Comprehensions & Generators — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. On the left, a loop stacks blocks one append at a time, then a
 * comprehension makes a whole teal row at once, with a set row and dict pairs behind it. On the right, a violet
 * generator hands out one orange cube at a time from an orange sales file.
 */
export default defineSceneMeta({
  title:
    'A comprehension building a whole list at once, beside a generator handing out one value at a time from the sales file',
  fallback: {
    image: '/scenes/functional-programming-concepts-comprehensions-and-generators.svg',
    alt: 'Two panels. First, "Comprehension: all at once": a row of six teal squares labelled "[row(...) for item in sorted(sold)]", made in one go, with a crossed-out grey stack labelled "lines.append(...)" beside it. Under it, a shorter yellow row labelled "{sale.receipt for sale in sales}: 12, no repeats" and violet-and-teal pairs labelled "{item: price ...}". A memory bar under the row reads "about 8 MB for a million". Second, "Generator: one at a time": a violet box labelled "read_sales" with an orange file labelled "sales.csv" behind it, handing a single orange square labelled "next sale" out to the right through an arrow labelled "yield". A tiny memory bar reads "216 bytes, however many".',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.4, 0] },
    description: 'An empty floor, ready for two ways to make a collection of values.',
  },
  steps: {
    'loops-that-build-lists': {
      camera: { position: [-4, 5, 8], target: [-4, 0.6, 1] },
      highlight: ['loop'],
      keyTerm: 'append',
      description:
        'A grey loop block, with a small stack of grey blocks beside it. Each turn of the loop adds one more block to the stack: append, append, append.',
    },
    'list-comprehensions': {
      camera: { position: [-3.5, 5.5, 8], target: [-3.5, 0.3, 0] },
      highlight: ['list'],
      keyTerm: 'List comprehension',
      description:
        'A whole row of six teal blocks appears at once, in front of the grey stack: one expression makes the whole list.',
    },
    'dict-and-set-comprehensions': {
      camera: { position: [-3.5, 6.5, 7], target: [-3.5, 0.2, -1.2] },
      highlight: ['set', 'dict'],
      keyTerm: 'Set and dict',
      description:
        'Behind the teal row, a shorter yellow row, a set with the repeats gone, and three violet-and-teal pairs, a dictionary of keys and values.',
    },
    'rewrite-the-loops': {
      camera: { position: [-3.5, 6, 8.5], target: [-3.5, 0.2, -1] },
      highlight: ['list', 'set'],
      keyTerm: 'No more append',
      description:
        'The grey loop and its stack sink into the floor. Only the comprehensions are left: the teal list row and the yellow set row.',
    },
    'generator-expressions': {
      camera: { position: [3.5, 5, 8], target: [3.5, 0.5, 0] },
      highlight: ['generator', 'value'],
      keyTerm: 'Generator',
      description:
        'On the right, a violet generator box rises, with one orange cube just outside it: the only value it has made so far.',
    },
    'generator-functions-and-yield': {
      camera: { position: [3.8, 4.5, 7], target: [4, 0.4, 0] },
      highlight: ['value'],
      keyTerm: 'yield',
      description:
        'The orange cube slides further out of the violet box: yield has handed it over, and the generator pauses until the next value is wanted.',
    },
    'read-sales-with-a-generator': {
      camera: { position: [5, 5, 6.5], target: [3, 0.5, -0.8] },
      highlight: ['file', 'generator'],
      keyTerm: 'read_sales',
      description:
        'An orange sales file stands behind the violet box. The generator reads it one row at a time and hands out one sale, never holding the whole file.',
    },
    'choosing-the-right-one': {
      camera: { position: [0, 7, 12], target: [0, 0.4, -0.5] },
      highlight: ['list', 'generator'],
      keyTerm: 'Choose',
      description:
        'Both sides at once: the comprehension rows on the left, built whole and kept, and the generator on the right, handing out one value at a time.',
    },
  },
  hotspots: [],
});
