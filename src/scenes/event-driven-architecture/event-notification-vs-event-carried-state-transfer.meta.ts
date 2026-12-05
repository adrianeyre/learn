import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Event-Driven Architecture · Event Notification vs Event-Carried State Transfer — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A thin event that sends subscribers back to the till, and a full event they can act on alone',
  fallback: {
    image: '/scenes/event-driven-architecture-event-notification-vs-event-carried-state-transfer.svg',
    alt: 'Left: event notification. The till sends a tiny event holding only "order 1" to the kitchen, stock and loyalty. Each one draws a line back to the till to ask what was ordered, and the till is crossed out as offline, so all three fail. Right: event-carried state transfer. The till sends a bigger event holding the items, customer and total. The kitchen, stock and loyalty each get a copy and carry on, with no lines back to the till, even though it is offline.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
    description:
      'On the left stands a purple block, the till. On the right, in a row, are three blocks: orange for the kitchen, teal for the stock room and pink for the loyalty scheme.',
  },
  steps: {
    'a-thin-event': {
      camera: { position: [0, 4.5, 8.5], target: [0, 0.8, 0] },
      highlight: ['thin-event'],
      keyTerm: 'Event notification',
      description:
        'A tiny grey block, the OrderPlaced event holding only an order id, travels from the till towards the three subscribers. Thin grey rods then reach from each subscriber back to the till: each one asks for the details.',
    },
    'asking-back': {
      camera: { position: [-3, 4, 7.5], target: [-1, 0.8, 0] },
      highlight: ['ask-back', 'till'],
      keyTerm: 'Runtime coupling',
      description:
        'The till turns grey and sinks: it has gone offline. The three rods reaching back to it glow. The kitchen, stock and loyalty blocks sink too, because none of them can find out what was ordered.',
    },
    'carry-the-state': {
      camera: { position: [3, 4.5, 8], target: [1, 0.8, 0] },
      highlight: ['full-event'],
      keyTerm: 'Event-carried state transfer',
      description:
        'The till is still grey and offline, but now a bigger yellow block travels out, striped with the items, customer and total. A copy lands in front of each subscriber, the rods back to the till are gone, and the kitchen, stock and loyalty blocks rise up again: they can work alone.',
    },
    choosing: {
      camera: { position: [0, 6, 8], target: [0, 0.6, 1] },
      highlight: ['thin-event', 'full-event'],
      keyTerm: 'Contract',
      description:
        'The tiny grey event and the big yellow event sit side by side in front of the till, so you can compare them: one is small and always needs a lookup, the other is bigger, a snapshot of that moment, and a contract its subscribers rely on.',
    },
  },
  hotspots: [
    {
      id: 'thin-event',
      label: 'Thin event',
      explanation: 'OrderPlaced holding only the order id. Every subscriber has to ask the till for the rest.',
      position: [-1.5, 1.2, 1],
    },
    {
      id: 'full-event',
      label: 'Full event',
      explanation: 'OrderPlaced holding the items, customer and total, so nobody has to ask the till anything.',
      position: [1.5, 1.4, 1],
    },
  ],
});
