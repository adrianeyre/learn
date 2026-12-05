import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Wellbeing & Resilience · Burnout — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Maslach’s six areas of worklife as six pillars around Rosa, sinking where the job and the person don’t fit',
  fallback: {
    image: '/scenes/wellbeing-and-resilience-burnout.svg',
    alt: 'Rosa, a grey figure, stands in the middle of a ring of six pillars: workload, control, reward, community, fairness and values. Four pillars, workload, control, reward and fairness, have sunk low and turned pink, showing a mismatch between the job and the person. Above Rosa float three small blocks for the signs of burnout: exhaustion, cynicism and feeling ineffective. A violet figure, you, stands beside the ring, and a path of small steps leads from Rosa to a yellow block for professional help.',
  },
  initial: {
    camera: { position: [0, 7, 9], target: [0, 0.5, 0] },
    description:
      'Rosa, a grey figure, stands in the middle of a ring of six teal pillars. Each pillar is one part of her working life.',
  },
  steps: {
    'what-burnout-is': {
      camera: { position: [0, 6, 8], target: [0, 0.8, 0] },
      highlight: ['pillars'],
      keyTerm: 'Burnout comes from the job',
      description:
        'The six pillars around Rosa glow: they are her job. Burnout comes from chronic work stress that has not been managed, so the place to look is the work around her, not Rosa herself.',
    },
    'three-signs': {
      camera: { position: [0, 3.5, 6], target: [0, 1.8, 0] },
      highlight: ['signs'],
      keyTerm: 'Three signs',
      description:
        'Three small blocks appear above Rosa: orange for exhaustion, pink for cynicism and violet for feeling ineffective. These are the three signs of burnout.',
    },
    'six-areas': {
      camera: { position: [0, 8, 7], target: [0, 0, 0] },
      highlight: ['mismatch'],
      keyTerm: 'Six areas of worklife',
      description:
        'The ring is workload, control, reward, community, fairness and values. Four pillars, workload, control, reward and fairness, sink low and turn pink: in these areas, Rosa’s job no longer fits her.',
    },
    'what-you-can-change': {
      camera: { position: [-2, 6, 8.5], target: [0, 0.5, 0.5] },
      highlight: ['you', 'mismatch'],
      keyTerm: 'Change the work',
      description:
        'A violet figure, you, steps up to the ring. The sunken pillars rise and turn teal again as you share out the cover, give Rosa a say, thank her and make the rota fair. The three signs above her fade.',
    },
    'getting-help': {
      camera: { position: [4, 6, 9], target: [1.6, 0.3, 2.6] },
      highlight: ['help'],
      keyTerm: 'Point to help',
      description:
        'A path of small steps leads from Rosa out of the ring to a yellow block: professional help, such as a doctor or the employee assistance programme. You change the work; trained people help with her health.',
    },
  },
  hotspots: [],
});
