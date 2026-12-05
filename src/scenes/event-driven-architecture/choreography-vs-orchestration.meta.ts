import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Event-Driven Architecture · Choreography vs Orchestration (Sagas) — Scene data (no Three.js): per-Step camera
 * and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A checkout run by parts reacting to each other, then by a conductor, with a refund when a step fails',
  fallback: {
    image: '/scenes/event-driven-architecture-choreography-vs-orchestration.svg',
    alt: 'Left: choreography. The till, payments, stock and kitchen stand in a row, and events pass from each one to the next: CheckoutStarted, PaymentTaken, then StockUnavailable, because the croissants are sold out. Payments answers with a refund back to the till. Right: orchestration. A checkout saga stands in the middle like a conductor, with arrows out to payments, stock and kitchen: 1 take payment, 2 reserve stock, and, when stock fails, undo 1 with a refund.',
  },
  initial: {
    camera: { position: [0, 5, 9.5], target: [0, 0.8, 0] },
    description:
      'Four blocks stand in a row: purple for the till, yellow for payments, teal for the stock room and orange for the kitchen.',
  },
  steps: {
    'a-checkout-across-parts': {
      camera: { position: [0, 4.5, 9], target: [0, 0.8, 0] },
      highlight: ['payments', 'stock', 'kitchen'],
      keyTerm: 'Saga',
      description:
        'Payments, the stock room and the kitchen glow: the three steps of the checkout, each in a different part, with no single transaction around them.',
    },
    choreography: {
      camera: { position: [-2, 4.5, 8.5], target: [-0.5, 0.8, 0] },
      highlight: ['events'],
      keyTerm: 'Choreography',
      description:
        'Small pink blocks, the events, sit in the gaps between the parts: one between the till and payments, one between payments and stock, and one between stock and payments again. Each part reacts to the event beside it and passes the next one on. Nobody stands in the middle.',
    },
    orchestration: {
      camera: { position: [0, 6, 8], target: [0, 0.8, 1.2] },
      highlight: ['saga'],
      keyTerm: 'Orchestration',
      description:
        'The pink events are gone. A tall grey block, the checkout saga, rises in front of the row like a conductor, and thin rods reach from it to payments, stock and the kitchen: it sends each one a command, in order.',
    },
    'compensating-actions': {
      camera: { position: [-3, 4, 7.5], target: [-1.5, 0.8, 0.5] },
      highlight: ['refund'],
      keyTerm: 'Compensating action',
      description:
        'The stock room sinks: the croissants are sold out. A small yellow coin travels from payments back to the till, the refund that undoes step 1. The kitchen sinks too, because it is never asked to make the order.',
    },
    choosing: {
      camera: { position: [0, 7, 9], target: [0, 0.6, 0.6] },
      highlight: ['saga', 'events'],
      keyTerm: 'Where the flow lives',
      description:
        'Both styles are shown at once: the pink events between the parts, and the grey saga in front with its rods. In one, the flow is spread across every part; in the other, it lives in one place.',
    },
  },
  hotspots: [
    {
      id: 'events',
      label: 'Events',
      explanation: 'In choreography, each part reacts to the event before it and publishes the next one.',
      position: [-1, 0.6, 0.8],
    },
    {
      id: 'saga',
      label: 'Checkout saga',
      explanation: 'In orchestration, the saga sends each part a command and decides what to undo when a step fails.',
      position: [0, 1.6, 2.6],
    },
  ],
});
