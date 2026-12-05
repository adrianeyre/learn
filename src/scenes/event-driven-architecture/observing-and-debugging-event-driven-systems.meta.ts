import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Event-Driven Architecture · Observing & Debugging Event-Driven Systems — Scene data (no Three.js): per-Step
 * camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'One order traced through every part of the café, with a failed delivery caught as a dead letter',
  fallback: {
    image: '/scenes/event-driven-architecture-observing-and-debugging-event-driven-systems.svg',
    alt: 'Left: before. The till sends an order event along the bus. The screen, stock and loyalty each get a copy, but the kitchen is broken and its copy falls off the bus and disappears. Right: after. Every event carries a pink correlation tag. The kitchen’s failed copy lands in a dead-letter tray in front of it. After a retry, the kitchen makes the order and an OrderReady event, with the same pink tag and a line back to the order event, goes to the screen.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.6, 0] },
    description:
      'A long grey bar, the event bus, runs across the floor. On the left is the purple till. Behind the bus stand four parts of the café: the orange kitchen, the teal screen, the yellow stock room and the pink loyalty scheme.',
  },
  steps: {
    'a-failure-that-vanishes': {
      camera: { position: [-1, 4.5, 7.5], target: [-1, 0.6, 0] },
      highlight: ['kitchen', 'event'],
      keyTerm: 'Silent failure',
      description:
        'The till puts a yellow OrderPlaced block on the bus. The screen, stock room and loyalty scheme each get a copy. The kitchen has gone grey: it is down, and its copy simply vanishes. Nothing is left to show it ever failed.',
    },
    'correlation-and-causation': {
      camera: { position: [1, 4, 7], target: [0, 0.8, 0] },
      highlight: ['tags', 'link'],
      keyTerm: 'Correlation id',
      description:
        'Every event now wears a small pink tag on top: its correlation id, the same for every event in this order. A thin pink line joins the OrderReady block back to the OrderPlaced block that caused it: the causation id.',
    },
    'dead-letters': {
      camera: { position: [-2.5, 4, 6.5], target: [-1.5, 0.4, 1] },
      highlight: ['tray', 'kitchen'],
      keyTerm: 'Dead letter',
      description:
        'The kitchen is grey again, but this time its failed copy of the order lands in a dark tray in front of it: the dead letters. The event, the part that failed and why are all kept.',
    },
    'trace-and-retry': {
      camera: { position: [0, 4.5, 7.5], target: [-0.5, 0.6, 0] },
      highlight: ['kitchen', 'ready', 'link'],
      keyTerm: 'Retry',
      description:
        'The kitchen is orange again. The block in the tray lifts back into the kitchen, and a new OrderReady block with the same pink tag travels to the screen. The pink line shows it was caused by the order. The tray is empty.',
    },
    'observing-for-real': {
      camera: { position: [3, 4.5, 7], target: [1.5, 0.8, 0] },
      highlight: ['board'],
      keyTerm: 'Metrics and alerts',
      description:
        'A violet board appears on the right with two bars: dead letters, at zero, and how far behind each part is, which is small. Watching these numbers shows a problem before a customer notices.',
    },
  },
  hotspots: [
    {
      id: 'correlation-tag',
      label: 'Correlation tag',
      explanation: 'The correlation id: shared by every event in one order, so you can find them all.',
      position: [-3, 1.2, 0],
    },
    {
      id: 'dead-letter-tray',
      label: 'Dead letters',
      explanation: 'Failed deliveries are kept here, with the part that failed and why, so they can be retried.',
      position: [-1.5, 0.4, 1.6],
    },
  ],
});
