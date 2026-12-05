import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Functional Programming Concepts · What Is Functional Programming? — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. On the left, the imperative report: a column of orange instruction
 * blocks all writing to one slate board of shared state, with a yellow total bar on it. On the right, the functional
 * report: teal values flowing along a conveyor through three violet function boxes into a finished report. Pink
 * leaks show the imperative side's side effects, and running it again triples its total bar.
 */
export default defineSceneMeta({
  title:
    "The café's daily sales report built two ways: instructions changing a shared board of totals on the left, and values flowing through a row of functions on the right",
  fallback: {
    image: '/scenes/functional-programming-concepts-what-is-functional-programming.svg',
    alt: 'Two panels. First, "Imperative": five orange instruction blocks in a column, each with an arrow pointing at one slate board labelled "shared totals". A yellow bar on the board is labelled "total", and beside it a second bar three times as tall is labelled "run it twice: £278.58". Pink arrows leak out of the board to a file labelled "audit.log" and a clock. Second, "Functional": teal squares labelled "sales" travel along a conveyor through three violet boxes labelled "price", "add up" and "format", and come out as a teal report labelled "£92.86 every time". Nothing leaks out of the boxes.',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description:
      'An empty floor, split down the middle. The left half will hold the imperative report, and the right half the functional one.',
  },
  steps: {
    'two-styles': {
      camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
      highlight: ['instructions', 'conveyor'],
      keyTerm: 'Two styles',
      description:
        'On the left, a column of orange instruction blocks, each pointing at one slate board of shared totals. On the right, a conveyor carries teal values through three violet function boxes.',
    },
    'core-ideas': {
      camera: { position: [3.5, 5.5, 9], target: [3, 0.6, 0] },
      highlight: ['functions'],
      keyTerm: 'Core ideas',
      description:
        'The three violet function boxes light up. Each takes a value in and hands a new value on, and the values themselves never change on the way.',
    },
    'easier-to-test': {
      camera: { position: [3.5, 5.5, 9], target: [3, 0.6, 0] },
      highlight: ['test-light'],
      keyTerm: 'Easy to test',
      description:
        'A teal test light switches on beside the functional side: give a function values, check what comes back, and nothing needs setting up first.',
    },
    'build-the-practice-repo': {
      camera: { position: [-3.5, 5.5, 9], target: [-3, 0.6, 0] },
      highlight: ['board', 'old-tests'],
      keyTerm: 'Practice Repository',
      description:
        "The camera turns to the imperative side: the café's real report today. A teal light beside it shows its 6 tests passing.",
    },
    'side-effects-in-the-report': {
      camera: { position: [-3.5, 5.5, 9], target: [-3, 0.6, 0] },
      highlight: ['leaks'],
      keyTerm: 'Side effects',
      description:
        'Pink pipes leak out of the board to a yellow log file and an orange price list: the report writes a file and reads another while it adds up.',
    },
    'hidden-state-bites': {
      camera: { position: [-3, 5.5, 8.5], target: [-3, 1.2, 0] },
      highlight: ['total'],
      keyTerm: 'Shared state',
      description:
        "The report runs a second time and the yellow total bar on the board grows to three times its height: the first run's totals and sales were still there.",
    },
    'functional-in-python': {
      camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
      highlight: ['conveyor', 'report'],
      keyTerm: 'Functional Python',
      description:
        'Back to both halves. On the right, the values reach the end of the conveyor as a finished teal report, the same every time it runs.',
    },
    'further-than-python': {
      camera: { position: [2, 6.5, 11], target: [3, 0.8, -1] },
      highlight: ['languages'],
      keyTerm: 'Further than Python',
      description:
        'Three violet pillars rise behind the conveyor, taller than it: languages such as Haskell, Elixir and F# that build everything this way.',
    },
  },
  hotspots: [],
});
