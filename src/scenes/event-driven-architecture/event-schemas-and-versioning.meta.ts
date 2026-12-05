import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Event-Driven Architecture · Event Schemas & Versioning — Scene data (no
 * Three.js): per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'An event changing shape while old stored events and every consumer keep working',
  fallback: {
    image: '/scenes/event-driven-architecture-event-schemas-and-versioning.svg',
    alt: 'Left: without versions. The event store holds old events with a list of item names and new events with item and price pairs. The dashboard reads both, and falls over on an old one. Right: with versions. Old events pass through an upcaster, which turns them into version 2 with an unknown price, so the dashboard reads every event in one shape and stays standing. The stored events themselves never change.',
  },
  initial: {
    camera: { position: [0, 5, 10], target: [0, 1, 0] },
    description:
      'A purple block, the till, stands on the left. In the middle is a grey shelf, the event store, with a row of long yellow events. On the right stand a teal dashboard board and a purple kitchen block.',
  },
  steps: {
    'events-are-a-contract': {
      camera: { position: [2, 4.5, 9], target: [2, 1, 0] },
      highlight: ['stranger'],
      keyTerm: 'Contract',
      description:
        'A see-through grey block appears beside the kitchen and dashboard: a consumer from another team that the till has never heard of. Every one of them relies on the events keeping their shape.',
    },
    'a-breaking-change': {
      camera: { position: [1, 4, 8], target: [1, 0.8, 0] },
      highlight: ['new-events', 'dashboard'],
      keyTerm: 'Breaking change',
      description:
        'New events join the shelf, each made of two orange halves: an item and its price. The old long yellow events are still there. The dashboard has fallen flat on the floor, trying to split an old event into two.',
    },
    'safe-and-breaking-changes': {
      camera: { position: [0, 4.5, 8], target: [0, 1, 0] },
      highlight: ['extra'],
      keyTerm: 'Tolerant reader',
      description:
        'A small pink block, a new extra field, sits on top of one new event. The kitchen simply ignores it: adding a field is safe for a tolerant reader.',
    },
    'versions-and-upcasters': {
      camera: { position: [-1, 4.5, 8], target: [0, 1, 0] },
      highlight: ['upcaster'],
      keyTerm: 'Upcaster',
      description:
        'A pink gate, the upcaster, stands between the shelf and the consumers. Old yellow events pass through it and come out as two halves, an item and an unknown grey price, the same shape as the new ones.',
    },
    'read-old-and-new': {
      camera: { position: [0, 5.5, 10], target: [1, 1, 0] },
      highlight: ['dashboard', 'upcaster'],
      keyTerm: 'Version number',
      description:
        'The dashboard stands upright again, reading old and new events in one shape. On the shelf, the old yellow events have not changed at all.',
    },
  },
  hotspots: [
    {
      id: 'event-store',
      label: 'Event store',
      explanation: 'Holds old and new events side by side. Stored events are never rewritten.',
      position: [-1, 1, 0],
    },
    {
      id: 'upcaster',
      label: 'Upcaster',
      explanation: 'Turns a version 1 event into version 2 as it is read, so readers only see the newest shape.',
      position: [0.9, 1.2, 0],
    },
  ],
});
