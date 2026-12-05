import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Leading Through Change · Why Change Is Hard — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Bridges’ transition model as three zones on the floor, with the team crossing them at different speeds',
  fallback: {
    image: '/scenes/leading-through-change-why-change-is-hard.svg',
    alt: 'Three zones lie side by side on the floor, left to right: a pink ending, a wide yellow neutral zone and a teal new beginning. A purple block, the new till, stands at the edge of the pink zone: the change, a single moment. Rosa, a grey figure, is still in the ending. Mei, another grey figure, is in the middle of the neutral zone. Kwame, a third grey figure, has reached the new beginning, where four small orange blocks stand for purpose, picture, plan and part. You, a purple figure, stand furthest ahead.',
  },
  initial: {
    camera: { position: [0, 5, 11], target: [0, 0.4, 0] },
    description:
      'Three zones lie on the floor, left to right: pink, yellow and teal. The team, three grey figures, and you, a purple figure, stand together at the left-hand end.',
  },
  steps: {
    'change-and-transition': {
      camera: { position: [-2, 4.5, 10], target: [-1.5, 0.6, 0] },
      highlight: ['till'],
      keyTerm: 'Change versus transition',
      description:
        'A purple block, the new till, drops in at the start: the change, a single moment you can put on a calendar. The three zones stretching away to the right are the transition, the much longer journey people make to come to terms with it.',
    },
    'endings-come-first': {
      camera: { position: [-3.5, 3.5, 7], target: [-3.5, 0.5, 0] },
      highlight: ['ending'],
      keyTerm: 'Ending',
      description:
        'The pink zone on the left glows: the ending. Small see-through blocks behind it are what the team is letting go of, such as the counter chats and the old till. Every transition starts here.',
    },
    'the-neutral-zone': {
      camera: { position: [0, 4, 8], target: [0, 0.5, 0] },
      highlight: ['neutral'],
      keyTerm: 'Neutral zone',
      description:
        'The wide yellow zone in the middle glows: the neutral zone. The team step into it. The old way has gone but the new one doesn’t feel normal yet, so it’s confusing, and it’s also the time when people are most open to new ideas.',
    },
    'new-beginnings': {
      camera: { position: [3.5, 3.5, 7], target: [3.5, 0.5, 0] },
      highlight: ['beginning', 'four-ps'],
      keyTerm: 'New beginning',
      description:
        'The teal zone on the right glows: the new beginning. Four small orange blocks rise in it: purpose, picture, plan and a part for each person, the four things Bridges said help people begin again.',
    },
    'different-people-different-places': {
      camera: { position: [0, 6, 11], target: [0, 0.4, 0] },
      highlight: ['people'],
      keyTerm: 'Different places',
      description:
        'The figures spread out. Rosa is still in the ending, Mei is in the neutral zone and Kwame has reached the new beginning. You, in purple, are furthest ahead, because you heard about the change first. Each person needs something different from you.',
    },
  },
  hotspots: [],
});
