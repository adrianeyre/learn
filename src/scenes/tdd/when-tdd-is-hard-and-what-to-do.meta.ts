import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Test-Driven Development · When TDD Is Hard (and What to Do) — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A tangled ball of old code, pinned down by a test, with one thread pulled free and wrapped in tests',
  fallback: {
    image: '/scenes/tdd-when-tdd-is-hard-and-what-to-do.svg',
    alt: 'Left: a tangled ball of string, the old end-of-day report, inside a see-through box labelled characterisation test, which pins down what it prints today. Right: one pink thread, the summarise function, has been pulled free of the tangle through a seam and is wrapped in three yellow bands, its unit tests. Below, the report still prints the same five lines, including Takings £47.7.',
  },
  initial: {
    camera: { position: [0, 4, 9], target: [0, 1.2, 0] },
    description:
      'A tangled ball of purple and grey sticks sits on the floor: the café’s old end-of-day report, with every line knotted into every other and no tests anywhere.',
  },
  steps: {
    'where-tdd-is-hard': {
      camera: { position: [3, 4.5, 8], target: [0, 1.2, 0] },
      highlight: ['tangle'],
      keyTerm: 'Legacy code',
      description:
        'The tangle glows. Legacy code is code without tests: pull on any one stick and you can’t tell what else will move.',
    },
    'meet-the-old-report': {
      camera: { position: [-2, 3, 6.5], target: [0, 1.2, 0] },
      highlight: ['file', 'printer'],
      keyTerm: 'Runs on import',
      description:
        'A grey sales file is knotted into one side of the tangle and an orange printer into the other. Touch the ball at all, even just to import it, and the file is read and the report prints.',
    },
    'pin-it-down': {
      camera: { position: [0, 4, 8], target: [0, 1.2, 0] },
      highlight: ['cage'],
      keyTerm: 'Characterisation test',
      description:
        'A see-through teal box closes around the whole tangle. It is the characterisation test: it doesn’t untie anything, it just holds the ball exactly as it is today, bugs and all.',
    },
    'find-a-seam': {
      camera: { position: [3.5, 3.5, 7], target: [1.5, 1.2, 0] },
      highlight: ['thread', 'unit-tests'],
      keyTerm: 'Seam',
      description:
        'One pink thread, the sums, is pulled free of the tangle through a gap in the box: the seam. Three yellow bands wrap around it, its new unit tests. The box stays closed around the rest.',
    },
    'when-not-to-tdd': {
      camera: { position: [-3.5, 3.5, 7], target: [-1.5, 1, 0] },
      highlight: ['spike'],
      keyTerm: 'Spike',
      description:
        'Off to one side, a small grey sketch of sticks stands faded and alone: a spike, a quick experiment with no tests, built to learn and then thrown away.',
    },
    'what-next': {
      camera: { position: [0, 6, 11], target: [0.8, 1, 0] },
      highlight: ['thread', 'cage'],
      keyTerm: 'Safe to change',
      description:
        'The whole picture: the tangle held by its teal box and the pink thread wrapped in tests beside it. The old code is safe to change, one thread at a time.',
    },
  },
  hotspots: [
    {
      id: 'tangle',
      label: 'The old report',
      explanation: 'legacy/daily_report.py: no functions, runs on import, and no tests.',
      position: [0, 1.2, 0],
    },
    {
      id: 'thread',
      label: 'summarise',
      explanation: 'The sums, pulled out into a pure function with three unit tests of its own.',
      position: [2.6, 1.2, 0],
    },
  ],
});
