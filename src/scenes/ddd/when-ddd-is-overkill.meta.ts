import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Domain-Driven Design · When DDD Is Overkill — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A full café with bounded contexts next to a tiny tea stall that needs only a notebook',
  fallback: {
    image: '/scenes/ddd-when-ddd-is-overkill.svg',
    alt: 'Two scenes side by side. On the left, The café: full DDD. A purple base holds three bounded contexts: a tall orange Ordering block marked core, and shorter pink Loyalty and teal Supplies blocks marked supporting, with a small grey card machine marked generic. Its caption says 27 files: aggregate, events, ports, for tricky rules that change. On the right, The tea stall: a small table with a teapot and a yellow notebook, captioned 2 files: one function, no model needed.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.6, 0] },
    description:
      'On the left stands the Learn Café: a purple base with three coloured blocks on it, its bounded contexts. On the right is a tiny tea stall: a small table with a teapot and a notebook.',
  },
  steps: {
    'a-tea-stall-at-the-market': {
      camera: { position: [4.5, 3, 5.5], target: [3.5, 0.6, 0] },
      highlight: ['stall', 'notebook'],
      keyTerm: 'Transaction script',
      description:
        'Close up on the tea stall: one small table, one teapot and a yellow notebook. One person, one drink, one price. Nothing here needs a model.',
    },
    'what-ddd-costs': {
      camera: { position: [-3.5, 4, 6.5], target: [-2.5, 1, 0] },
      highlight: ['ordering', 'loyalty', 'supplies'],
      keyTerm: 'The cost of DDD',
      description:
        "The café's three bounded contexts lift apart so you can see every piece: Ordering, Loyalty and Supplies, each with its own model. More parts means more to build and more to learn.",
    },
    'core-supporting-generic': {
      camera: { position: [-2.5, 4.5, 7], target: [-2.5, 1.1, 0] },
      highlight: ['ordering', 'card-machine'],
      keyTerm: 'Core subdomain',
      description:
        'Ordering, the orange core, grows tall: it gets the most care. Pink Loyalty and teal Supplies stay small, as supporting subdomains. A little grey card machine, generic, is bought rather than built.',
    },
    'signs-ddd-fits': {
      camera: { position: [0.5, 4.5, 9], target: [0.5, 0.8, 0] },
      highlight: ['ordering', 'notebook'],
      keyTerm: 'Right-sized design',
      description:
        "The camera pulls back to show both. The tall core of the café, where the rules are tricky, and the tea stall's notebook, where they aren't. Each gets just the design it needs.",
    },
    'where-next': {
      camera: { position: [0, 7, 10], target: [0, 0.6, 0] },
      highlight: [],
      keyTerm: 'Look back',
      description:
        "A high view of the whole market square: the café with its contexts, and the tea stall beside it. That's the whole Course, from one tangled till to knowing when to stop.",
    },
  },
  hotspots: [
    {
      id: 'ordering',
      label: 'Ordering, the core subdomain',
      explanation: 'Full DDD: an aggregate, events, a repository and ports, because its rules change every month.',
      position: [-3.3, 2, 0],
    },
    {
      id: 'notebook',
      label: 'The tea stall',
      explanation: 'tea_stall/: one function and two tests. A notebook would do.',
      position: [3.5, 1, 0],
    },
  ],
});
