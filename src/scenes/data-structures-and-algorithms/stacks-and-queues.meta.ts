import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Data Structures & Algorithms · Stacks & Queues — Scene data (no Three.js): per-Step camera and descriptions, and
 * the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A pile of cups, where the last cup on is the first one off, next to a line of orders at the café counter, where the first order in is the first one out',
  fallback: {
    image: '/scenes/data-structures-and-algorithms-stacks-and-queues.svg',
    alt: 'Two panels. First, "Stack: last in, first out": a pile of four cups numbered 1 at the bottom to 4 at the top, with an arrow into and out of the top labelled "push" and "pop". Second, "Queue: first in, first out": four orders in a line leading to the counter, numbered 1 at the front to 4 at the back; an arrow at the back says "join the back (append)" and an arrow at the front says "leave from the front (popleft)". A rush order with a star, marked "rush", has jumped in at the front of the line, labelled "priority queue (heapq)".',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 0.6, 0] },
    description:
      'On the left, a pile of three cups by the coffee machine. On the right, the counter, a grey block, with four orders waiting in a line in front of it.',
  },
  steps: {
    'two-ways-to-wait': {
      camera: { position: [0, 6, 11], target: [0, 0.6, 0] },
      highlight: ['cups', 'orders'],
      keyTerm: 'Stack and queue',
      description:
        'Two ways to wait. The cups wait in a pile, and only the top one can be taken. The orders wait in a line, and only the front one, nearest the counter, can be served.',
    },
    'build-a-stack': {
      camera: { position: [-4, 5, 7], target: [-4, 1, 0] },
      highlight: ['top-cup'],
      keyTerm: 'Push and pop',
      description:
        'A fourth cup, in yellow, is pushed onto the top of the pile. It is the last one in, so it will be the first one popped off. Nothing underneath moves.',
    },
    'build-a-queue': {
      camera: { position: [2, 5, 8], target: [1.5, 0.6, 0] },
      highlight: ['front-order', 'new-order'],
      keyTerm: 'Enqueue and dequeue',
      description:
        'The first order in, at the front, leaves the line and goes up onto the counter: dequeue. A new order, in yellow, joins at the back: enqueue. Only the two ends change.',
    },
    'why-pop-0-is-slow': {
      camera: { position: [1.5, 4, 7], target: [1.5, 0.4, 0] },
      highlight: ['orders'],
      keyTerm: 'list.pop(0)',
      description:
        'With a list, taking the front order leaves a gap, so every other order, now pink, has to shuffle one place forward to fill it. The longer the line, the more shuffling. A deque just moves its front marker instead.',
    },
    'rush-orders-with-heapq': {
      camera: { position: [2, 5, 8], target: [1.5, 0.6, 0] },
      highlight: ['rush-order'],
      keyTerm: 'Priority queue',
      description:
        'An orange rush order arrives last but goes straight to the front of the line, ahead of every order that is not in a rush. That is a priority queue: the most urgent comes out next.',
    },
    'choosing-between-them': {
      camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
      highlight: ['cups', 'orders', 'rush-order'],
      keyTerm: 'Pick the right one',
      description:
        'The whole café again: the pile of cups is a list used as a stack, the line of orders is a deque, and the rush order at the front was put there by heapq.',
    },
  },
  hotspots: [],
});
