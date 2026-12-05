import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Difficult Conversations · Preparing for a Hard Conversation — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The ladder of inference as a staircase, which you climb down before talking to Kwame',
  fallback: {
    image: '/scenes/difficult-conversations-preparing-for-a-hard-conversation.svg',
    alt: 'A staircase of seven steps rises from left to right: observable data at the bottom, then selected data, meanings, assumptions, conclusions, beliefs and actions at the top. The bottom step, in teal, holds the facts: Kwame’s app change went live at 6pm on Friday, and weekend orders failed. Near the top, in orange, is the conclusion “he doesn’t care about the weekend”. You, a purple figure, stand back on the bottom step. Beside you are a yellow block, your purpose, and a purple block, your own part: you never agreed a rule about Friday releases. In front of the stairs, Kwame, a grey figure, waits at a quiet table.',
  },
  initial: {
    camera: { position: [0, 5, 12], target: [0, 1.5, 0] },
    description:
      'A staircase of seven steps rises from left to right. The bottom step is teal; the steps turn orange as they climb. You, the purple figure, stand at the foot of the stairs.',
  },
  steps: {
    'the-ladder-of-inference': {
      camera: { position: [1, 5, 12], target: [0.5, 2, 0] },
      highlight: ['you', 'rungs'],
      keyTerm: 'Ladder of inference',
      description:
        'You race up the stairs in seconds. From the facts at the bottom, that Kwame’s change went live at 6pm on Friday and weekend orders failed, you pick some data, add meaning and assumptions, and reach the top: “He doesn’t care about the weekend.”',
    },
    'climbing-back-down': {
      camera: { position: [-2, 3.5, 9], target: [-2.5, 0.8, 0] },
      highlight: ['you', 'facts'],
      keyTerm: 'Back to the facts',
      description:
        'You climb back down to the teal bottom step: only what a camera would have recorded. The change went live on Friday at 6pm, and weekend orders failed. Why it happened is still a question, not an answer.',
    },
    'know-your-purpose': {
      camera: { position: [-2, 3.5, 9], target: [-2.5, 0.8, 0] },
      highlight: ['purpose'],
      keyTerm: 'Your purpose',
      description:
        'A yellow block rises beside you: your purpose. What do you want for Kwame, for yourself and for the café? Weekend orders that work, and Kwame still feeling trusted.',
    },
    'your-own-part': {
      camera: { position: [-2, 3.5, 9], target: [-2.5, 0.8, 0] },
      highlight: ['your-part'],
      keyTerm: 'Your own part',
      description:
        'A purple block joins it: your own part. You never agreed a rule about releasing changes late on a Friday, so part of what happened is yours.',
    },
    'choosing-time-and-place': {
      camera: { position: [-1, 4, 11], target: [-1.5, 0.6, 2] },
      highlight: ['table', 'you'],
      keyTerm: 'Time and place',
      description:
        'You walk to a quiet yellow table in front of the stairs, where Kwame, a grey figure, sits on a café day. Not a message on his home day, and not in the middle of the rush.',
    },
  },
  hotspots: [],
});
