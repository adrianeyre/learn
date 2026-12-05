import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Functional Programming Concepts · Closures & Partial Application — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. On the left, a slate factory makes violet discount functions, each
 * carrying an orange backpack with the percent it captured. On the right, a teal function with its first slot
 * pre-filled in yellow, the way partial works.
 */
export default defineSceneMeta({
  title:
    'A discount function carrying its captured rate in a backpack, beside partial pre-filling the first argument of another function',
  fallback: {
    image: '/scenes/functional-programming-concepts-closures-and-partial-application.svg',
    alt: 'Two panels. First, "Closure: percent_off": a grey factory box labelled "percent_off(percent)" with arrows to two violet boxes labelled "percent_off(25)" and "percent_off(10)". Each violet box carries an orange backpack, a tall one labelled "percent = 25" and a short one labelled "percent = 10". Under them: "each one remembers its own percent". Second, "partial: pre-filled": a teal box labelled "take_percent_off" with three slots labelled "percent", "unit_price" and "quantity". The first slot is filled with a yellow block labelled "10"; the other two are open. Under it, "partial(take_percent_off, 10)(320, 2)" and an arrow to "576".',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.5, 0] },
    description: 'An empty floor, ready for functions that already know something.',
  },
  steps: {
    'two-near-copies': {
      camera: { position: [-3, 5, 9], target: [-3, 0.5, 1.5] },
      highlight: ['copies'],
      keyTerm: 'Near-copies',
      description:
        'Two pink blocks, side by side, almost exactly alike: the staff and student discounts, which differ by one number.',
    },
    'functions-that-make-functions': {
      camera: { position: [-3, 5.5, 8], target: [-3, 0.5, -0.4] },
      highlight: ['factory', 'closure'],
      keyTerm: 'Factory',
      description:
        'The pink copies sink away. A grey factory block, percent_off, rises at the back, and two violet discount functions stand in front of it: things it made.',
    },
    closures: {
      camera: { position: [-1.5, 4, 6], target: [-3, 0.4, 0.2] },
      highlight: ['backpack'],
      keyTerm: 'Closure',
      description:
        'Each violet function now carries an orange backpack behind it. The one made with 25 has a tall backpack; the one made with 10, a short one. Each remembers its own percent.',
    },
    'what-a-closure-captures': {
      camera: { position: [-3, 4.5, 6], target: [-3, 0.3, 0] },
      highlight: ['backpack'],
      keyTerm: 'Late binding',
      description:
        'The two backpacks slide together into one, shared between both functions: lambdas made in a loop share one variable, so both see its last value.',
    },
    'partial-application': {
      camera: { position: [3.2, 5, 7], target: [3.2, 0.7, 0] },
      highlight: ['partial', 'prefilled'],
      keyTerm: 'partial',
      description:
        'On the right, a teal function with three slots on top. A yellow block drops into the first slot, the percent, and the other two stay open: partial has pre-filled one argument.',
    },
    'partial-in-the-cafe': {
      camera: { position: [2.5, 5, 8], target: [2.5, 0.5, 0.8] },
      highlight: ['sales', 'partial'],
      keyTerm: 'map with partial',
      description:
        'A row of small orange sale cubes lines up in front of the teal function, ready to pass through one at a time, as map does with partial(sale_price, prices).',
    },
    'closure-partial-or-lambda': {
      camera: { position: [0, 7, 12], target: [0, 0.5, 0] },
      highlight: ['backpack', 'prefilled'],
      keyTerm: 'Choose',
      description:
        'Both ways side by side: on the left, functions from a factory with their own backpacks; on the right, a function with an argument pre-filled.',
    },
  },
  hotspots: [],
});
