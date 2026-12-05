import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Setting Direction · A Vision People Can Picture — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Core ideology and envisioned future: the café’s core values on their base, and a picture of next spring behind them',
  fallback: {
    image: '/scenes/setting-direction-a-vision-people-can-picture.svg',
    alt: 'Collins and Porras’s two parts of a vision, at the Learn Café. At the front, the core ideology, which stays the same: a teal base labelled “core purpose” holding three yellow pillars, the core values “proper coffee, made with care”, “everyone’s welcome” and “we know your name”. At the back, the envisioned future, which says what changes: a tall pink block for the bold goal, and an orange picture board with the vivid description, “8 o’clock on a wet Tuesday next spring: Rosa hands a regular their usual before they reach the till; most regulars ordered ahead; nobody waits more than five minutes; they chose us, and not because we’re cheaper.” On the side, a grey chalkboard reads “Coffee with a smile!”, marked as a slogan: you can’t picture it, any café could use it and it doesn’t say what changes.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.8, 0] },
    description: 'You, a purple figure, stand at the front of an empty floor with Rosa, a grey figure.',
  },
  steps: {
    'what-a-vision-is': {
      camera: { position: [-1, 5, 9], target: [-1, 1, -0.5] },
      highlight: ['picture', 'rosa'],
      keyTerm: 'Vision',
      description:
        'Rosa glows beside you. At the back, an orange picture board stands up and glows: a vision, a clear picture of the future. On the left, a grey chalkboard holds a slogan, a catchy line that shows nothing.',
    },
    'core-and-future': {
      camera: { position: [0, 7, 9], target: [0, 1, -0.5] },
      highlight: ['core', 'future'],
      keyTerm: 'Core and future',
      description:
        'Two parts glow. At the front, the core ideology: a teal base with three yellow pillars on it, what stays the same. At the back, the envisioned future: the orange picture board and a tall pink block, what changes.',
    },
    'the-core-that-stays': {
      camera: { position: [0, 4, 6], target: [0, 0.7, 0.8] },
      highlight: ['values', 'purpose'],
      keyTerm: 'Core ideology',
      description:
        'The camera moves close to the front. The teal base, the core purpose, glows with three yellow pillars on it, the core values the team found: proper coffee made with care, everyone’s welcome and we know your name. They stay put whatever changes.',
    },
    'picturing-the-future': {
      camera: { position: [0.5, 4, 4], target: [0.5, 1.5, -2.4] },
      highlight: ['picture', 'goal'],
      keyTerm: 'Envisioned future',
      description:
        'The camera moves to the back. The tall pink block, the bold goal, glows beside the orange picture board, the vivid description: 8 o’clock on a wet Tuesday next spring, Rosa handing a regular their usual before they reach the till, and nobody waiting more than five minutes.',
    },
    'vision-or-slogan': {
      camera: { position: [-2, 5, 8], target: [-2, 1, -0.5] },
      highlight: ['slogan', 'picture'],
      keyTerm: 'Vision or slogan?',
      description:
        'The grey chalkboard returns and glows next to the orange picture board. The chalkboard says “Coffee with a smile!”: you can’t picture it, any café could use it and it doesn’t say what changes. The picture board passes all three tests.',
    },
  },
  hotspots: [],
});
