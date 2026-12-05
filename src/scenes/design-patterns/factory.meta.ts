import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Design Patterns · Factory — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A hatch in the kitchen wall where you ask for a latte and the right drink slides out',
  fallback: {
    image: '/scenes/design-patterns-factory.svg',
    alt: 'Two panels. Left, "Before": the purple till and the teal online orders screen each have their own tall, zigzag stack of orange blocks, the same if/elif chain copied twice. Right, "With a factory": both send a yellow ticket reading "latte, oat-milk, extra-shot" to one hatch in a grey kitchen wall labelled make_drink. Behind the hatch a shelf holds the drink classes, and out of the hatch slides a purple latte wrapped in a teal oat milk band and an orange extra shot band.',
  },
  initial: {
    camera: { position: [0, 3.2, 10], target: [0, 1.2, 0] },
    description:
      'A grey kitchen wall runs across the back, with its hatch closed. In front of it stand the till, a purple block on the left, and the online orders screen, a teal panel on the right.',
  },
  steps: {
    'two-copies-of-the-chain': {
      camera: { position: [0, 3.5, 10], target: [0, 1.4, 0] },
      highlight: ['till-chain', 'online-chain'],
      keyTerm: 'Duplicated if/elif chain',
      description:
        'Beside the till and beside the online orders screen rises the same zigzag stack of orange blocks: the if/elif chain that turns names into drinks, copied twice.',
    },
    'what-a-factory-is': {
      camera: { position: [0, 3, 9], target: [0, 1.4, 0] },
      highlight: ['hatch'],
      keyTerm: 'Factory',
      description:
        'Both stacks disappear and the hatch in the kitchen wall opens. Now there is one place that makes drinks, and the till and the online orders both ask it.',
    },
    'make-drink': {
      camera: { position: [0, 2.6, 6.5], target: [0, 1.3, 0] },
      highlight: ['ticket', 'drink'],
      keyTerm: 'make_drink',
      description:
        'A yellow ticket, "latte, oat-milk, extra-shot", goes to the hatch. Out slides a purple latte wrapped in a teal oat milk band and an orange extra shot band, built in the order asked.',
    },
    'a-new-drink-is-one-line': {
      camera: { position: [0, 1.9, 4.5], target: [0, 1.4, -1.5] },
      highlight: ['new-class'],
      keyTerm: 'One new entry',
      description:
        'Looking through the hatch at the shelf of drink classes, a fifth one, a pink mocha, appears beside the others. That one new entry is all it takes: the till and the online orders can sell it at once.',
    },
    'gang-of-four-factories': {
      camera: { position: [0, 2.6, 6.5], target: [0, 1.3, 0] },
      highlight: ['takeaway', 'sit-in'],
      keyTerm: 'Abstract Factory',
      description:
        'Two matching sets sit on the ledge: a yellow paper cup with its lid, and a teal mug on its saucer. An Abstract Factory makes a whole family like this, so the pieces always belong together.',
    },
    'when-and-where': {
      camera: { position: [-1.5, 3.2, 8.5], target: [-1.5, 1.2, 0] },
      highlight: ['direct'],
      keyTerm: 'Just call the class',
      description:
        'A purple latte appears straight on the till, made directly, with no ticket and no hatch. When the code always knows which class it wants, it can just call it.',
    },
  },
  hotspots: [
    {
      id: 'hatch',
      label: 'Hatch',
      explanation: 'make_drink: the one place that turns names into drink objects.',
      position: [0, 2.3, 0],
    },
    {
      id: 'shelf',
      label: 'Shelf of classes',
      explanation: 'The DRINKS dictionary: each name maps to the class that makes it.',
      position: [0, 1.6, -1.5],
    },
  ],
});
