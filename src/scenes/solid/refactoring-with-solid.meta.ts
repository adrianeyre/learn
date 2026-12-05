import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SOLID Principles · Refactoring with SOLID — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The whole café system before and after refactoring, with each SOLID principle lighting up where it was applied',
  fallback: {
    image: '/scenes/solid-refactoring-with-solid.svg',
    alt: 'Left: before. One big grey block, the class that does everything, sits on a teal safety net of tests. Right: after. Six smaller coloured blocks with one job each: menu, pricing, discounts, payments, kitchen and printer. Labels S, O, L, I and D sit over the parts each principle changed, and a new loyalty block plugs in next to discounts.',
  },
  initial: {
    camera: { position: [0, 6, 9], target: [0, 0.6, -1] },
    description:
      'Six grey blocks packed tightly into one big block: the café code that does everything. It rests on a flat teal net.',
  },
  steps: {
    'tests-first': {
      camera: { position: [0, 4.5, 7], target: [0, 0.4, -0.5] },
      highlight: ['net'],
      keyTerm: 'Safety net of tests',
      description:
        'The flat teal net under the big grey block glows. It is the safety net of tests: if a change breaks what the code does, the net catches it.',
    },
    'smells-to-principles': {
      camera: { position: [2.5, 5, 6], target: [0, 0.8, -0.5] },
      highlight: ['smells'],
      keyTerm: 'Code smell',
      description:
        'Five small pink cubes glow on top of the big grey block. Each one is a code smell, and each smell points at the SOLID principle that fixes it.',
    },
    'small-steps': {
      camera: { position: [0, 7, 9], target: [0, 0.5, -1] },
      highlight: ['principles'],
      keyTerm: 'One principle at a time',
      description:
        'The big block has come apart into six coloured parts with one job each: menu, pricing, discounts, payments, kitchen and printer. Five yellow flags glow, one for each principle from S to D, each above the part its refactoring step changed. The teal net is still underneath.',
    },
    'the-payoff': {
      camera: { position: [4.5, 5, 6], target: [2, 0.5, -0.5] },
      highlight: ['loyalty'],
      keyTerm: 'A small, safe change',
      description:
        'A new small pink block, the loyalty card discount, slides in next to the orange discounts part. None of the other parts moves or changes.',
    },
  },
  hotspots: [],
});
