import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Managing Performance · Can't or Won't? Finding the Cause — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Mager and Pipe’s performance analysis as a path through four gates: clarity, skill, obstacles and consequences',
  fallback: {
    image: '/scenes/managing-performance-cant-or-wont-finding-the-cause.svg',
    alt: 'A path runs left to right from a purple block labelled the gap through four gates: a yellow gate labelled clarity, a teal gate labelled skill, an orange gate labelled obstacles and a pink gate labelled consequences. In front of each gate is a small block for its fix: explain, practise or train, remove it, and make it easier and noticed. The fix for skill is see-through, because Alex could already do it. A purple marker stands at the end of the path.',
  },
  initial: {
    camera: { position: [0, 6, 9], target: [0, 0.6, 0] },
    description:
      'A grey path runs left to right across the floor, through four coloured gates: yellow, teal, orange and pink. A purple marker waits at the start.',
  },
  steps: {
    'describe-the-gap': {
      camera: { position: [-3.5, 3.5, 6], target: [-4.2, 0.6, 0] },
      highlight: ['gap', 'marker'],
      keyTerm: 'Describe the gap',
      description:
        'A purple block glows at the start of the path: the gap between what’s expected and what’s happening, described as behaviour you can see. The marker stands beside it.',
    },
    'is-it-clear': {
      camera: { position: [-2.2, 3.5, 6], target: [-2.4, 0.8, 0] },
      highlight: ['clarity', 'marker'],
      keyTerm: 'Clarity',
      description:
        'The marker moves to the first gate, yellow: clarity. Do they know what’s expected, why it matters and how they’re doing?',
    },
    'could-they-do-it': {
      camera: { position: [-0.6, 3.5, 6], target: [-0.8, 0.8, 0] },
      highlight: ['skill', 'marker'],
      keyTerm: 'Skill',
      description:
        'The marker moves to the teal gate: skill. Could they do it if their life depended on it? If yes, training won’t help.',
    },
    'whats-in-the-way': {
      camera: { position: [1, 3.5, 6], target: [0.8, 0.8, 0] },
      highlight: ['obstacles', 'marker'],
      keyTerm: 'Obstacles',
      description:
        'The marker moves to the orange gate: obstacles. What in the work makes it hard, such as a scanner that won’t read phones?',
    },
    'what-happens-when-they-do': {
      camera: { position: [2.6, 3.5, 6], target: [2.4, 0.8, 0] },
      highlight: ['consequences', 'marker'],
      keyTerm: 'Consequences',
      description:
        'The marker moves to the pink gate: consequences. Is doing it right harder, or unnoticed? Is skipping it easier?',
    },
    'choosing-what-to-do': {
      camera: { position: [0, 6, 8.5], target: [0, 0.4, 0.6] },
      highlight: ['fixes'],
      keyTerm: 'Match the fix to the cause',
      description:
        'A small fix rises in front of each gate: explain for clarity, practise or train for skill, remove it for obstacles, and make it easier and noticed for consequences. The skill fix stays see-through, because Alex could already do it.',
    },
  },
  hotspots: [],
});
