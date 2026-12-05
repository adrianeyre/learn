import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Communicating Clearly · Why Messages Go Wrong — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The curse of knowledge: what Martin knows, and what reaches Mei',
  fallback: {
    image: '/scenes/communicating-clearly-why-messages-go-wrong.svg',
    alt: 'Martin, a grey figure on the left, stands beside a tall stack of five coloured blocks: what he knows about the inspection, labelled why, what exactly, who, when and what good looks like. Mei, a grey figure on the right, has only one thin purple block in front of her: the one-line message "inspection’s on the 21st, get ready". A see-through wall stands between them. Beside Mei, five see-through outlines match Martin’s stack: the gaps the message left out. You, a purple figure, stand next to Mei, reading the message as she would. An arrow shows the rewrite carrying copies of Martin’s five blocks over the wall to fill Mei’s gaps.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 0.8, 0] },
    description:
      'Martin, a grey figure, stands on the left beside a tall stack of five coloured blocks: everything he knows about the hygiene inspection. Mei, a grey figure, stands on the right with nothing beside her. You, a purple figure, stand at the front in the middle.',
  },
  steps: {
    'clear-to-you': {
      camera: { position: [0, 5, 9], target: [0, 0.6, 0] },
      highlight: ['message'],
      keyTerm: 'Clear to whom?',
      description:
        'A single thin purple block, the message "inspection’s on the 21st, get ready", glows as it slides from Martin across the floor to Mei. Martin’s tall stack stays behind with him. Mei gets one thin block.',
    },
    'curse-of-knowledge': {
      camera: { position: [-5, 5, 8], target: [-1.5, 1, 0] },
      highlight: ['knowledge', 'wall'],
      keyTerm: 'Curse of knowledge',
      description:
        'The camera moves behind Martin. His stack of five blocks glows: the tune he hears in his head. A see-through wall rises between him and Mei. Only the thin message got across; nothing in his stack did.',
    },
    'what-gets-left-out': {
      camera: { position: [5, 5, 8], target: [3, 1, 0] },
      highlight: ['gaps'],
      keyTerm: 'The gaps',
      description:
        'Five see-through outlines appear in a stack beside Mei, the same colours as Martin’s blocks, and glow: why, what exactly, who, when and what good looks like. Each empty outline is something the message left out.',
    },
    'read-it-as-them': {
      camera: { position: [6, 3, 3], target: [-1, 1, 0] },
      highlight: ['you', 'gaps'],
      keyTerm: 'Read it as them',
      description:
        'You, the purple figure, walk over and stand next to Mei. The camera looks from her side, back towards Martin. From here, only the thin message and the five empty outlines can be seen, and the outlines glow: these are the questions she’d have to ask.',
    },
    'rewrite-for-a-newcomer': {
      camera: { position: [0, 6, 9], target: [0, 1, 0] },
      highlight: ['filled'],
      keyTerm: 'Rewrite for a newcomer',
      description:
        'The wall sinks into the floor. Copies of Martin’s five blocks move across and fill Mei’s five outlines, and glow. Now Mei has what she needs to act, and Martin’s stack is still whole: the rewrite added context, not everything he knows.',
    },
  },
  hotspots: [],
});
