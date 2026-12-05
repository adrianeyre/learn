import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Running Great Meetings · Facilitating the Room — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The diamond of participatory decision-making, with you guiding the group from left to right',
  fallback: {
    image: '/scenes/running-great-meetings-facilitating-the-room.svg',
    alt: 'A diamond shape lying on the floor, seen from above, pointing left and right. From left to right: a narrow grey strip, business as usual; a widening orange part, opening up, scattered with small idea blocks; the widest yellow part in the middle, the groan zone, where idea blocks are jumbled together; a narrowing teal part, closing down, where the ideas sit in three neat groups; and a pink point on the right, the decision. You, a purple figure, walk along the middle of the diamond. Tomasz and Alex, two grey figures, stand beside it.',
  },
  initial: {
    camera: { position: [0, 8, 8], target: [0, 0, 0] },
    description:
      'A diamond lies on the floor, pointing left and right: grey on the left, then orange, yellow in the widest middle, teal, and a pink point on the right. You, the purple figure, stand at the grey left end. Tomasz and Alex, two grey figures, stand beside the diamond.',
  },
  steps: {
    'what-a-facilitator-does': {
      camera: { position: [-3, 4, 7], target: [-3, 0.6, 0] },
      highlight: ['you'],
      keyTerm: 'Facilitator',
      description:
        'You stand at the left end of the diamond, at the start of the discussion. Your job is not to have the best idea but to guide the group, Tomasz and Alex among them, from a question to an answer.',
    },
    'the-diamond': {
      camera: { position: [0, 10, 5], target: [0, 0, 0] },
      highlight: ['zones'],
      keyTerm: 'The diamond',
      description:
        'Seen from above, every part of the diamond glows: grey business as usual on the left, the orange opening-up part, the wide yellow groan zone, the teal closing-down part and the pink decision point on the right.',
    },
    'opening-up': {
      camera: { position: [-2, 5, 7], target: [-1.5, 0, 0] },
      highlight: ['diverge', 'ideas'],
      keyTerm: 'Opening up',
      description:
        'You move into the orange part, where the diamond widens. Small idea blocks spread out across it: many different ideas, including unusual ones, with no judging yet.',
    },
    'the-groan-zone': {
      camera: { position: [0, 5, 7], target: [0, 0, 0] },
      highlight: ['groan', 'you'],
      keyTerm: 'Groan zone',
      description:
        'You stand in the wide yellow middle, the groan zone. The idea blocks are jumbled and crowded together: views clash and it feels messy. It is a normal part of the diamond, where the group builds a shared understanding.',
    },
    'closing-down': {
      camera: { position: [2.5, 5, 7], target: [2.5, 0, 0] },
      highlight: ['converge', 'decision'],
      keyTerm: 'Closing down',
      description:
        'You move into the teal part, where the diamond narrows. The ideas settle into three neat groups, and at the pink point on the right a single decision block appears: the group has agreed.',
    },
  },
  hotspots: [],
});
