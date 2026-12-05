import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Planning & Delivering Work · Estimating Honestly — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The cone of uncertainty, with a three-point estimate and the planning fallacy',
  fallback: {
    image: '/scenes/planning-and-delivering-work-estimating-honestly.svg',
    alt: 'A line along the floor runs from the first idea on the left to the finished project on the right. Five teal bars stand along it, each shorter than the last, so the range of possible estimates narrows from left to right like a cone on its side. On the second bar, three markers show a three-point estimate: optimistic (yellow) at the bottom, most likely (purple) a little above it and pessimistic (orange) at the top, with the expected estimate (pink) just above the most likely one. A dashed pink outline at the very bottom of the bar marks the hopeful single number of the planning fallacy, with an arrow up to the expected estimate.',
  },
  initial: {
    camera: { position: [0, 2.6, 10], target: [0, 1.6, 0] },
    description:
      'A long grey line runs along the floor, from the first idea on the left to the finished project on the right. Nothing has been estimated yet.',
  },
  steps: {
    'the-cone-of-uncertainty': {
      camera: { position: [0, 2.8, 10], target: [0, 1.8, 0] },
      highlight: ['cone'],
      keyTerm: 'Cone of uncertainty',
      description:
        'Five teal bars rise along the line, each shorter than the last. The height of each bar is the range of possible estimates: wide at the first idea on the left, narrowing as the project goes on, like a cone lying on its side.',
    },
    'give-a-range': {
      camera: { position: [-0.8, 2.4, 6], target: [-2, 2, 0] },
      highlight: ['range', 'range-ends'],
      keyTerm: 'Range',
      description:
        'The second bar glows, with a purple plate at its top and bottom. After the till move has been broken down, the honest estimate is a range from two to ten hours, not one number.',
    },
    'three-point-estimates': {
      camera: { position: [-0.6, 2.2, 5.5], target: [-1.6, 1.8, 0] },
      highlight: ['optimistic', 'most-likely', 'pessimistic', 'expected'],
      keyTerm: 'Three-point estimate',
      description:
        'Three markers appear beside the second bar: optimistic at two hours (yellow, bottom), most likely at four (purple) and pessimistic at ten (orange, top). A pink marker shows the expected estimate, (O + 4M + P) ÷ 6, a little under five hours.',
    },
    'the-planning-fallacy': {
      camera: { position: [-0.6, 2, 5.5], target: [-1.8, 1.4, 0] },
      highlight: ['hopeful'],
      keyTerm: 'Planning fallacy',
      description:
        'The pink marker drops to the very bottom of the bar, at the optimistic end. That is the planning fallacy: the hopeful single number, the job going smoothly, is the one that ends up on the plan.',
    },
    'questions-that-counter-it': {
      camera: { position: [1, 2.8, 9], target: [0, 1.8, 0] },
      highlight: ['hopeful', 'later-bars'],
      keyTerm: 'Outside view',
      description:
        'Asking how long similar jobs really took lifts the pink marker back up to the expected estimate. The shorter bars to the right glow: as checks and decisions remove uncertainty, the range narrows.',
    },
  },
  hotspots: [],
});
