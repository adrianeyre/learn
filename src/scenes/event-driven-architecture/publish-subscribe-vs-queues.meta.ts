import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Event-Driven Architecture · Publish/Subscribe vs Queues — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'One event fanning out to every subscriber, beside a queue of jobs each taken by just one worker',
  fallback: {
    image: '/scenes/event-driven-architecture-publish-subscribe-vs-queues.svg',
    alt: 'Left: publish/subscribe. One OrderPlaced event from the till fans out, and the kitchen, the screen, the stock room and loyalty each get their own copy. Right: a work queue. Six drinks wait in a line, and three baristas, Bea, Sam and Kit, each take the next drink when they are free, so every drink is made by exactly one barista.',
  },
  initial: {
    camera: { position: [0, 8, 11], target: [0, 0.5, 0] },
    description:
      'Two areas side by side. On the left, a purple till and four parts in a column: orange kitchen, purple screen, teal stock room and pink loyalty. On the right, a line of small pink drink blocks leading to teal barista blocks.',
  },
  steps: {
    'who-gets-the-message': {
      camera: { position: [0, 8, 11], target: [0, 0.5, 0] },
      highlight: ['event', 'jobs'],
      keyTerm: 'Everyone or one?',
      description:
        'Both areas at once. On the left, one yellow event waits beside the till. On the right, six pink drinks wait in a line. The question for each: should every receiver get it, or just one?',
    },
    'publish-subscribe': {
      camera: { position: [-4, 6, 8], target: [-3, 0.5, 0] },
      highlight: ['copies'],
      keyTerm: 'Fan-out',
      description:
        'The yellow event fans out: a small yellow copy appears in front of each of the four parts on the left. Every subscriber gets its own copy of the same event.',
    },
    'work-queues': {
      camera: { position: [4, 6, 8], target: [3, 0.5, 0] },
      highlight: ['jobs'],
      keyTerm: 'Competing consumers',
      description:
        'On the right, the pink drinks wait one behind another in a queue. Each one will be taken off the front by exactly one barista, and then it is gone from the queue.',
    },
    'the-morning-rush': {
      camera: { position: [4, 6, 8], target: [3, 0.5, 0] },
      highlight: ['baristas', 'jobs'],
      keyTerm: 'Work queue',
      description:
        'Only one teal barista, Bea, stands at the end of the queue. She has one drink in front of her, and the other five wait in a long line behind it.',
    },
    'more-baristas': {
      camera: { position: [4, 6, 8], target: [3, 0.5, 0] },
      highlight: ['baristas'],
      keyTerm: 'Scaling out',
      description:
        'Two more teal baristas, Sam and Kit, join Bea. Each one has a drink in front of them, and the queue behind is only three drinks long. No drink is in front of two baristas.',
    },
    'both-together': {
      camera: { position: [0, 9, 10], target: [0, 0.5, 0] },
      highlight: ['kitchen', 'copies'],
      keyTerm: 'Consumer group',
      description:
        'Both areas from above. The kitchen on the left got its own copy of the event, like every subscriber, and a grey line runs from it to the queue on the right, where its drinks are shared between the baristas.',
    },
  },
  hotspots: [
    {
      id: 'subscribers',
      label: 'Subscribers',
      explanation: 'Different parts that each need to know about every order, so each gets its own copy.',
      position: [-1.5, 1.1, 0],
    },
    {
      id: 'queue',
      label: 'Work queue',
      explanation: 'Drinks waiting in line. Each one goes to exactly one barista: whoever is free first.',
      position: [2.5, 0.8, 0],
    },
  ],
});
