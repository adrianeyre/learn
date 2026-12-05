import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Leading Leaders · Handing Over a Whole Area — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Handing over a whole area: outcomes instead of tasks, and the ladder of intent with Tomasz climbing it',
  fallback: {
    image: '/scenes/leading-leaders-handing-over-a-whole-area.svg',
    alt: 'A staircase of five steps rising from left to right, the ladder of intent: "Tell me what to do", "I think", "I\'d like to", "I intend to" (picked out in teal) and "I\'ve done". Tomasz, a grey figure, stands on the fourth step, "I intend to". You, a purple figure, stand at the foot of the staircase. On the left, a pile of six small grey task blocks sits next to one large orange outcome block, labelled "the café opens on time, ready for the rush". At the front, three trays of different sizes show what you still need to hear: a large grey tray for "just do it", a middle yellow tray for "tell me first" and a small pink tray for "tell me straight away".',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.8, 0] },
    description: 'An empty floor. You, a purple figure, stand to one side, with Tomasz, a grey figure, beside you.',
  },
  steps: {
    'tasks-or-outcomes': {
      camera: { position: [-3, 5, 8], target: [-3, 0.6, 0] },
      highlight: ['outcome'],
      keyTerm: 'Outcomes, not tasks',
      description:
        'On the left, six small grey blocks stand in a pile: the tasks of the first café’s opening and stock. Beside them, one large orange block glows: the outcome, the café opening on time, ready for the rush. The outcome is handed to Tomasz; the tasks become his to choose.',
    },
    'leader-leader': {
      camera: { position: [0, 5, 8], target: [0, 0.8, 0] },
      highlight: ['competence', 'clarity'],
      keyTerm: 'Leader-leader',
      description:
        'Two blocks rise beside Tomasz and glow: a teal block for competence, knowing how to do the work, and a yellow block for clarity, knowing what the area is for. Control passes from you to Tomasz only with both beside him.',
    },
    'ladder-of-intent': {
      camera: { position: [2, 6, 9], target: [1, 1, 0] },
      highlight: ['rung-4'],
      keyTerm: 'Ladder of intent',
      description:
        'A staircase of five steps rises from left to right: tell me what to do, I think, I’d like to, I intend to, and I’ve done. Tomasz climbs from the bottom step to the fourth, I intend to, which glows teal.',
    },
    'what-you-still-hear': {
      camera: { position: [0, 6, 9], target: [0, 0.3, 2.5] },
      highlight: ['just-do-it', 'tell-me-first', 'straight-away'],
      keyTerm: 'What you still hear',
      description:
        'Three trays appear at the front. A large grey tray for things Tomasz just does, a middle yellow tray for things he tells you he intends first, and a small pink tray for things he tells you straight away, such as the fridge failing.',
    },
    'making-the-handover': {
      camera: { position: [0, 7, 11], target: [0, 1, 0.5] },
      highlight: ['tomasz', 'outcome'],
      keyTerm: 'The handover',
      description:
        'Everything comes together. The orange outcome block now sits beside Tomasz on the fourth step, I intend to. You stand at the foot of the staircase, and the three trays at the front show what you still hear.',
    },
  },
  hotspots: [],
});
