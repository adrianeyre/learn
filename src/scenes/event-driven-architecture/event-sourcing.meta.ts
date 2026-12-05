import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Event-Driven Architecture · Event Sourcing — Scene data (no Three.js): per-Step camera and descriptions,
 * Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: "Ali's loyalty points rebuilt by replaying a stream of stored events",
  fallback: {
    image: '/scenes/event-driven-architecture-event-sourcing.svg',
    alt: "A row of event cards on a long shelf, the event store, oldest on the left: evt-0001 OrderPlaced, £6.00 for Ali; evt-0002 OrderReady; evt-0003 OrderPlaced, £2.00 for Ali; evt-0004 OrderReady; and a new one on the end, evt-0005 GoodwillPointsGiven, 10 points. An arrow labelled replay runs along the shelf into a tally of Ali's points: 12, then 16, then 26. Nothing on the shelf is ever changed; new cards are only added on the right.",
  },
  initial: {
    camera: { position: [0, 5.5, 9], target: [0, 0.6, 0] },
    description:
      'A long grey shelf lies across the floor: the event store. To its right stands a short yellow tower: Ali’s points.',
  },
  steps: {
    'a-forgetful-cafe': {
      camera: { position: [3.5, 4, 7], target: [3.5, 0.6, 0] },
      highlight: ['points'],
      keyTerm: 'State in memory',
      description:
        'The shelf is empty and Ali’s yellow points tower is only one block high. Every time the café runs, the tower starts again from nothing: the points lived in memory and were forgotten.',
    },
    'keep-every-event': {
      camera: { position: [-1, 5, 8], target: [-1, 0.4, 0] },
      highlight: ['store'],
      keyTerm: 'Event store',
      description:
        'Four event blocks now sit on the shelf in a row, oldest on the left: orange for each order placed, teal for each order ready. New events are only ever added on the right.',
    },
    replay: {
      camera: { position: [1.5, 5, 8], target: [1, 0.8, 0] },
      highlight: ['points', 'orders'],
      keyTerm: 'Replay',
      description:
        'The two orange OrderPlaced blocks glow as they are read, left to right, and Ali’s yellow tower grows with each one: three blocks for the first order, one more for the tea. The tower is a result of the events.',
    },
    corrections: {
      camera: { position: [2.5, 4.5, 7.5], target: [1.5, 0.8, 0] },
      highlight: ['goodwill'],
      keyTerm: 'Correcting event',
      description:
        'A pink block, GoodwillPointsGiven, is added to the right-hand end of the shelf. Nothing before it moves. Ali’s tower grows two blocks taller when it is replayed.',
    },
    'when-to-use-it': {
      camera: { position: [-2, 6.5, 9], target: [-1, 0.4, 0] },
      highlight: ['snapshot'],
      keyTerm: 'Snapshot',
      description:
        'The shelf stretches out with many more events. Partway along, a purple marker stands beside it: a snapshot of Ali’s points at that moment, so a replay can start there instead of at the very first event.',
    },
  },
  hotspots: [
    {
      id: 'event-store',
      label: 'Event store',
      explanation: 'Every event, in order. Events are only ever added on the end, never changed or deleted.',
      position: [-1.5, 0.5, 0.6],
    },
    {
      id: 'alis-points',
      label: "Ali's points",
      explanation: 'Not stored anywhere: worked out by replaying Ali’s OrderPlaced and GoodwillPointsGiven events.',
      position: [4, 1.2, 0],
    },
  ],
});
