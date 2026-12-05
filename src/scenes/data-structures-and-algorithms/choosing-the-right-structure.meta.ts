import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Data Structures & Algorithms · Choosing the Right Structure — Scene data (no Three.js): per-shot camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A decision path from the question "what does this code need to do fastest?" branching out to eight café structures: a list, a deque, a heap, a dictionary, a set, a sorted list, a tree and a graph',
  fallback: {
    image: '/scenes/data-structures-and-algorithms-choosing-the-right-structure.svg',
    alt: 'A decision path. At the top, a box asks "What does this code need to do fastest?". Lines branch down to eight answers, each leading to a structure. "Reach one by position, or undo the last" leads to a list. "Serve whoever has waited longest" leads to a deque. "Always take the most urgent" leads to a heap (heapq). "Look up by name or number" leads to a dictionary. "Have we seen this before?" leads to a set. "Find a range in order" leads to a sorted list with bisect. "Things inside things" leads to a tree. "Things joined to things" leads to a graph. Below, the end-of-day report: a set for customers, a Counter for counts and heapq.nlargest for the top 3 took it from 4.74 milliseconds to 180 microseconds, with the same answer. A note says "Then measure with python -m timeit".',
  },
  initial: {
    camera: { position: [0, 9, 13], target: [0, 0.5, 0] },
    description:
      'A decision path laid out on the café floor. At the back, a violet block holds the question. A path runs from it and splits into eight branches, each ending at a small platform holding one structure from the Course.',
  },
  steps: {
    'what-must-be-fast': {
      camera: { position: [0, 6, 6], target: [0, 0.8, -3] },
      highlight: ['question', 'pointer'],
      keyTerm: 'What must be fast?',
      description:
        'Every choice starts at the violet block, with one question: what does this code need to do fastest, again and again? Not which structure is best, because none is best at everything.',
    },
    'order-matters': {
      camera: { position: [-5, 6, 8], target: [-5, 0.5, 0.5] },
      highlight: ['list', 'deque', 'heap'],
      keyTerm: 'Which one next?',
      description:
        'The three branches on the left are about which item comes next. Reach one by position, or undo the last: a list. Serve whoever has waited longest: a deque. Always take the most urgent: a heap, shaped like a little pyramid.',
    },
    'look-it-up': {
      camera: { position: [0, 6, 8], target: [0, 0.5, 0.5] },
      highlight: ['dict', 'set'],
      keyTerm: 'Look it up',
      description:
        'The middle branches find things in one step. Look something up by its name or number: a dictionary, drawn as a grid of buckets. Ask "have we seen this before?": a set, scattered with no order at all.',
    },
    'sorted-ranges': {
      camera: { position: [3, 5, 7], target: [3, 0.5, 0.5] },
      highlight: ['bisect'],
      keyTerm: 'Sorted, then halve',
      description:
        'Need things in order, or everything between two values? Keep a sorted list, drawn as a staircase, and search it with bisect, halving what is left each time.',
    },
    'shapes-of-data': {
      camera: { position: [6, 5, 7], target: [6, 0.5, 0.5] },
      highlight: ['tree', 'graph'],
      keyTerm: 'Tree or graph',
      description:
        'The last two branches are about the shape of the data. Things inside things, like the menu, make a tree, with one block on top of two. Things joined to things, like the delivery stops, make a graph, with blocks linked by streets.',
    },
    'the-daily-report': {
      camera: { position: [0, 7, 10], target: [0, 0.8, 0.5] },
      highlight: ['set', 'dict', 'heap', 'jobs'],
      keyTerm: 'One job, one structure',
      description:
        "The café's end-of-day report does three jobs. Three orange cards rise above the platforms that fit them: have we seen this customer, a set; count each item, a dictionary (a Counter); the top three, a heap (heapq.nlargest).",
    },
    'measure-it': {
      camera: { position: [0, 4, 11], target: [0, 1.2, 3] },
      highlight: ['before', 'after'],
      keyTerm: 'Then measure',
      description:
        'Two bars stand at the front. The tall grey one is the old report, a list for everything: 4.74 milliseconds for 2,000 orders. The short teal one is the new report: 180 microseconds, the same answer, about 26 times faster.',
    },
  },
  hotspots: [],
});
