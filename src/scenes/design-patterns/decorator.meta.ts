import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Design Patterns · Decorator — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A coffee cup gaining layers, oat milk, an extra shot and syrup, each one wrapping the last',
  fallback: {
    image: '/scenes/design-patterns-decorator.svg',
    alt: 'Two panels. Before: a purple latte with three switches on its side, labelled oat milk, extra shot and syrup. After: the same latte in the middle of three see-through layers, each wrapping the last: teal oat milk, then an orange extra shot, then a yellow syrup. The price grows outwards: 320, 360, 420, 470.',
  },
  initial: {
    camera: { position: [0, 3.5, 8], target: [0, 1, 0] },
    description: 'A purple latte stands on its own in the middle of the floor: a plain drink with no add-ons.',
  },
  steps: {
    'add-ons-as-flags': {
      camera: { position: [1, 3.5, 7], target: [0.5, 1, 0] },
      highlight: ['flags'],
      keyTerm: 'Flags',
      description:
        'Three small switches stick out of the side of the latte, one each for oat milk, extra shots and vanilla syrup. Every add-on is built into the drink itself.',
    },
    'the-decorator-pattern': {
      camera: { position: [0, 3.5, 7.5], target: [0, 1, 0] },
      highlight: ['oat-milk'],
      keyTerm: 'Wrapper',
      description:
        'The switches are gone. A see-through teal layer, oat milk, wraps the latte. From outside it is still the shape of a drink; it just adds its own bit.',
    },
    'drinks-that-wrap': {
      camera: { position: [0, 4, 8.5], target: [0, 1.2, 0] },
      highlight: ['layers'],
      keyTerm: 'Decorator',
      description:
        'Two more layers wrap the first: an orange extra shot, then a yellow vanilla syrup. Each layer holds the drink inside it and adds its own price on the way out.',
    },
    'stack-in-any-order': {
      camera: { position: [0.5, 4, 8.5], target: [0, 1.2, 0] },
      highlight: ['layers'],
      keyTerm: 'Wrappers wrap wrappers',
      description:
        'The syrup is swapped for a second orange extra shot: oat milk, extra shot, extra shot. Any add-on can wrap any drink, including another add-on, as many times as you like.',
    },
    'what-decorator-costs': {
      camera: { position: [-1.5, 4, 9], target: [-1.5, 1, 0] },
      highlight: ['chain'],
      keyTerm: 'The cost',
      description:
        'On the left, a grey till appears with a tall stack of thin pink slabs beside it: the if/elif chain it now needs to pick which classes to wrap. The work of choosing has moved, not gone.',
    },
    'decorators-you-already-use': {
      camera: { position: [1.5, 4, 9], target: [1.5, 1, 0] },
      highlight: ['file-stack'],
      keyTerm: 'Decorators everywhere',
      description:
        'On the right, a second stack: a grey file in the middle, wrapped in a teal buffering layer, wrapped in a purple text layer. Python reads files with wrappers just like the cup.',
    },
  },
  hotspots: [
    {
      id: 'latte',
      label: 'Latte',
      explanation: 'The real drink in the middle. Every add-on passes its calls in to it.',
      position: [0, 1.4, 0.6],
    },
    {
      id: 'layers',
      label: 'Add-on layers',
      explanation: 'Each add-on wraps the drink inside it, looks just like a drink, and adds its own name and price.',
      position: [0, 2.3, 1.2],
    },
  ],
});
