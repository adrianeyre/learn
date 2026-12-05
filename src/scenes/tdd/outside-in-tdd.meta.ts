import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Test-Driven Development · Outside-In TDD — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The café till as an onion of layers, test-driven from the outer skin inwards',
  fallback: {
    image: '/scenes/tdd-outside-in-tdd.svg',
    alt: 'Three nested layers like an onion: the till screen on the outside, the loyalty service inside it and the loyalty card rules at the centre. A long acceptance test bar sits in front of the outer skin, red at first. An arrow runs from the outside in: first the till is tested against a grey mock service and a small Purchase card passes between them, then the real service is tested. At the end the acceptance test bar turns green.',
  },
  initial: {
    camera: { position: [0, 4.5, 9], target: [0, 1, 0] },
    description:
      'Three boxes sit one inside the other, like the layers of an onion. The see-through purple outer skin is the till screen, the see-through teal middle layer is the loyalty service, and the solid orange core is the loyalty card rules.',
  },
  steps: {
    'inside-out-or-outside-in': {
      camera: { position: [3, 5, 8], target: [0, 1, 0] },
      highlight: ['rules', 'skin'],
      keyTerm: 'Outside-in',
      description:
        'The orange core and the purple outer skin glow: two places to start. Inside-out begins with the rules at the core; outside-in begins with the screen on the outer skin.',
    },
    'start-with-an-acceptance-test': {
      camera: { position: [0, 3, 7.5], target: [0, 1.2, 1] },
      highlight: ['acceptance'],
      keyTerm: 'Acceptance test',
      description:
        'A long pink bar, the acceptance test, stands in front of the onion. The outer skin is only a faint outline, because the till does not exist yet, so the test is red.',
    },
    'test-drive-the-till-with-a-mock': {
      camera: { position: [-3, 4, 7], target: [0, 1.2, 0.5] },
      highlight: ['mock', 'purchase', 'till-test'],
      keyTerm: 'Mock',
      description:
        'The purple till skin is built, with a small yellow test beside it. The middle layer turns grey: a mock stands in for the service. A small yellow Purchase card sits between them, the shape the till asked for. The acceptance bar is still pink.',
    },
    'work-inwards-to-green': {
      camera: { position: [3, 4, 7], target: [0, 1.2, 0.5] },
      highlight: ['service', 'service-test', 'acceptance'],
      keyTerm: 'Green',
      description:
        'The grey mock gives way to the real teal service, with its own small yellow test. The Purchase card now comes from the real service, and the acceptance bar in front turns teal: green.',
    },
    'which-school': {
      camera: { position: [0, 6, 10], target: [0, 1, 0] },
      highlight: ['rules', 'acceptance'],
      keyTerm: 'Both schools',
      description:
        'The whole onion, finished, with its green acceptance bar. The orange core and the acceptance bar glow together: you can start from either end, and most teams use both.',
    },
  },
  hotspots: [
    {
      id: 'till-screen',
      label: 'Till screen',
      explanation: 'The outer layer: what the barista sees. Outside-in TDD starts here, with an acceptance test.',
      position: [0, 2.3, 1.5],
    },
    {
      id: 'card-rules',
      label: 'Loyalty card rules',
      explanation: 'The core: a stamp per drink and a free drink for every 8. Inside-out TDD starts here.',
      position: [0, 0.6, 0],
    },
  ],
});
