import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Event-Driven Architecture · Idempotency, Ordering & Delivery — Scene data (no
 * Three.js): per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A duplicated, out-of-order event arriving at a consumer that handles it safely',
  fallback: {
    image: '/scenes/event-driven-architecture-idempotency-ordering-and-delivery.svg',
    alt: 'Left: unsafe. A belt from the broker carries two copies of the same event, evt-0001, to the kitchen, which makes two lattes. Behind them, a late placed event arrives after ready and turns the screen back to preparing. Right: safe. The kitchen checks its inbox, finds evt-0001 already there, and skips the copy, so only one latte is made. The screen ignores the late placed event and stays on ready.',
  },
  initial: {
    camera: { position: [0, 5, 9], target: [0, 0.6, 0] },
    description:
      'A long grey belt runs from a grey block on the left, the broker, to a purple block on the right, the kitchen. One yellow event block rides along the belt.',
  },
  steps: {
    'delivery-guarantees': {
      camera: { position: [0, 4.5, 8], target: [0, 0.6, 0] },
      highlight: ['ack'],
      keyTerm: 'At-least-once delivery',
      description:
        'The yellow event reaches the kitchen. A small teal block, the acknowledgement, travels back along the far side of the belt to the broker to say the work is done.',
    },
    duplicates: {
      camera: { position: [2, 4, 7], target: [1.5, 0.6, 0] },
      highlight: ['copy', 'lattes'],
      keyTerm: 'Duplicate',
      description:
        'Two identical yellow events ride the belt one behind the other. Beside the kitchen stand two orange cups: one order, two lattes.',
    },
    'idempotent-consumers': {
      camera: { position: [3, 4.5, 6], target: [2.5, 0.6, 0] },
      highlight: ['inbox', 'copy'],
      keyTerm: 'Idempotent consumer',
      description:
        'A teal tray, the inbox, sits beside the kitchen holding one yellow id chip. The second copy of the event is pushed off the belt to the side, and only one orange cup is made.',
    },
    ordering: {
      camera: { position: [1, 5, 7], target: [1.5, 0.6, -0.5] },
      highlight: ['late', 'screen'],
      keyTerm: 'Out of order',
      description:
        'A teal screen board stands behind the kitchen. On the belt, a teal ready event has overtaken a pink placed event, which arrives late.',
    },
    'try-the-fix': {
      camera: { position: [0, 5.5, 9], target: [0.5, 0.6, 0] },
      highlight: ['inbox', 'screen'],
      keyTerm: 'Exactly-once effects',
      description:
        'Everything together: the inbox skips the duplicate, the late pink event is set aside, and the screen keeps a yellow ready bar. One latte stands beside the kitchen.',
    },
  },
  hotspots: [
    {
      id: 'inbox',
      label: 'Inbox',
      explanation: 'Remembers the ids of events the kitchen has handled, so a duplicate is skipped.',
      position: [3.2, 0.6, 1.2],
    },
    {
      id: 'broker',
      label: 'Broker',
      explanation: 'Delivers events at least once. After a crash, it sends an event again.',
      position: [-3.6, 0.8, 0],
    },
  ],
});
