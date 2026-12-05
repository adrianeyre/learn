import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Event-Driven Architecture · CQRS — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Commands flowing to a write side and events feeding a separate read model built for queries',
  fallback: {
    image: '/scenes/event-driven-architecture-cqrs.svg',
    alt: 'Left: the write side. An orange PlaceOrder command goes into the till, which adds events to a tall stack, the event store. Right: the read side. A pink projector carries events across to the dashboard, a small board with three bars for orders, takings and items sold. A question from the manager goes to the dashboard only, never to the event store. A dashed line between the two sides is labelled events only.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 1, 0] },
    description:
      'A purple block, the till, stands on the left with a tall grey stack beside it: the event store, holding four thin yellow events. The right side of the floor is empty.',
  },
  steps: {
    'one-model-for-everything': {
      camera: { position: [-2, 4.5, 8], target: [-1.5, 1.2, 0] },
      highlight: ['store'],
      keyTerm: 'Event store',
      description:
        'The grey event store glows. Every yellow event is stacked inside it, oldest at the bottom. To answer a question, something would have to read every one of them, from the bottom up.',
    },
    'commands-and-queries': {
      camera: { position: [0, 6, 10], target: [0, 1, 0] },
      highlight: ['command', 'wall'],
      keyTerm: 'CQRS',
      description:
        'A low grey wall splits the floor in two. On the left, the write side, an orange command block arrives at the purple till. The right side, for queries, waits empty.',
    },
    'the-read-model': {
      camera: { position: [2, 4.5, 8], target: [1.5, 1, 0] },
      highlight: ['projector', 'dashboard'],
      keyTerm: 'Read model',
      description:
        'A teal board, the dashboard, appears on the right with three bars. A pink block, the projector, sits on the wall between the event store and the board, carrying events across.',
    },
    'eventual-consistency': {
      camera: { position: [0, 4.5, 8], target: [0, 1.2, 0] },
      highlight: ['new-event', 'projector'],
      keyTerm: 'Eventual consistency',
      description:
        'A new pink event lands on top of the event store. The dashboard bars have not changed yet: the projector has not carried it across, so the read side is a moment behind.',
    },
    'when-to-use-cqrs': {
      camera: { position: [3, 6, 10], target: [1.5, 1, 0] },
      highlight: ['dashboard', 'second-board'],
      keyTerm: 'Rebuild',
      description:
        'A second teal board appears beside the dashboard, built from the same events. The dashboard bars now include the new event. Read models can be added or rebuilt at any time; the event store never changes.',
    },
  },
  hotspots: [
    {
      id: 'event-store',
      label: 'Event store',
      explanation: 'The write side records every event here. It is the truth, but slow to ask questions of.',
      position: [-1.6, 1.5, 0],
    },
    {
      id: 'dashboard',
      label: 'Dashboard',
      explanation: 'The read model: data shaped for the manager’s questions, built from events by the projector.',
      position: [2.6, 1.2, 0],
    },
  ],
});
