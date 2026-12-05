import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Mentoring & Growing People · Listening and Asking Great Questions — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Three rings of listening, from listening to yourself out to listening to the whole person',
  fallback: {
    image: '/scenes/mentoring-and-growing-people-listening-and-asking-great-questions.svg',
    alt: 'Three nested rings on the floor, seen from above. The small orange ring in the middle is listening to yourself, waiting to talk. The yellow ring around it is listening to their words. The large teal ring on the outside is listening to the whole person, including what isn’t said. You, a purple figure, and Kwame, a grey figure, stand facing each other on the outer ring. Beside Kwame sits a teal block, his own idea, while an orange advice block stays by your side, held back.',
  },
  initial: {
    camera: { position: [0, 7, 9], target: [0, 0, 0] },
    description:
      'Three flat rings lie one inside the other: orange in the middle, yellow around it and teal on the outside. You, the purple figure, stand in the orange centre. Kwame, a grey figure, stands on the teal ring, facing you.',
  },
  steps: {
    'levels-of-listening': {
      camera: { position: [0, 8, 8], target: [0, 0, 0] },
      highlight: ['rings'],
      keyTerm: 'Levels of listening',
      description:
        'The three rings glow in turn. The orange centre is listening to yourself, waiting for your turn to talk. The yellow ring is listening to Kwame’s words. The teal outer ring is listening to the whole person: his tone, his face and what he doesn’t say.',
    },
    'active-listening': {
      camera: { position: [1.5, 5, 8], target: [0.8, 0.6, 0] },
      highlight: ['you', 'echo'],
      keyTerm: 'Active listening',
      description:
        'You step out of the centre onto the yellow ring. A small teal block travels from Kwame to you and a matching one goes back: you reflect back what you heard, so he knows you understood.',
    },
    'open-closed-and-leading-questions': {
      camera: { position: [2, 4.5, 7], target: [1.5, 0.6, 0.5] },
      highlight: ['open-question'],
      keyTerm: 'Open questions',
      description:
        'Three question blocks float between you: a large glowing teal one, an open question; a small grey one, a closed question; and a faded pink one, a leading question that puts your answer in his mouth.',
    },
    'using-silence': {
      camera: { position: [0, 7, 9], target: [0, 0, 0] },
      highlight: ['outer-ring', 'you'],
      keyTerm: 'Using silence',
      description:
        'The question blocks are gone and nothing passes between you. You have moved out to the teal ring beside Kwame, which glows: in the quiet, you are listening to the whole person, and giving him room to think.',
    },
    'holding-back-advice': {
      camera: { position: [2.5, 4.5, 7], target: [2, 0.5, 0] },
      highlight: ['his-idea'],
      keyTerm: 'Hold back advice',
      description:
        'An orange advice block sits by your side, held back. Beside Kwame, a teal block appears and glows: his own idea for getting unstuck, which he found because you listened first.',
    },
  },
  hotspots: [],
});
