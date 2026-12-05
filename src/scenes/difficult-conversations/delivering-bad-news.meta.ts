import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Difficult Conversations · Delivering Bad News — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'SPIKES as six stepping stones you walk along with Tomasz',
  fallback: {
    image: '/scenes/difficult-conversations-delivering-bad-news.svg',
    alt: 'A path of six stepping stones runs from left to right, labelled S for setting, P for perception, I for invitation, K for knowledge, E for emotions and S for strategy and summary. You, a purple figure, and Tomasz, a grey figure, walk along the path together. At the start, Martin, another grey figure, stands off to one side: he has decided not to create the supervisor role this year. At the E stone a pink block stands for Tomasz’s disappointment, given room before any plans. At the last stone a yellow block stands for the next steps you agree together.',
  },
  initial: {
    camera: { position: [0, 6, 11], target: [0, 0.4, 0] },
    description:
      'A path of six stepping stones runs from left to right. You, the purple figure, and Tomasz, a grey figure, stand at the start. Martin, another grey figure, stands off to one side.',
  },
  steps: {
    'spikes-adapted-for-work': {
      camera: { position: [0, 6, 11], target: [0, 0.4, 0] },
      highlight: ['stones', 'martin'],
      keyTerm: 'SPIKES',
      description:
        'All six stones glow: setting, perception, invitation, knowledge, emotions, and strategy and summary. Martin has decided not to create the supervisor role this year, and you have to tell Tomasz. SPIKES, from Baile, Buckman and colleagues, gives the conversation a path.',
    },
    'set-up-and-find-out-what-they-know': {
      camera: { position: [-2.5, 4, 8], target: [-2.5, 0.6, 0] },
      highlight: ['setting', 'perception', 'you'],
      keyTerm: 'Setting and perception',
      description:
        'You and Tomasz step onto the first two stones. The first S glows: a private space and enough time. Then P: you ask what he already knows or expects before you say anything.',
    },
    'a-warning-shot': {
      camera: { position: [-1, 4, 8], target: [-1, 0.6, 0] },
      highlight: ['invitation', 'you'],
      keyTerm: 'A warning shot',
      description:
        'You move to the I stone and give a warning shot: “I’m afraid I’ve got some disappointing news about the supervisor role.” Tomasz has a moment to get ready.',
    },
    'say-it-plainly': {
      camera: { position: [0.5, 4, 8], target: [0.5, 0.6, 0] },
      highlight: ['knowledge', 'you'],
      keyTerm: 'Say it plainly',
      description:
        'On the K stone you say it plainly, in one or two sentences: Martin isn’t creating the supervisor role this year. No long build-up and no softening that hides the message.',
    },
    'feelings-before-plans': {
      camera: { position: [2, 4, 8], target: [2, 0.6, 0] },
      highlight: ['emotions', 'feeling'],
      keyTerm: 'Feelings before plans',
      description:
        'On the E stone a pink block rises beside Tomasz: his disappointment. You stop and leave space for it, naming what you see, before any talk of plans.',
    },
    'agree-what-happens-next': {
      camera: { position: [3.5, 4, 8], target: [3.5, 0.6, 0] },
      highlight: ['strategy', 'plan'],
      keyTerm: 'Strategy and summary',
      description:
        'On the last stone a yellow block appears: the next steps you agree together, and when you’ll talk again. You sum up what you’ve both said, so nobody leaves unsure.',
    },
  },
  hotspots: [],
});
