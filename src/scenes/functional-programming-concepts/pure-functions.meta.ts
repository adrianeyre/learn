import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Functional Programming Concepts · Pure Functions — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture. On the right, a sealed violet box: a teal value goes in one side and the same teal
 * answer comes out the other, every time. On the left, an impure slate box with pink pipes leaking out of its sides
 * to an orange totals bar and a yellow log, and an orange file feeding in from behind. The pure core lifts out of the
 * impure box, a grid of made-up teal inputs pours into it, one turns pink and shrinks, then all turn teal again.
 */
export default defineSceneMeta({
  title:
    'A pure function as a sealed box that turns the same input into the same output, beside an impure one with side effects leaking out of its sides',
  fallback: {
    image: '/scenes/functional-programming-concepts-pure-functions.svg',
    alt: 'Two panels. First, "Impure: price_line": a grey box with an orange file labelled "prices.csv" feeding into its back as a hidden input, and pink pipes leaking out of its sides to a growing orange bar labelled "grand_total" and a yellow sheet labelled "audit.log". Second, "Pure: line_price": a sealed violet box. A teal square labelled "320, 2, STUDENT" goes in on the left and a teal square labelled "576" comes out on the right, twice, with "same input, same output" underneath. Above it, a grid of small teal squares labelled "hypothesis: 100 made-up inputs", with one pink square circled and labelled "1p x 5, STUDENT: shrunk".',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description: 'An empty floor, ready for two functions: one pure, one not.',
  },
  steps: {
    'what-makes-a-function-pure': {
      camera: { position: [3, 5.5, 9], target: [3, 0.6, 0] },
      highlight: ['pure-box', 'values'],
      keyTerm: 'Pure function',
      description:
        'A sealed violet box. A teal value slides in on one side and the same teal answer comes out of the other, every time. Nothing leaks out of its sides.',
    },
    'side-effects-and-hidden-inputs': {
      camera: { position: [-2, 6, 10], target: [-2.5, 0.6, 0] },
      highlight: ['leaks', 'hidden-input'],
      keyTerm: 'Side effects',
      description:
        'Beside it, a grey box with holes in it: pink pipes leak out of its sides, and an orange file feeds into its back. That is a function with side effects and a hidden input.',
    },
    'catch-it-in-the-act': {
      camera: { position: [-2.5, 5.5, 8.5], target: [-3, 0.8, 0] },
      highlight: ['totals', 'log'],
      keyTerm: 'price_line',
      description:
        'The grey box is called twice with the same arguments. Its answer is the same, but the orange totals bar doubles and the yellow log grows.',
    },
    'split-out-the-pure-part': {
      camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
      highlight: ['pure-box'],
      keyTerm: 'Split it out',
      description:
        'The pricing lifts out of the grey box into the sealed violet box. What is left behind, the totals and the log, keeps its pipes, and now its job is plain to see.',
    },
    'property-based-testing': {
      camera: { position: [3, 6.5, 9], target: [3, 1, 0] },
      highlight: ['examples'],
      keyTerm: 'Property-based testing',
      description:
        'A grid of small teal cubes appears above the sealed box: a hundred made-up inputs, each checked against the same rule.',
    },
    'hypothesis-finds-a-bug': {
      camera: { position: [3, 6, 8], target: [3, 1.2, 0] },
      highlight: ['bug'],
      keyTerm: 'Shrinking',
      description:
        'One cube in the grid turns pink: an input that breaks the rule. It shrinks to the smallest cube that still fails, five items at a penny each with the student discount.',
    },
    'pure-in-practice': {
      camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
      highlight: ['pure-box', 'tests'],
      keyTerm: 'Pure in practice',
      description:
        'The pink cube turns teal: the discount is worked out in whole pence. A teal test light switches on beside the sealed box, and every cube in the grid passes.',
    },
  },
  hotspots: [],
});
