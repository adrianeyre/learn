import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Event-Driven Architecture · EDA on a Real Broker — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'The café’s in-process event bus swapped for Kafka, without any part of the café changing',
  fallback: {
    image: '/scenes/event-driven-architecture-eda-on-a-real-broker.svg',
    alt: 'Left: before. The till, kitchen, screen, stock and loyalty all sit together on one slab, one Python program, joined by a thin event bus. Right: after. The same five coloured blocks, unchanged, each sit on their own small slab, one container each. In the middle stands Kafka, a tall grey block with two topic shelves, cafe.OrderPlaced and cafe.OrderReady, holding order events. The kitchen is greyed out and stopped, and an order waits on its shelf until it comes back.',
  },
  initial: {
    camera: { position: [0, 5.5, 9.5], target: [0, 0.8, 0] },
    description:
      'The five parts of the café, a purple till, orange kitchen, teal screen, yellow stock room and pink loyalty scheme, stand close together on one dark slab: one Python program. A thin grey bar in front of them is the in-process event bus.',
  },
  steps: {
    'why-a-real-broker': {
      camera: { position: [0, 4.5, 8], target: [0, 0.6, 0] },
      highlight: ['slab', 'bus'],
      keyTerm: 'Message broker',
      description:
        'The slab under every part is highlighted: they are all one program, so they stop and start together. The thin bus bar holds events only in memory.',
    },
    'a-bus-with-the-same-shape': {
      camera: { position: [2, 4.5, 8], target: [0, 1, 0] },
      highlight: ['broker', 'parts'],
      keyTerm: 'Same interface',
      description:
        'The thin bus bar is gone. In its place stands a tall grey block, Kafka. The five coloured parts have not moved or changed at all: they still only talk to "the bus".',
    },
    'one-part-per-container': {
      camera: { position: [0, 6, 9], target: [0, 0.8, -0.5] },
      highlight: ['pads', 'topics'],
      keyTerm: 'Consumer group',
      description:
        'The slab splits into five small pads, one under each part: one container each, spread apart. Kafka has two shelves, the topics cafe.OrderPlaced and cafe.OrderReady, with a yellow order event resting on the first.',
    },
    'when-a-part-stops': {
      camera: { position: [-2.5, 4.5, 7.5], target: [-1, 0.8, 0] },
      highlight: ['kitchen', 'waiting'],
      keyTerm: 'Committed offset',
      description:
        'The kitchen turns grey: it is stopped. A new yellow order event waits on the cafe.OrderPlaced shelf instead of being lost. Everyone else carries on.',
    },
    'what-you-have-built': {
      camera: { position: [0, 5, 9], target: [0, 0.8, 0] },
      highlight: ['parts', 'broker'],
      keyTerm: 'Event-driven architecture',
      description:
        'The kitchen is orange again and has caught up: its waiting event is gone, and a teal OrderReady event rests on the second shelf. Five separate parts, one broker, and no part calling another.',
    },
  },
  hotspots: [
    {
      id: 'kafka',
      label: 'Kafka',
      explanation: 'The message broker: it stores every event on disk and delivers it to each consumer group.',
      position: [0, 1.6, 1.2],
    },
    {
      id: 'kitchen-container',
      label: 'Kitchen container',
      explanation: 'The same kitchen code as before, run on its own with python -m cafe serve kitchen.',
      position: [-1.5, 0.8, -1.4],
    },
  ],
});
