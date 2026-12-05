import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Concurrency & Async · async and await — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. One orange barista (the event loop, on one thread) stands in the middle of a ring of six yellow
 * cups (coroutines), with a teal clock beside it. When a blocking time.sleep freezes the loop, a pink bar drops over
 * the barista and the clock sinks; after the fix, the cups rise together.
 */
export default defineSceneMeta({
  title:
    'One barista, the event loop, surrounded by six drinks in progress, switching to whichever is ready, with a clock that stops when the loop is blocked',
  fallback: {
    image: '/scenes/concurrency-and-async-async-and-await.svg',
    alt: 'In the middle, one orange barista labelled "event loop (one thread)". Around it, a ring of six yellow cups labelled "coroutines", each with a small clock showing it is waiting at an await. A teal clock beside the barista ticks every 0.05s. Below, two timelines: "time.sleep: blocks the loop" shows six bars end to end, 1.8s, with the clock stopped; "await asyncio.sleep" shows six bars stacked at the same time, 0.3s, with the clock ticking.',
  },
  initial: {
    camera: { position: [0, 8, 10], target: [0, 0.4, 0] },
    description: 'An empty counter with a single orange barista in the middle.',
  },
  steps: {
    'one-barista-many-drinks': {
      camera: { position: [0, 7, 9], target: [0, 0.4, 0] },
      highlight: ['cups'],
      keyTerm: 'Cooperative multitasking',
      description:
        'Six yellow cups appear in a ring around the one barista: six drinks in progress, one person switching between them.',
    },
    coroutines: {
      camera: { position: [0, 5, 6], target: [0, 0.4, 1] },
      highlight: ['cups'],
      keyTerm: 'Coroutine',
      description: 'Each cup is a coroutine: a paused job that only runs when it is awaited or handed to the loop.',
    },
    'the-event-loop': {
      camera: { position: [0, 7, 8], target: [0, 0.4, 0] },
      highlight: ['loop'],
      keyTerm: 'Event loop',
      description:
        'The barista, the event loop, runs one cup at a time and moves to the next one whenever the current cup awaits.',
    },
    'the-async-kitchen': {
      camera: { position: [2, 6, 8], target: [1, 0.4, 0] },
      highlight: ['clock'],
      keyTerm: 'A clock on the loop',
      description: 'A teal clock appears beside the barista. It should tick every 0.05 seconds on the same loop.',
    },
    'blocking-freezes-the-loop': {
      camera: { position: [1, 6, 7], target: [0.5, 0.6, 0] },
      highlight: ['blocked'],
      keyTerm: 'Blocking call',
      description:
        'A pink bar drops across the barista: time.sleep has blocked the thread. The cups wait in turn, and the clock sinks, stopped for 1.8 seconds.',
    },
    'await-the-machine': {
      camera: { position: [0, 7, 9], target: [0, 0.4, 0] },
      highlight: ['cups', 'clock'],
      keyTerm: 'await asyncio.sleep',
      description:
        'The pink bar lifts away. Every cup rises together as all six drinks wait at once, and the clock stands tall again: 0.3 seconds.',
    },
    'sharing-without-locks': {
      camera: { position: [-2, 5, 6], target: [-1.5, 0.5, -1] },
      highlight: ['milk'],
      keyTerm: 'No await, no switch',
      description:
        'A teal milk count stands behind the barista. Only one cup runs at a time, and nothing awaits while the count changes, so no lock is needed.',
    },
    'when-to-use-async': {
      camera: { position: [0, 8, 10], target: [0, 0.4, 0] },
      highlight: ['loop', 'cups'],
      keyTerm: 'Lots of waiting',
      description:
        'The whole counter again: one thread, many drinks waiting at once, as long as nothing blocks the loop.',
    },
  },
  hotspots: [],
});
