import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Event-Driven Architecture · Events, Commands & Messages — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A command addressed to one part, and an event broadcast to whoever cares',
  fallback: {
    image: '/scenes/event-driven-architecture-events-commands-and-messages.svg',
    alt: 'Left: a command. One orange PlaceOrder message travels along a single line to the till, the one part that handles it; a second command, RefundOrder, stops at an empty space because nobody handles it. Right: an event. One yellow OrderPlaced message sits on the bus, and copies go out to the kitchen, the stock room and loyalty, while the till, which published it, does not wait.',
  },
  initial: {
    camera: { position: [0, 6, 9], target: [0.5, 0.5, 0] },
    description:
      'A grey sender block stands on the left. On the right is a column of four parts: purple for the till, pink for the kitchen, teal for the stock room and a dark blue-grey block for loyalty.',
  },
  steps: {
    'messages-in-the-cafe': {
      camera: { position: [-2, 5, 8], target: [-1.5, 0.5, 0] },
      highlight: ['messages'],
      keyTerm: 'Message',
      description:
        'Three small message blocks sit beside the sender: an orange command, a yellow event and a teal question. They all travel between parts, but each kind behaves differently.',
    },
    'commands-ask': {
      camera: { position: [0, 6, 8], target: [0.5, 0.5, -1] },
      highlight: ['command', 'till'],
      keyTerm: 'Command',
      description:
        'One grey line runs from the sender to the purple till, and nowhere else. The orange PlaceOrder command travels along it to the till: one command, exactly one handler.',
    },
    'events-tell': {
      camera: { position: [3, 6, 8], target: [1, 0.5, 0] },
      highlight: ['event', 'copies'],
      keyTerm: 'Event',
      description:
        'The till publishes a yellow OrderPlaced event onto a long yellow bus. Copies go out along short lines to the kitchen, the stock room and loyalty. The till does not wait for any of them.',
    },
    'commands-can-fail': {
      camera: { position: [1, 5, 9], target: [1, 0.5, 2] },
      highlight: ['refused'],
      keyTerm: 'No handler',
      description:
        'A second orange command, RefundOrder, slides towards an empty spot at the end of the column and stops: there is no part there to handle it, so it is refused instead of being lost.',
    },
    'naming-and-choosing': {
      camera: { position: [0, 8, 8], target: [0.5, 0.5, 0] },
      highlight: ['command', 'event'],
      keyTerm: 'Past tense',
      description:
        'Seen from above, both side by side: the orange command on its single line to the till, and the yellow event on the bus with a copy at every subscriber.',
    },
  },
  hotspots: [
    {
      id: 'till',
      label: 'Till',
      explanation: 'The one handler of the PlaceOrder command. Once the order is placed, it publishes OrderPlaced.',
      position: [3, 1.1, -3],
    },
    {
      id: 'bus',
      label: 'Message bus',
      explanation: 'Sends each command to its one handler, and publishes each event to every subscriber.',
      position: [0.5, 0.9, 0],
    },
  ],
});
