import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Difficult Conversations · Why Conversations Get Difficult — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'One hard conversation as three layers: what happened, feelings and identity',
  fallback: {
    image: '/scenes/difficult-conversations-why-conversations-get-difficult.svg',
    alt: 'You, a purple figure, and Rosa, a grey figure, face each other across three coloured layers on the floor. The front orange layer is the what happened conversation, with two blocks for intentions and impact. The middle yellow layer is the feelings conversation. The back teal layer is the identity conversation, where a small block stands for Rosa asking whether she is still respected here. A purple bridge crosses all three layers from you to Rosa: the learning stance, where you come to understand rather than to deliver a message.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.4, 0] },
    description:
      'You, the purple figure, and Rosa, a grey figure, stand facing each other. Between you lie three flat layers: orange at the front, yellow in the middle and teal at the back.',
  },
  steps: {
    'what-makes-it-difficult': {
      camera: { position: [0, 6, 10], target: [0, 0.4, 0] },
      highlight: ['layers'],
      keyTerm: 'Three conversations in one',
      description:
        'All three layers glow. On the surface you are talking about one thing, the new opening checklist. Underneath, Stone, Patton and Heen found, every hard conversation is really three: what happened, how you both feel, and what it says about each of you.',
    },
    'the-what-happened-conversation': {
      camera: { position: [0, 4, 7], target: [0, 0.3, 1.6] },
      highlight: ['what-happened', 'intent', 'impact'],
      keyTerm: 'What happened?',
      description:
        'The orange layer glows. Two blocks rise on it: your intention, a quicker checklist, on your side, and the impact, Rosa feeling left out, on hers. Both are true. The question moves from who is to blame to what each of you contributed.',
    },
    'the-feelings-conversation': {
      camera: { position: [0, 4, 7], target: [0, 0.3, 0] },
      highlight: ['feelings', 'feeling-blocks'],
      keyTerm: 'Feelings',
      description:
        'The yellow layer glows. Two blocks rise on it, one near each of you: Rosa is hurt and you feel defensive. Feelings that aren’t talked about leak into the conversation anyway, through tone and short answers.',
    },
    'the-identity-conversation': {
      camera: { position: [0, 4, 6], target: [0, 0.3, -1.6] },
      highlight: ['identity', 'identity-blocks'],
      keyTerm: 'Identity',
      description:
        'The teal layer at the back glows. Two blocks rise: Rosa’s question, “Am I still respected here?”, and yours, “Am I a fair manager?”. This is what makes the conversation feel so big for both of you.',
    },
    'the-learning-stance': {
      camera: { position: [0, 6, 10], target: [0, 0.4, 0] },
      highlight: ['you', 'bridge'],
      keyTerm: 'The learning stance',
      description:
        'You step forward, and a purple bridge crosses all three layers to Rosa. Instead of delivering a message, you come to learn: what happened for her, how she feels and what matters to her.',
    },
  },
  hotspots: [],
});
