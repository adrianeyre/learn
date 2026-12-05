import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Test-Driven Development · Red, Green, Refactor — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A traffic light cycling from red to green, then a broom sweeping the code tidy',
  fallback: {
    image: '/scenes/tdd-red-green-refactor.svg',
    alt: 'Three panels joined by arrows in a loop. Red: a traffic light shows red beside a new test and an empty function. Green: the light shows green and the code is a messy, crooked pile of blocks that works. Refactor: the light stays green while a broom sweeps the blocks into a neat stack. An arrow leads from Refactor back to Red with the words "next small test".',
  },
  initial: {
    camera: { position: [0, 3.5, 9], target: [0, 1.5, 0] },
    description:
      'A grey traffic light with two lamps stands on the left. In the middle sits the code, a purple block. On the right a broom with a yellow brush leans, waiting.',
  },
  steps: {
    'one-turn': {
      camera: { position: [0, 3.5, 9], target: [0, 1.5, 0] },
      highlight: ['light', 'broom'],
      keyTerm: 'Red, green, refactor',
      description:
        'The traffic light and the broom light up: red, then green, then a sweep with the broom, over and over. That is one turn of the TDD cycle.',
    },
    red: {
      camera: { position: [-1.5, 3, 7], target: [-1.5, 1.5, 0] },
      highlight: ['red-lamp', 'test'],
      keyTerm: 'Red',
      description:
        'The top lamp glows red. An orange block, the new test, appears beside a thin purple slab: the empty skeleton of format_price. The test fails.',
    },
    green: {
      camera: { position: [0, 3.5, 7.5], target: [0, 1, 0] },
      highlight: ['green-lamp', 'code'],
      keyTerm: 'Green',
      description:
        'The bottom lamp glows green: the test passes. The code is now a crooked pile of purple blocks of different sizes. It works, but it is messy.',
    },
    refactor: {
      camera: { position: [2.5, 3, 7], target: [1.5, 1, 0] },
      highlight: ['broom', 'code'],
      keyTerm: 'Refactor',
      description:
        'The light stays green while the broom sweeps across the code. The crooked pile becomes a neat, even stack of two purple blocks.',
    },
    'tiny-steps': {
      camera: { position: [-0.5, 3, 7.5], target: [-0.5, 1, 0] },
      highlight: ['red-lamp', 'next-test'],
      keyTerm: 'Tiny steps',
      description:
        'The light turns red again. A second, small orange block appears next to the first: the next test, ready for the next turn of the cycle.',
    },
    'rules-of-the-cycle': {
      camera: { position: [1.5, 3.5, 8], target: [1.5, 1, 0] },
      highlight: ['green-lamp', 'commits'],
      keyTerm: 'Commit at green',
      description:
        'The light is green and the code is tidy. Beside it, three small yellow tiles stack up, one commit for each stop of the cycle. The broom waits on the right until the light is green.',
    },
  },
  hotspots: [
    {
      id: 'traffic-light',
      label: 'Traffic light',
      explanation: 'Red while a new test fails, green when every test passes.',
      position: [-3.5, 3.1, 0.3],
    },
    {
      id: 'broom',
      label: 'Broom',
      explanation: 'The refactor step: tidy the code while the light stays green.',
      position: [4, 1.2, 0],
    },
  ],
});
