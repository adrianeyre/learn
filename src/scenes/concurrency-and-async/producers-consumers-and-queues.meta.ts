import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Concurrency & Async · Producers, Consumers & Queues — Scene data (no Three.js): per-Step camera and descriptions,
 * and the static fallback picture. Two violet tills on the left put yellow orders onto a long teal queue; two orange
 * baristas on the right take them off the other end. Pink sentinel blocks join the back of the queue at closing
 * time, and a row of finished drinks shows every order made.
 */
export default defineSceneMeta({
  title:
    'Two tills put orders on one end of a queue while two baristas take them off the other, with a closing note for each barista at the back',
  fallback: {
    image: '/scenes/concurrency-and-async-producers-consumers-and-queues.svg',
    alt: 'Left, two violet tills labelled "producers: put". In the middle, a long teal queue running left to right, labelled "queue.Queue", holding four yellow orders and, at the back, two pink cards labelled "CLOSED". Right, two orange baristas labelled "consumers: get". Arrows run from the tills into the back of the queue and from the front of the queue to the baristas. Underneath, a row of six finished drinks labelled "6 of 6 made: task_done for each, then join".',
  },
  initial: {
    camera: { position: [0, 8, 12], target: [0, 0.4, 0] },
    description: 'The kitchen floor, with two violet tills on the left and two orange baristas on the right.',
  },
  steps: {
    'producers-and-consumers': {
      camera: { position: [0, 8, 11], target: [0, 0.4, 0] },
      highlight: ['tills', 'baristas'],
      keyTerm: 'Producer-consumer',
      description:
        'The tills on the left produce orders; the baristas on the right consume them. Something has to sit between them.',
    },
    'a-shared-counter': {
      camera: { position: [0, 6, 9], target: [0, 0.4, 0] },
      highlight: ['counter'],
      keyTerm: 'Shared state',
      description:
        'A plain slate counter appears in the middle, with yellow orders on it. Everyone reaches into the same list.',
    },
    'what-went-wrong': {
      camera: { position: [0, 6, 8], target: [0, 0.4, 0] },
      highlight: ['left-behind'],
      keyTerm: 'Shutdown bug',
      description:
        'The baristas step away from the counter while four yellow orders are still sitting on it, highlighted.',
    },
    'queue-queue': {
      camera: { position: [0, 7, 10], target: [0, 0.4, 0] },
      highlight: ['queue'],
      keyTerm: 'queue.Queue',
      description:
        'The counter becomes a long teal queue: orders go in at the left end and come out at the right, first in, first out.',
    },
    'the-tills-on-a-queue': {
      camera: { position: [0, 7, 10], target: [0, 0.6, 0] },
      highlight: ['tills', 'queue', 'baristas'],
      keyTerm: 'put and get',
      description:
        'The tills put orders on the back of the queue; the baristas get them from the front. Nothing else is shared.',
    },
    'clean-shutdown': {
      camera: { position: [-2, 6, 8], target: [-1.5, 0.6, 0] },
      highlight: ['sentinels'],
      keyTerm: 'Sentinel',
      description:
        'Two pink blocks, one CLOSED note for each barista, join the back of the queue behind every real order.',
    },
    'task-done-and-join': {
      camera: { position: [2, 6, 9], target: [1, 0.4, 2] },
      highlight: ['made'],
      keyTerm: 'task_done and join',
      description:
        'A row of six yellow drinks lines up in front of the baristas: every order taken has been marked done.',
    },
    'share-by-communicating': {
      camera: { position: [0, 8, 12], target: [0, 0.4, 0.5] },
      highlight: ['queue'],
      keyTerm: 'Pass messages',
      description: 'The whole kitchen again: each order travels down the queue and belongs to one barista at a time.',
    },
  },
  hotspots: [],
});
