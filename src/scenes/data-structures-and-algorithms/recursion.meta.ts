import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Data Structures & Algorithms · Recursion — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café’s nested menu opening one level at a time, beside a call stack of waiting calls that grows as each call opens the level inside it',
  fallback: {
    image: '/scenes/data-structures-and-algorithms-recursion.svg',
    alt: 'Two panels. First, "Recursion": the menu as a tree, Menu at the top, then Drinks and Food, then Food’s groups Pastries, Sandwiches and Cakes, then three items under each group. The path Menu, Food, Pastries, Croissant is drawn in bold. Beside it, a call stack of four blocks, Menu at the bottom and Croissant on top, labelled "each call waits for the one above it to return". Above the stack a dashed line is labelled "recursion limit: about 1,000 calls". Second, "A loop with its own stack": one block labelled count_items_loop, and a long row of boxes on the floor labelled "to_visit, a list: no limit".',
  },
  initial: {
    camera: { position: [0, 7, 11], target: [0.5, 0.6, 0] },
    description:
      'The café’s menu, a closed purple box at the back. On the left is an empty space where Python keeps the call stack.',
  },
  steps: {
    'a-menu-inside-a-menu': {
      camera: { position: [2, 7, 9], target: [2, 0.4, 0] },
      highlight: ['menu', 'sections', 'groups'],
      keyTerm: 'Nested',
      description:
        'The menu opens into two sections, Drinks and Food. Food opens into three groups, and each group opens into three small items. Each box holds a smaller menu of the same kind.',
    },
    'base-case-and-recursive-case': {
      camera: { position: [2.5, 5, 8], target: [2.5, 0.3, 1.2] },
      highlight: ['items'],
      keyTerm: 'Base case',
      description:
        'The small yellow items at the front glow: these are the base case, each one simply counts as 1. Every box behind them is the recursive case: count what is inside, the same way, and add it up.',
    },
    'the-call-stack': {
      camera: { position: [-1.5, 5, 9], target: [-1, 0.8, 0] },
      highlight: ['frames', 'path'],
      keyTerm: 'Call stack',
      description:
        'Counting Food, then Pastries, then Croissant: one block is pushed onto the call stack on the left for each call. Food waits for Pastries, Pastries waits for Croissant. The top one, Croissant, returns first.',
    },
    'the-recursion-limit': {
      camera: { position: [-3, 5, 10], target: [-4, 2.2, 0] },
      highlight: ['frames', 'limit'],
      keyTerm: 'RecursionError',
      description:
        'A menu 2,000 levels deep: the call stack grows into a tall pink tower of waiting calls until it hits the orange limit bar above it, and Python stops with a RecursionError.',
    },
    'from-recursion-to-a-loop': {
      camera: { position: [-2, 6, 10], target: [-2.5, 0.4, 1.5] },
      highlight: ['to-visit'],
      keyTerm: 'Your own stack',
      description:
        'The tower is gone. A single call, the loop, keeps the parts still to visit in a long row on the floor: an ordinary list, which can grow far longer than the call stack.',
    },
    'your-turn-depth-as-a-loop': {
      camera: { position: [-2, 6, 10], target: [-2.5, 0.4, 1.5] },
      highlight: ['to-visit', 'levels'],
      keyTerm: '(node, level)',
      description:
        'For depth, each box in the row carries a small orange tag beside it: how deep that part of the menu is. The loop pushes each part together with its level.',
    },
    'when-to-use-recursion': {
      camera: { position: [0, 7, 12], target: [0.5, 0.6, 0] },
      highlight: ['menu', 'frames'],
      keyTerm: 'Recursion or a loop?',
      description:
        'The whole menu again, with a short call stack of four waiting calls beside it, well below the limit. For a shallow tree like this, recursion is clear and safe.',
    },
  },
  hotspots: [],
});
