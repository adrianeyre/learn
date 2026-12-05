import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Concurrency & Async · Choosing a Model — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A yellow path runs from a slate question block at the front and forks into four destinations:
 * a slate "no concurrency" block, teal processes, violet asyncio and orange threads. Steps add the timings, the
 * workers each model can afford, pink bug markers, and the links that mix asyncio with the other two.
 */
export default defineSceneMeta({
  title:
    'A decision path from "is one at a time fast enough?" through "waiting or working?" to no concurrency, processes, asyncio or threads',
  fallback: {
    image: '/scenes/concurrency-and-async-choosing-a-concurrency-model.svg',
    alt: 'A decision path drawn as boxes and arrows. At the top, "Is one at a time fast enough?". "Yes" leads to a grey box, "no concurrency". "No" leads to "Waiting or working?". "Working (CPU-bound)" leads to a teal box, "processes: ProcessPoolExecutor, about one per core". "Waiting (I/O-bound)" leads to "Do your libraries support async?". "Yes" leads to a violet box, "asyncio: thousands of tasks on one thread". "No, or a few dozen tasks" leads to an orange box, "threads: ThreadPoolExecutor, plus a Lock or a Queue". Under each box, the café\'s numbers: orders 1.8s one after another, 0.8s with threads, 0.3s with asyncio; tills 1.1s on threads, 0.5s with processes.',
  },
  initial: {
    camera: { position: [0, 9, 11], target: [0, 0.4, 0] },
    description: 'A slate question block at the front of an empty floor: is one at a time fast enough?',
  },
  steps: {
    'do-you-need-it': {
      camera: { position: [-2, 7, 9], target: [-2, 0.4, 1] },
      highlight: ['none'],
      keyTerm: 'Measure first',
      description: 'A short path to the left ends at a plain slate block: one at a time, no concurrency at all.',
    },
    'the-decision-guide': {
      camera: { position: [0, 9, 11], target: [0, 0.4, -0.5] },
      highlight: ['path'],
      keyTerm: 'Decision guide',
      description:
        'The yellow path forks: working leads to teal processes; waiting leads on to violet asyncio or orange threads.',
    },
    'compare-the-models': {
      camera: { position: [0, 6, 9], target: [0, 0.8, -2] },
      highlight: ['timings'],
      keyTerm: 'Waiting or working',
      description:
        'Bars rise for the morning rush: 1.8 seconds one at a time, 0.8 with threads, 0.3 with asyncio; processes win on the tills.',
    },
    'how-many-tasks': {
      camera: { position: [0, 7, 8], target: [0, 0.4, -2.5] },
      highlight: ['workers'],
      keyTerm: 'Cost of a worker',
      description:
        'Workers gather on each destination: a few large teal processes, several orange threads, many tiny violet tasks.',
    },
    'what-libraries-exist': {
      camera: { position: [2, 7, 8], target: [1.5, 0.4, -2.5] },
      highlight: ['asyncio', 'threads'],
      keyTerm: 'Async or blocking libraries',
      description: 'The last fork lights up: async libraries lead to asyncio, blocking ones to threads.',
    },
    'bugs-by-model': {
      camera: { position: [0, 7, 9], target: [0, 0.4, -2.5] },
      highlight: ['bugs'],
      keyTerm: 'Trade-offs',
      description:
        'Pink markers show where bugs come from: several on threads, one on asyncio for blocking, almost none on processes.',
    },
    'mixing-models': {
      camera: { position: [0, 9, 11], target: [0, 0.4, -1] },
      highlight: ['links'],
      keyTerm: 'Mixing models',
      description:
        'Bridges join asyncio to threads and to processes: async on the outside, a thread or a process for what does not fit.',
    },
  },
  hotspots: [],
});
