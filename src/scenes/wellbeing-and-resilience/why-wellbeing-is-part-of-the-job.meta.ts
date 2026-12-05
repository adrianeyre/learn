import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Wellbeing & Resilience · Why Wellbeing Is Part of the Job — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The job demands-resources model: a barista between a stack of job demands and a stack of job resources',
  fallback: {
    image: '/scenes/wellbeing-and-resilience-why-wellbeing-is-part-of-the-job.svg',
    alt: 'A grey figure, a barista, stands in the middle. On the left is a pink stack of job demands, such as the Saturday queue, a release deadline and covering for someone off sick. On the right is a teal stack of job resources, such as enough people on shift, clear priorities, a say in shifts and a thank you. In front, an orange path leads towards strain and a yellow path leads towards energy. A violet figure, you, stands beside the barista, taking one demand off the pink stack and adding a resource to the teal one.',
  },
  initial: {
    camera: { position: [0, 6, 9], target: [0, 0.8, 0] },
    description:
      'A grey figure, a barista at the Learn Café, stands on its own in the middle of an empty floor, ready for a shift.',
  },
  steps: {
    'wellbeing-at-work': {
      camera: { position: [0, 4, 7], target: [0, 0.8, 0] },
      highlight: ['barista'],
      keyTerm: 'Wellbeing at work',
      description:
        'The barista glows. How they feel and cope at work depends mostly on the work itself: the hours, the pace, the people and how much say they have.',
    },
    'job-demands': {
      camera: { position: [-2, 5, 8], target: [-1, 0.8, 0] },
      highlight: ['demands'],
      keyTerm: 'Job demands',
      description:
        'A pink stack of four blocks rises on the left: job demands, such as the Saturday queue, a release deadline, a rude customer and covering for someone off sick. Each one takes effort and costs energy.',
    },
    'job-resources': {
      camera: { position: [2, 5, 8], target: [1, 0.8, 0] },
      highlight: ['resources'],
      keyTerm: 'Job resources',
      description:
        'A teal stack rises on the right: job resources, such as enough people on shift, clear priorities, a say in shifts and a thank you. Resources help the barista meet the demands, and protect them from them.',
    },
    'two-paths': {
      camera: { position: [0, 7, 9], target: [0, 0, 1] },
      highlight: ['strain-path', 'energy-path'],
      keyTerm: 'Strain and energy',
      description:
        'Two paths lead forward from the barista. The orange path on the left, towards strain, is where high demands and low resources lead. The yellow path on the right, towards energy, is where good resources lead, and they soften the demands too.',
    },
    'what-you-shape': {
      camera: { position: [0, 6, 8], target: [0, 0.8, 0] },
      highlight: ['you', 'resources'],
      keyTerm: 'You shape both',
      description:
        'A violet figure, you, the team lead, steps in beside the barista. One pink demand block sinks away, and a new teal resource block lands on the right. Day to day, a manager tips the balance between demands and resources.',
    },
  },
  hotspots: [],
});
