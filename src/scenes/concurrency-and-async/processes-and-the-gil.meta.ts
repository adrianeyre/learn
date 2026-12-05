import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Concurrency & Async · Processes & the GIL — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. On the left, one kitchen (a process) where four orange barista threads queue for a single
 * yellow key, the GIL. On the right, four small kitchens (processes), each with its own barista, its own key and its
 * own teal till, all working at once.
 */
export default defineSceneMeta({
  title:
    'Four threads queueing for the one GIL key in a single kitchen, next to four separate kitchens, each with its own key, all working at once',
  fallback: {
    image: '/scenes/concurrency-and-async-processes-and-the-gil.svg',
    alt: 'Left: one kitchen outlined as a box labelled "one process, one GIL". Inside, four orange baristas labelled "threads" stand in a queue in front of a single yellow key; only the first one holds it. A timeline under them shows four short turns end to end, "1.2s". Right: four small kitchens, each labelled "process" and each with one orange barista, its own yellow key and a teal till. A timeline under them shows four bars side by side at the same time, "0.4s". A note at the bottom says "free-threaded Python: no key needed (3.13t and later, optional)".',
  },
  initial: {
    camera: { position: [0, 9, 12], target: [0, 0.4, 0] },
    description: 'Two areas of floor: one big kitchen on the left, and space for four small kitchens on the right.',
  },
  steps: {
    'threads-dont-help-cpu': {
      camera: { position: [-3.5, 6, 8], target: [-3.5, 0.4, 0] },
      highlight: ['threads'],
      keyTerm: 'CPU-bound threads',
      description:
        'Four orange barista threads appear in the left kitchen, one for each till, but the work takes as long as one barista doing it alone.',
    },
    'the-gil': {
      camera: { position: [-3.5, 5, 6.5], target: [-3.5, 0.6, -0.5] },
      highlight: ['gil'],
      keyTerm: 'Global Interpreter Lock',
      description:
        'A single yellow key rises in front of the threads. Only the barista holding it can work, so the four take turns.',
    },
    'why-python-has-a-gil': {
      camera: { position: [-3.5, 6, 7], target: [-3.5, 0.6, -0.5] },
      highlight: ['gil'],
      keyTerm: 'Reference counts',
      description:
        "The key guards Python's own internals, such as every object's reference count, not your data. One lock kept them safe cheaply.",
    },
    processes: {
      camera: { position: [3.5, 6, 8], target: [3.5, 0.4, 0] },
      highlight: ['kitchens'],
      keyTerm: 'Process',
      description:
        'On the right, four small kitchens appear, each with one barista and its own yellow key: four processes, four GILs.',
    },
    'multiprocessing-pool': {
      camera: { position: [3.5, 5, 6.5], target: [3.5, 0.4, 0] },
      highlight: ['tills'],
      keyTerm: 'multiprocessing.Pool',
      description:
        'A teal till appears in each small kitchen. The pool sends each process one till to add up, and copies each total back.',
    },
    'measure-it': {
      camera: { position: [0, 7, 10], target: [0, 0.3, 2.5] },
      highlight: ['timelines'],
      keyTerm: 'Parallel speed-up',
      description:
        'Under each side, a timeline: the threads take turns end to end, while the four processes work side by side in about a third of the time.',
    },
    'free-threaded-python': {
      camera: { position: [-3.5, 6, 7], target: [-3.5, 0.4, 0] },
      highlight: ['threads'],
      keyTerm: 'Free-threaded Python',
      description:
        'In the left kitchen the key fades away, as on a free-threaded build: the four threads could all work at once, so they must guard shared data themselves.',
    },
    'threads-or-processes': {
      camera: { position: [0, 9, 12], target: [0, 0.4, 0] },
      highlight: ['threads', 'kitchens'],
      keyTerm: 'Threads or processes',
      description:
        'Both sides together: threads share one kitchen and suit waiting; processes each have their own and suit working.',
    },
  },
  hotspots: [],
});
