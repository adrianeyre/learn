import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Leading Leaders · From Team Lead to Leader of Leads — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The Leadership Pipeline as three rising platforms, with the three shifts each passage needs',
  fallback: {
    image: '/scenes/leading-leaders-from-team-lead-to-leader-of-leads.svg',
    alt: 'Three platforms rise from left to right like steps: managing yourself (grey, lowest), managing others (teal) and managing managers (orange, highest). You, a purple figure, stand on the orange top step. Rosa and Tomasz, two grey figures, stand on the teal middle step, leading their own teams. Beside the top step, three blocks show the shifts each passage needs: skills (purple), time (yellow) and values (pink). A small grey block marked "old work" has been handed down from you to Tomasz.',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 1, 0] },
    description:
      'An empty floor. You, a purple figure, stand on a teal platform, the team lead step, with two grey figures, Rosa and Tomasz, beside you.',
  },
  steps: {
    'a-new-passage': {
      camera: { position: [0, 6, 11], target: [0, 1, 0] },
      highlight: ['self', 'others', 'managers'],
      keyTerm: 'Leadership Pipeline',
      description:
        'Three platforms rise from left to right: managing yourself (grey), managing others (teal) and managing managers (orange). You step up from the teal platform to the orange one. Each step up is a passage, a real turn rather than a bigger version of the last.',
    },
    'new-skills': {
      camera: { position: [3, 6, 10], target: [1.5, 1.5, 0] },
      highlight: ['skills', 'rosa', 'tomasz'],
      keyTerm: 'New skills',
      description:
        'Rosa and Tomasz now stand on the teal platform, leading their own teams. Beside your orange platform, a purple block labelled skills glows: choosing and growing leads, coaching them and holding them to account for results.',
    },
    'new-use-of-time': {
      camera: { position: [3, 6, 10], target: [1.5, 1.5, 0] },
      highlight: ['time'],
      keyTerm: 'Time',
      description:
        'A yellow block labelled time rises next to the skills block and glows: your hours move from the floor to your leads, to planning and to the links between the two cafés.',
    },
    'new-values': {
      camera: { position: [3, 6, 10], target: [1.5, 1.5, 0] },
      highlight: ['values'],
      keyTerm: 'Values',
      description:
        'A pink block labelled values rises beside the other two and glows. All three shifts now stand together: what you can do, where your time goes and what you believe is worthwhile work, including pride in your leads’ success.',
    },
    'let-go': {
      camera: { position: [0, 5, 9], target: [0.5, 1, 0] },
      highlight: ['old-work', 'tomasz'],
      keyTerm: 'Let go',
      description:
        'A small grey block, your old work of the floor and the stock order, moves down from your orange platform to Tomasz on the teal one, and glows there. It is his job now.',
    },
  },
  hotspots: [],
});
