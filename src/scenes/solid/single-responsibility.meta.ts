import { defineSceneMeta } from '../../lib/scene/types';

/**
 * SOLID Principles · Single Responsibility — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: "One 'does everything' order class split into pieces that each have one reason to change",
  fallback: {
    image: '/scenes/solid-single-responsibility.svg',
    alt: 'Left: one OrderSystem block with three people pointing at it: the menu manager, the owner and marketing. Three reasons to change, one class. Right: the block split into four parts, Menu, PriceCalculator, OrderService and Receipts. Each person now points at only the one part they would ask to change, and a receipt change fails only the receipt test.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
    description:
      'One long purple block, OrderSystem, in the middle of the café. Three people stand in front of it: a teal menu manager, an orange owner and a yellow marketing person.',
  },
  steps: {
    'one-reason-to-change': {
      camera: { position: [0, 4.5, 8], target: [0, 0.8, 0.8] },
      highlight: ['people'],
      keyTerm: 'Reason to change',
      description:
        'The three people glow, and a bar joins each of them to the same purple OrderSystem block. Three different people, three reasons to change, all landing on one class.',
    },
    'find-the-jobs': {
      camera: { position: [2, 4, 6], target: [0, 0.6, 0] },
      highlight: ['jobs'],
      keyTerm: 'Responsibility',
      description:
        'The OrderSystem block shows its four jobs as four coloured slices, side by side: teal for the menu, orange for pricing, purple for coordinating the order and yellow for receipts.',
    },
    'split-the-class': {
      camera: { position: [0, 6, 9], target: [0, 0.6, 0] },
      highlight: ['parts'],
      keyTerm: 'Split by responsibility',
      description:
        'The four slices slide apart into separate blocks: Menu, PriceCalculator, OrderService and Receipts. Each person moves to stand in front of the one part they would ask to change.',
    },
    'test-each-part': {
      camera: { position: [2, 5, 8], target: [1, 0.4, 1] },
      highlight: ['receipt-test'],
      keyTerm: 'Focused tests',
      description:
        'A small grey test block sits in front of each part. The receipt changes, and only the test in front of the yellow Receipts block glows and sinks. Every other test stays where it was.',
    },
    'how-big-is-one-job': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['parts'],
      keyTerm: 'Cohesion',
      description:
        'A wide view of the four parts, each a solid block rather than a pile of tiny pieces. Each one keeps together the things that change for the same reason.',
    },
  },
  hotspots: [],
});
