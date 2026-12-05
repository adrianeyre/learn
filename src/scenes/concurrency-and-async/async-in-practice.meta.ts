import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Concurrency & Async · Async in Practice — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A violet event loop sits on the client's side, a teal kitchen server on the other. Orange tasks run
 * between them along yellow connection lines, gathered inside a slate TaskGroup tray. A yellow timeout clock stands
 * over the pink cold brew task, which sinks out of the tray when it's cancelled, while the others finish.
 */
export default defineSceneMeta({
  title:
    'A group of async tasks ordering drinks from the kitchen server together, with the slow cold brew timing out and being cancelled cleanly',
  fallback: {
    image: '/scenes/concurrency-and-async-async-in-practice.svg',
    alt: 'On the left, a violet circle labelled "event loop, one thread". In the middle, a dashed tray labelled "TaskGroup" holds six task boxes in a column: latte, flat white, cappuccino, tea and mocha in orange, each with a tick and "READY", and cold brew in pink, crossed out, with "cancelled at await" beside it. Over the cold brew stands a yellow clock labelled "timeout 1s". Lines run from each task to a teal box on the right labelled "kitchen server, 127.0.0.1:8470". The cold brew\'s line is cut, with "finally: connection closed". Below, a timeline shows five short bars ending at 0.3s and the cold brew\'s bar stopping at 1s.',
  },
  initial: {
    camera: { position: [0, 8, 11], target: [0, 0.4, 0] },
    description: 'The client on the left, with one violet event loop, and the teal kitchen server on the right.',
  },
  steps: {
    'one-await-at-a-time': {
      camera: { position: [0, 7, 10], target: [-1, 0.4, 0] },
      highlight: ['loop'],
      keyTerm: 'Task',
      description:
        'One orange task at a time leaves the event loop and crosses to the kitchen; the next only starts when it returns.',
    },
    'the-kitchen-server': {
      camera: { position: [3, 6, 8], target: [3, 0.6, 0] },
      highlight: ['server'],
      keyTerm: 'asyncio streams',
      description:
        'The teal kitchen server serves every customer who connects as its own task, one line in and one line out.',
    },
    gather: {
      camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
      highlight: ['tasks'],
      keyTerm: 'asyncio.gather',
      description: 'Six orange tasks set off together, each along its own yellow connection to the kitchen.',
    },
    taskgroup: {
      camera: { position: [-1, 7, 9], target: [-0.5, 0.4, 0] },
      highlight: ['group'],
      keyTerm: 'TaskGroup',
      description:
        'A slate tray rises under the six tasks: the TaskGroup that owns them and waits until every one has finished.',
    },
    timeouts: {
      camera: { position: [0, 6, 8], target: [0, 1, -1.5] },
      highlight: ['clock', 'cold-brew'],
      keyTerm: 'Timeout',
      description: 'A yellow clock appears over the pink cold brew task: it has one second to finish.',
    },
    cancellation: {
      camera: { position: [0, 6, 8], target: [0, 0.4, -1.5] },
      highlight: ['cold-brew'],
      keyTerm: 'Cancellation',
      description:
        'Time runs out. The pink cold brew sinks out of the tray, cancelled at its await, and its connection is closed; the others finish.',
    },
    'real-world-libraries': {
      camera: { position: [3, 7, 10], target: [2, 0.4, 0] },
      highlight: ['server'],
      keyTerm: 'httpx and aiohttp',
      description: 'The kitchen server stands in for any web API; real programs reach it through an async HTTP client.',
    },
    'using-asyncio-well': {
      camera: { position: [0, 8, 11], target: [0, 0.4, 0] },
      highlight: ['group', 'clock'],
      keyTerm: 'Structured concurrency',
      description: 'The whole picture: tasks in a group, a deadline on every wait, and nothing left running behind.',
    },
  },
  hotspots: [],
});
