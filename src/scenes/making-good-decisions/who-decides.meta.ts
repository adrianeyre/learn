import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Making Good Decisions · Who Decides? — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'DACI as stacked rings, with the team placed in their roles for the app rewrite decision',
  fallback: {
    image: '/scenes/making-good-decisions-who-decides.svg',
    alt: 'Four stacked squares, each smaller than the one below, like a stepped pyramid: Informed (grey, the widest base), Contributors (yellow), Driver (teal) and Approver (orange, the small top step). You, a purple figure, stand on the orange Approver step. Kwame, a grey figure, stands on the teal Driver step. Rosa and Tomasz stand on the yellow Contributors step. Martin, Mei and Alex stand on the grey Informed step. Behind it, a row of five blocks rising from left to right shows the Vroom–Yetton styles, from deciding alone to deciding together, with the fourth, consult as a group, picked out. A written note at the front shows the roles agreed before the arguing starts.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.8, 0] },
    description:
      'An empty floor. You, a purple figure, stand to one side with six grey figures: Kwame, Rosa, Tomasz, Martin, Mei and Alex.',
  },
  steps: {
    'cost-of-unclear': {
      camera: { position: [0, 5, 9], target: [0, 0.6, 0] },
      highlight: ['claims'],
      keyTerm: 'Who decides?',
      description:
        'Three purple decision blocks glow, one in front of you, one in front of Rosa and one in front of Martin. Each of you thinks you’ve made the coffee bean decision, and none of you knows about the others.',
    },
    'how-much-to-involve': {
      camera: { position: [0, 5, 8], target: [0, 0.8, -2.5] },
      highlight: ['styles'],
      keyTerm: 'Vroom–Yetton',
      description:
        'A row of five blocks rises at the back, each taller than the last: decide alone, ask then decide, consult one by one, consult as a group, and decide together. The fourth block, consult as a group, glows for the app decision.',
    },
    daci: {
      camera: { position: [0, 7, 8], target: [0, 0.5, 0] },
      highlight: ['informed', 'contributors', 'driver', 'approver'],
      keyTerm: 'DACI',
      description:
        'Four stacked squares rise in the middle, each smaller than the one below: Informed (grey) at the base, then Contributors (yellow), Driver (teal) and, on top, Approver (orange), which only has room for one person.',
    },
    'setting-out-daci': {
      camera: { position: [4, 6, 8], target: [0, 1, 0] },
      highlight: ['you', 'kwame', 'rosa', 'tomasz'],
      keyTerm: 'Roles for the rewrite',
      description:
        'Everyone takes their place for the app rewrite. You stand alone on the orange Approver step. Kwame stands on the teal Driver step. Rosa and Tomasz stand on the yellow Contributors step. Martin, Mei and Alex stand on the grey Informed step.',
    },
    'agree-it-first': {
      camera: { position: [0, 5, 9], target: [0, 0.8, 1.5] },
      highlight: ['note'],
      keyTerm: 'Agree it first',
      description:
        'A flat purple note appears at the front of the steps and glows: the roles are written down and shared before the arguing starts, with a date for the decision.',
    },
  },
  hotspots: [],
});
