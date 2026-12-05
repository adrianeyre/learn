import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Communicating Clearly · Writing Plainly — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A dense block of checklist text turning into short, numbered steps that Mei can follow mid-shift',
  fallback: {
    image: '/scenes/communicating-clearly-writing-plainly.svg',
    alt: 'Two versions of the café cleaning checklist side by side. On the left, before: one tall, dark grey slab of text dotted with pink squares, the jargon and shorthand Mei can’t follow. An arrow points right. On the right, after: five short, separate bars stacked like a ladder, each with an orange square at its start for the verb that says what to do, and a teal number square, 1 to 5, beside it. Mei, a grey figure, stands by the numbered steps and you, a purple figure, stand beside her.',
  },
  initial: {
    camera: { position: [0, 3, 9], target: [0, 1.4, 0] },
    description:
      'An empty floor. Mei, a grey figure, and you, a purple figure, stand in front of the spot where the cleaning checklist hangs by the sink.',
  },
  steps: {
    'why-plain-english': {
      camera: { position: [0, 2.5, 7], target: [0, 1.5, 0] },
      highlight: ['wall'],
      keyTerm: 'Plain English',
      description:
        'A tall, dark grey slab rises in front of Mei: the old checklist as one dense block of text. It glows, too much to take in at a glance with a mop in one hand.',
    },
    'plain-words': {
      camera: { position: [0, 2, 6], target: [0, 1.5, 0] },
      highlight: ['words'],
      keyTerm: 'Plain words',
      description:
        'The pink squares dotted across the slab, the shorthand like “WIF” and “FIFO chk”, turn teal one by one as each is swapped for a plain word Mei already knows.',
    },
    'short-sentences': {
      camera: { position: [0, 2.5, 7], target: [0, 1.5, 0] },
      highlight: ['lines'],
      keyTerm: 'Short sentences',
      description:
        'The slab breaks apart into five shorter bars with gaps between them. Each bar is one short sentence with one idea.',
    },
    'active-voice': {
      camera: { position: [-2, 2.5, 6.5], target: [0, 1.5, 0] },
      highlight: ['verbs'],
      keyTerm: 'Active voice',
      description:
        'An orange square appears at the start of each bar and glows: the verb comes first, so every line says who does what.',
    },
    'numbered-steps': {
      camera: { position: [2, 3, 8], target: [0, 1.6, 0] },
      highlight: ['numbers', 'mei'],
      keyTerm: 'Numbered steps',
      description:
        'The bars spread out into a ladder of five steps, each with a teal number square beside it. Mei steps up to it and glows: she can glance at it mid-shift, see where she is and do the next step.',
    },
  },
  hotspots: [],
});
