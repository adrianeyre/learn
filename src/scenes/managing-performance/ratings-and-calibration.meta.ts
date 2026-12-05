import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Managing Performance · Ratings and Calibration — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A five-level rating scale as a staircase, with a behaviour anchor in front of each step',
  fallback: {
    image: '/scenes/managing-performance-ratings-and-calibration.svg',
    alt: 'A staircase of five steps rises from left to right, labelled 1 needs support, 2 developing, 3 solid, 4 strong and 5 outstanding. In front of each step is a flat plate with its behaviour anchor, such as "ready on time every day, handles surprises calmly" for 4. Tomasz and Rosa, two grey figures, stand side by side on step 4, each with an orange evidence block beside them. A see-through copy of Tomasz on step 5, lifted by a pink block labelled likeable, shows where Martin first wanted to rate him.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.8, 0] },
    description:
      'A staircase of five steps rises from left to right across the floor. Tomasz, a grey figure, stands at the foot of it.',
  },
  steps: {
    'what-ratings-are-for': {
      camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
      highlight: ['levels'],
      keyTerm: 'Rating scale',
      description:
        'The five steps glow, from 1, needs support, on the left, to 5, outstanding, on the right. A rating sums up where someone’s work sits on the scale.',
    },
    'likeability-is-not-performance': {
      camera: { position: [2.5, 4.5, 8], target: [2.5, 1.5, 0] },
      highlight: ['likeable'],
      keyTerm: 'Likeability',
      description:
        'A pink block, likeable, lifts Tomasz straight onto step 5. It glows: being liked is pushing the rating up, not anything he did.',
    },
    'behaviourally-anchored-scales': {
      camera: { position: [0, 6, 8.5], target: [0, 0.3, 1] },
      highlight: ['anchors'],
      keyTerm: 'Behaviour anchors',
      description:
        'The pink block sinks away and Tomasz steps down. A flat plate rises in front of each step: its anchor, a short description of the behaviour you would see at that level.',
    },
    'rating-against-the-anchors': {
      camera: { position: [1.5, 4.5, 8], target: [1.5, 1, 0.5] },
      highlight: ['tomasz', 'evidence', 'anchor-4'],
      keyTerm: 'Match evidence to anchors',
      description:
        'Tomasz steps onto step 4, strong, and an orange evidence block appears beside him: on time every day, calm with a late delivery. It matches the anchor for 4, which glows.',
    },
    calibration: {
      camera: { position: [1.5, 5, 8.5], target: [1.5, 1, 0] },
      highlight: ['rosa', 'tomasz'],
      keyTerm: 'Calibration',
      description:
        'Rosa, another grey figure, joins Tomasz on step 4, with her own evidence block. Side by side, the same evidence gets the same rating, whoever the manager is.',
    },
    'calibrating-fairly': {
      camera: { position: [2.5, 5, 8.5], target: [2, 1, 0.5] },
      highlight: ['evidence', 'anchor-5'],
      keyTerm: 'Explain the rating',
      description:
        'Both evidence blocks glow, and the anchor for step 5 lights up ahead of Tomasz: what a 5 would look like, something to aim for when you explain his rating to him.',
    },
  },
  hotspots: [],
});
