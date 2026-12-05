import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Becoming a Manager · Delegating Well — Scene data (no Three.js):
 * per-Step camera and captions, and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A five-rung ladder of delegation levels, with a task climbing it as trust grows',
  fallback: {
    image: '/scenes/becoming-a-manager-delegating-well.svg',
    alt: 'A ladder with five rungs, numbered 1 at the bottom to 5 at the top: do exactly this, look into it and tell me, recommend and I’ll decide, decide then tell me, and decide and tell me later. A teal block, the stock order, sits on the top rung. A see-through copy on the bottom rung shows where it started. You, a purple figure, stand on the left, and Tomasz, a grey figure, on the right. One small orange check-in block sits beside the top rung, and an arrow up the side reads trust grows: the task climbs the ladder as trust grows.',
  },
  initial: {
    camera: { position: [0, 3, 10], target: [0, 1.8, 0] },
    description:
      'A ladder with five rungs stands in the middle. You, the purple figure, are on the left, holding a teal stock order block and a violet block for your 1:1s. Tomasz, the grey figure, is on the right.',
  },
  steps: {
    'what-to-hand-off': {
      camera: { position: [-2, 2.5, 8], target: [-0.5, 1.2, 0] },
      highlight: ['task'],
      keyTerm: 'Delegate, don’t dump',
      description:
        'The teal stock order leaves your hands and moves onto the bottom rung of the ladder, ready to hand over. The violet 1:1s block stays beside you: that part of the job is yours.',
    },
    'levels-of-delegation': {
      camera: { position: [0, 3, 10], target: [0, 1.8, 0] },
      highlight: ['rungs'],
      keyTerm: 'Levels of delegation',
      description:
        'All five rungs glow. They are the five levels, from do exactly this at the bottom, through look into it, recommend and decide then tell me, to decide and tell me later at the top. The stock order waits on the bottom rung.',
    },
    'choosing-a-level': {
      camera: { position: [2, 3, 9], target: [0.5, 1.6, 0] },
      highlight: ['task', 'tomasz'],
      keyTerm: 'Recommend, and I’ll decide',
      description:
        'The stock order climbs to the third rung, recommend and I’ll decide, and Tomasz glows. He knows the café well but is new to the order, so he drafts it and you decide.',
    },
    'agree-outcome-and-check-ins': {
      camera: { position: [3, 3.5, 9], target: [0.5, 2, 0] },
      highlight: ['check-ins', 'task'],
      keyTerm: 'Check-ins',
      description:
        'Two small orange check-in blocks appear beside the ladder at the third and fourth rungs: the check-ins you agreed in advance. As they go well, the stock order climbs to the fourth rung, decide then tell me.',
    },
    'dont-take-it-back': {
      camera: { position: [0, 4, 11], target: [0, 2, 0] },
      highlight: ['task', 'ghost'],
      keyTerm: 'Don’t take it back',
      description:
        'The stock order reaches the top rung, decide and tell me later, and only one check-in is left. A see-through copy on the bottom rung shows where it would fall back to if you took it back.',
    },
  },
  hotspots: [],
});
