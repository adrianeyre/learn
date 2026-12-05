import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Concurrency & Async · Threads — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback
 * picture. Six orange barista threads stand in one kitchen (the process), each at its own yellow order, all around
 * one shared counter. Each fills its own slot on a violet shelf (safe), but they all write the same teal milk count,
 * which shows 19 instead of 14 (risky).
 */
export default defineSceneMeta({
  title:
    'Six barista threads in one kitchen, each with its own order and its own shelf slot, all sharing one milk count that comes out wrong',
  fallback: {
    image: '/scenes/concurrency-and-async-threads.svg',
    alt: 'One kitchen outlined as a large box labelled "one process". Inside it, six orange baristas labelled "threads" stand in a row, each in front of its own yellow order. Above them, a violet shelf with six slots, each filled by one barista: "own slots: safe". In the middle, one teal milk counter that every barista points at, labelled "shared count: 19, should be 14". A timeline below shows six short bars stacked together, "0.3s", next to one long bar made of six pieces end to end, "1.8s".',
  },
  initial: {
    camera: { position: [0, 8, 11], target: [0, 0.4, 0] },
    description: 'A kitchen floor marked out as one process, with a single orange barista: the main thread.',
  },
  steps: {
    'what-is-a-thread': {
      camera: { position: [0, 8, 10], target: [0, 0.4, 0] },
      highlight: ['baristas'],
      keyTerm: 'Thread',
      description:
        'Five more orange baristas appear inside the same kitchen. Each is a thread: its own line of work, all in one process.',
    },
    'start-and-join': {
      camera: { position: [-2, 6, 8], target: [-1, 0.6, 0] },
      highlight: ['main'],
      keyTerm: 'start and join',
      description:
        'The main thread, a taller orange block at the front, starts each barista and then waits for them all to finish.',
    },
    'a-thread-per-order': {
      camera: { position: [0, 7, 9], target: [0, 0.4, 0.5] },
      highlight: ['orders'],
      keyTerm: 'A thread per order',
      description: 'A yellow order appears in front of every barista: one thread for each of the six orders.',
    },
    'measure-the-speed-up': {
      camera: { position: [0, 6, 9], target: [0, 0.4, 2.5] },
      highlight: ['timeline'],
      keyTerm: 'Overlapping waits',
      description:
        'Below the baristas, the six waits stack together into one short bar, 0.3 seconds, instead of six end to end.',
    },
    'threads-share-memory': {
      camera: { position: [0, 6, 8], target: [0, 1.4, -1.5] },
      highlight: ['shelf'],
      keyTerm: 'Shared memory',
      description:
        'A violet shelf with six slots rises behind them. Each barista puts its drink in its own slot, so nothing collides.',
    },
    'shared-memory-is-risky': {
      camera: { position: [0, 6, 7], target: [0, 0.6, -0.4] },
      highlight: ['counter'],
      keyTerm: 'Race condition',
      description:
        'One teal milk counter sits in the middle, and all six baristas update it at once. It only drops by one: 19 instead of 14.',
    },
    'using-threads-well': {
      camera: { position: [0, 8, 11], target: [0, 0.4, 0] },
      highlight: ['shelf', 'counter'],
      keyTerm: 'Share with care',
      description:
        'The whole kitchen again: separate slots are safe to share; the one count everyone changes needs the care Lessons 3 and 4 teach.',
    },
  },
  hotspots: [],
});
