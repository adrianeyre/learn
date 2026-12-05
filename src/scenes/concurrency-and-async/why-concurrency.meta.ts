import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Concurrency & Async · Why Concurrency? — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. Six yellow order blocks lie end to end behind one orange barista (one after another); beside
 * them the same six blocks overlap in a stack, worked by a team (concurrency). Two pairs of bars compare the wall
 * clock (violet) with the work clock (teal): the rush is all waiting, the tills all working.
 */
export default defineSceneMeta({
  title:
    'One barista making six orders one after another beside a team juggling the same six at once, with clocks showing the rush is waiting and the tills are working',
  fallback: {
    image: '/scenes/concurrency-and-async-why-concurrency.svg',
    alt: 'Two panels. First, "One after another": one orange barista and six yellow order blocks end to end in a long row, labelled "1.8s". Second, "At once": a team of three orange baristas beside the same six blocks stacked so they overlap, labelled "0.3s". Underneath, two pairs of bars. "Morning rush": a tall violet "on the clock" bar beside a flat teal "working" bar, labelled "waiting (I/O-bound)". "Four tills": violet and teal bars of the same height, labelled "working (CPU-bound)".',
  },
  initial: {
    camera: { position: [0, 8, 11], target: [0, 0.4, 0] },
    description:
      'An empty kitchen floor. A single orange block, Sam the barista, stands at one end, waiting for the morning rush.',
  },
  steps: {
    'many-things-at-once': {
      camera: { position: [0, 8, 10], target: [-0.5, 0.4, -0.5] },
      highlight: ['row', 'stack'],
      keyTerm: 'Concurrency',
      description:
        'Six yellow orders appear twice. Behind Sam they lie end to end: one after another. In front, the same six overlap in a short stack: all in progress at once.',
    },
    'concurrency-and-parallelism': {
      camera: { position: [-2, 6, 8], target: [-1.5, 0.4, 1] },
      highlight: ['team'],
      keyTerm: 'Parallelism',
      description:
        'Two more orange baristas join the stack. One barista switching between drinks is concurrency; three working at the same instant is parallelism.',
    },
    'waiting-or-working': {
      camera: { position: [3, 6, 9], target: [3, 1, 0] },
      highlight: ['rush-clock', 'rush-work', 'tills-clock', 'tills-work'],
      keyTerm: 'I/O-bound and CPU-bound',
      description:
        'Two pairs of bars rise. For the rush, the violet wall-clock bar is tall and the teal work bar is flat: waiting. For the tills, both bars are the same height: working.',
    },
    'build-the-practice-repo': {
      camera: { position: [0, 8, 11], target: [0, 0.4, 0] },
      highlight: ['tests'],
      keyTerm: 'Practice Repository',
      description: 'A teal light on a post switches on: the practice repository is built and its tests pass.',
    },
    'time-the-baseline': {
      camera: { position: [-2, 6, 7], target: [-1, 0.4, -1.5] },
      highlight: ['row'],
      keyTerm: 'Baseline',
      description:
        'The long row lights up. Six orders, each 0.3 seconds, one after another: 1.8 seconds, the baseline for the whole Course.',
    },
    'measure-waiting-and-working': {
      camera: { position: [3, 5.5, 8], target: [3, 1, 0] },
      highlight: ['rush-clock', 'rush-work'],
      keyTerm: 'Two clocks',
      description:
        "The rush's bars light up: 1.8 seconds on the wall clock, and almost nothing on the work clock. Nearly all of it was waiting.",
    },
    'choosing-and-the-cost': {
      camera: { position: [-1, 6, 8], target: [-1.5, 0.4, 1] },
      highlight: ['stack', 'bug'],
      keyTerm: 'The cost',
      description:
        'The stack is much shorter than the row, but a small pink bug sits inside it: once things overlap, new bugs such as race conditions become possible.',
    },
  },
  hotspots: [],
});
