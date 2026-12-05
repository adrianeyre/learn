import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Event-Driven Architecture · Event-Driven Architecture Explained — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A till that calls every part and waits, then a till that announces "order placed" and walks away',
  fallback: {
    image: '/scenes/event-driven-architecture-event-driven-architecture-explained.svg',
    alt: 'Left: direct calls. The till is joined by a line to each of the kitchen, the stock room and loyalty, and waits on each in turn. Loyalty is crossed out as down, so the whole order fails. Right: events. The till drops an OrderPlaced message onto an event bus and turns away. The bus carries a copy to the kitchen, the stock room and loyalty. Loyalty is down, but the kitchen and stock room still get their copies.',
  },
  initial: {
    camera: { position: [0, 6, 9], target: [0, 0.5, 0] },
    description:
      'A large purple block, the till, stands on the left. On the right are three smaller blocks in a column: orange for the kitchen, teal for the stock room and pink for the loyalty scheme.',
  },
  steps: {
    'calling-and-waiting': {
      camera: { position: [-1, 6, 9], target: [0, 0.5, 0] },
      highlight: ['calls'],
      keyTerm: 'Direct call',
      description:
        'A grey line runs from the till straight to each of the three parts. A yellow message block sits at the kitchen: the till has called it and stands still, waiting for an answer before it calls the next one.',
    },
    'get-the-practice-repo': {
      camera: { position: [4, 7, 8], target: [0, 0.5, 0] },
      highlight: ['till'],
      keyTerm: 'Practice Repository',
      description:
        'The whole café from above: the purple till joined by grey lines to the orange kitchen, the teal stock room and the pink loyalty scheme. This is the café you build on your own computer.',
    },
    'one-part-down': {
      camera: { position: [3, 5, 8], target: [1, 0.5, 0] },
      highlight: ['loyalty', 'till'],
      keyTerm: 'Tight coupling',
      description:
        'The loyalty block has turned grey and sunk into the floor: it is down. The yellow message is stuck at it, and the till glows, stuck waiting for an answer. Because the till called loyalty directly, the whole order fails.',
    },
    'announce-what-happened': {
      camera: { position: [0, 6, 9], target: [0, 0.5, 0] },
      highlight: ['bus', 'event'],
      keyTerm: 'Event',
      description:
        'The lines are gone. A long yellow bar, the event bus, now stands between the till and the other parts. The till drops one yellow OrderPlaced block onto the bus and turns back to its queue.',
    },
    'try-the-event-bus': {
      camera: { position: [3, 5, 8], target: [1, 0.5, 0] },
      highlight: ['copies'],
      keyTerm: 'Subscriber',
      description:
        'The bus carries a copy of the OrderPlaced block to each part that subscribed. The kitchen and stock room get theirs. Loyalty is still grey and down, so its copy waits beside it, but the order goes through.',
    },
    'the-trade-offs': {
      camera: { position: [5, 6, 7], target: [1, 0.5, 0] },
      highlight: ['screen'],
      keyTerm: 'Loose coupling',
      description:
        'A new violet block, a screen over the counter, joins the right-hand column and plugs into the bus. Nothing about the till changes. The trade-off: to see the whole flow, you now have to look at every part on the bus.',
    },
  },
  hotspots: [
    {
      id: 'till',
      label: 'Till',
      explanation: 'Takes orders. First it calls every part and waits; after the change it just announces OrderPlaced.',
      position: [-3.5, 1.2, 0],
    },
    {
      id: 'event-bus',
      label: 'Event bus',
      explanation: 'Carries each event to every part that subscribed to it. The till never knows who is listening.',
      position: [0, 1, 0],
    },
  ],
});
