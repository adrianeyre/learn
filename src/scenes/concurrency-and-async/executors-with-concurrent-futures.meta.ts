import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Concurrency & Async · Executors with concurrent.futures — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture. A queue of yellow jobs feeds a violet pool of three orange
 * workers; in front, a row of teal futures fills in as each job finishes, one of them pink for the milkshake's
 * exception. Last, four slate pads appear: the same pool, now of processes.
 */
export default defineSceneMeta({
  title:
    'A queue of jobs feeding a pool of three workers, with a row of futures that fill in as each job finishes, one holding an exception',
  fallback: {
    image: '/scenes/concurrency-and-async-executors-with-concurrent-futures.svg',
    alt: 'On the left, a queue of seven yellow job cards labelled "submit". In the middle, a violet box labelled "pool" holds three orange workers. On the right, a row of seven ticket shapes labelled "futures": six teal ones are filled in with a drink, and the seventh is pink and says "ValueError: we don\'t make milkshake". Under the pool, a switch with two labels, "ThreadPoolExecutor" and "ProcessPoolExecutor", and the words "change one line".',
  },
  initial: {
    camera: { position: [0, 8, 11], target: [0, 0.4, 0] },
    description: 'An empty counter, with room for a queue of jobs, a pool of workers and a row of tickets.',
  },
  steps: {
    'why-a-pool': {
      camera: { position: [0, 7, 9], target: [0, 0.4, 0] },
      highlight: ['pool'],
      keyTerm: 'Executor',
      description:
        'A violet pool rises in the middle with three orange workers in it: a fixed team, started once and reused.',
    },
    'submit-and-futures': {
      camera: { position: [0, 7, 9], target: [0, 0.4, 0.5] },
      highlight: ['jobs', 'futures'],
      keyTerm: 'Future',
      description:
        'Seven yellow jobs queue on the left. Each one submitted puts an empty ticket, a future, in the row on the right.',
    },
    'the-pool-in-the-kitchen': {
      camera: { position: [2, 6, 8], target: [1.5, 0.4, 0.5] },
      highlight: ['futures'],
      keyTerm: 'Collecting results',
      description:
        'The three workers take jobs from the queue as soon as they are free, and each ticket fills in teal when its drink is ready.',
    },
    'exceptions-in-workers': {
      camera: { position: [4, 5, 6], target: [4, 0.4, 0.5] },
      highlight: ['error'],
      keyTerm: 'Exception in a future',
      description:
        "The milkshake's ticket turns pink: it holds the ValueError, which result() raises again where the results are collected.",
    },
    'as-they-finish': {
      camera: { position: [3, 6, 7], target: [3, 0.4, 0.5] },
      highlight: ['futures'],
      keyTerm: 'as_completed',
      description: 'The tickets can be read in the order they were submitted, or in the order they fill in.',
    },
    'map-the-tills': {
      camera: { position: [0, 7, 9], target: [0, 0.4, -1] },
      highlight: ['pool'],
      keyTerm: 'map',
      description:
        'Four teal tills replace the drinks, handed to the same three thread workers with map; they still share one GIL.',
    },
    'swap-for-processes': {
      camera: { position: [0, 8, 10], target: [0, 0.4, -1.5] },
      highlight: ['processes'],
      keyTerm: 'ProcessPoolExecutor',
      description:
        'Behind the pool, four slate pads appear, one per worker process. One changed line moves the tills onto them, each with its own GIL.',
    },
  },
  hotspots: [],
});
