import { defineSceneMeta } from '../../lib/scene/types';

/**
 * How LLMs Work · Embeddings & Meaning — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. Every menu item is a small cube placed in space by its meaning, so similar items sit together.
 * Dotted arrows from a centre point show embeddings and the angle between them; a yellow cube is a customer's search.
 * The groups take colour: teal drinks, orange cakes, pink items with nuts and slate savoury food.
 */
export default defineSceneMeta({
  title:
    'Menu items as points in space, placed by meaning: drinks, cakes, nut items and savoury food form groups, searches land near what they mean, and "a cake without nuts" lands among the nut items',
  fallback: {
    image: '/scenes/how-llms-work-embeddings-and-meaning.svg',
    alt: 'A map of the café\'s menu, with each item as a dot placed by meaning. On the left, a teal group of drinks: latte, flat white and cappuccino close together, with mocha, hot chocolate and tea nearby. On the right, an orange group of cakes: lemon drizzle cake, brownie, vegan brownie and flapjack. Below them, a pink group of items with nuts: carrot cake, banana bread and almond croissant. At the bottom, a slate group of savoury food: cheese toastie and soup. Two arrows from a centre point to latte and flat white are almost on top of each other, labelled "0.97"; an arrow to carrot cake points far away, labelled "0.07". A yellow star labelled "something sweet with fruit" sits next to the lemon drizzle cake, and a yellow star labelled "a cake without nuts" sits inside the pink nut group.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.8, 0] },
    description: 'An empty floor: the space where every menu item will be placed by what it means.',
  },
  steps: {
    'meaning-as-numbers': {
      camera: { position: [0, 7, 10], target: [0, 0.8, 0] },
      highlight: ['items'],
      keyTerm: 'Embedding',
      description:
        'Fifteen violet cubes appear, one for each menu item, each placed by its list of numbers. Items with similar meanings land close together.',
    },
    'reading-an-embedding': {
      camera: { position: [-3, 4.5, 6.5], target: [-2.6, 0.9, 0] },
      highlight: ['latte', 'arrow-latte'],
      keyTerm: 'Dimensions',
      description:
        'A dotted arrow runs from the centre to the latte: its embedding, a direction made from its numbers for drink, coffee, milk and the rest.',
    },
    'cosine-similarity': {
      camera: { position: [0, 6, 8], target: [0, 0.8, 0] },
      highlight: ['arrow-latte', 'arrow-flat-white', 'arrow-carrot-cake'],
      keyTerm: 'Cosine similarity',
      description:
        'Arrows to the latte and the flat white point almost the same way: 0.97. The arrow to the carrot cake points far off to the other side: 0.07.',
    },
    'searching-by-meaning': {
      camera: { position: [2.5, 5, 7], target: [1.5, 1.2, -0.6] },
      highlight: ['search', 'lemon-drizzle-cake'],
      keyTerm: 'Semantic search',
      description:
        'A yellow cube, the search “something sweet with fruit”, lands right beside the lemon drizzle cake, though they share no words.',
    },
    'what-embeddings-are-good-for': {
      camera: { position: [0, 8, 10], target: [0, 0.8, 0] },
      highlight: ['groups'],
      keyTerm: 'Grouping',
      description:
        'The groups take colour: teal drinks, orange cakes, pink items with nuts and slate savoury food. Neighbours in a group make the “you might also like” suggestions.',
    },
    'the-limits': {
      camera: { position: [4, 5, 7], target: [2.4, 1, 1.4] },
      highlight: ['without-nuts', 'nuts'],
      keyTerm: 'Similar isn’t safe',
      description:
        'A second yellow cube, the search “a cake without nuts”, lands in the middle of the pink nut group, because the word “without” was skipped.',
    },
  },
  hotspots: [],
});
