import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kafka · Event Streaming Explained — Scene data (no Three.js): per-Step
 * camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café till calling the kitchen directly, then writing order events into an append-only log that several readers share',
  fallback: {
    image: '/scenes/kafka-event-streaming-explained.svg',
    alt: 'Two halves. On the left, "Request/response": the till sends "one cake, please" to the kitchen with a solid arrow and waits, while a dashed arrow brings back the reply "OK"; a note says the till is stuck waiting. On the right, "Event streaming": the till, labelled producer, writes events with a solid arrow into the end of a long row of boxes labelled "orders-placed log", numbered offset 0 to 7, with an empty box marked "next" at the end. A sign says "append-only: new events go on the end". Below the log, two readers labelled consumer each have a dotted bookmark arrow to the event they have reached: the kitchen at offset 6 and the stock counter at offset 3. The log sits on a broker, labelled Kafka.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
    description: 'An empty floor, ready for the café.',
  },
  steps: {
    'calls-or-events': {
      camera: { position: [-3, 5, 7.5], target: [-3, 0.6, 0] },
      highlight: ['till', 'kitchen', 'call'],
      keyTerm: 'Request/response',
      description:
        'On the left, an orange block, the till, is joined to a teal block, the kitchen, by two thin bars: the request going out and the reply coming back. A small orange block sits on the bars: the till waiting for its answer.',
    },
    events: {
      camera: { position: [-3, 4.5, 7], target: [-3.5, 0.6, 0] },
      highlight: ['event-0'],
      keyTerm: 'Event',
      description:
        'The bars between the till and the kitchen have gone. A small yellow block, an event, appears beside the till: a ticket that says what happened, not what to do.',
    },
    'the-log': {
      camera: { position: [0.5, 6, 9], target: [0.5, 0.5, 0] },
      highlight: ['log'],
      keyTerm: 'Log',
      description:
        'A long violet rail stretches out from the till: the log. Six yellow event blocks sit on it in a row, from the left, numbered by position 0 to 5. New ones only ever land at the right-hand end. Two pink bookmark flags hang above the rail, each marking how far one reader has got.',
    },
    'producers-and-consumers': {
      camera: { position: [0.5, 6, 9], target: [0.5, 0.5, 0.6] },
      highlight: ['till', 'kitchen', 'stock'],
      keyTerm: 'Producer and consumer',
      description:
        'The till at the left end of the rail is the producer: it only writes events onto the end of the log. In front of the rail stand two consumers, the teal kitchen and a pink stock counter, each under its own bookmark. Nothing joins the till to the kitchen any more.',
    },
    kafka: {
      camera: { position: [1, 7, 10], target: [0.5, 0.3, -0.8] },
      highlight: ['broker', 'cluster'],
      keyTerm: 'Distributed log',
      description:
        'A grey platform, a Kafka broker, now holds the log. Behind it stand two more see-through broker platforms: together they make a cluster, so the log can live on more than one computer.',
    },
    'start-the-cafe': {
      camera: { position: [0.5, 6, 9], target: [0.5, 0.5, 0] },
      highlight: ['till', 'kitchen', 'event-8'],
      keyTerm: 'docker compose up',
      description:
        'The café is running. The till keeps adding yellow events to the end of the log, which now holds nine. The kitchen has moved along to the newest event and reads each one as it arrives.',
    },
    'read-the-log': {
      camera: { position: [0, 5.5, 8.5], target: [-0.5, 0.5, 0.4] },
      highlight: ['console', 'event-0', 'event-1', 'event-2'],
      keyTerm: 'Console consumer',
      description:
        'A new pink reader, the console consumer, stands at the start of the log with its bookmark at the first event. The first three events light up as it reads them. They stay on the rail, and the kitchen carries on at the far end.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      keyTerm: 'docker compose down',
      description: 'Everything has gone: the till, the kitchen, the broker and the log. Only the empty floor is left.',
    },
  },
  hotspots: [
    {
      id: 'producer',
      label: 'The till (producer)',
      explanation:
        'A producer writes events to Kafka and moves on. It never waits for the kitchen, and it does not need to know who reads its events.',
      position: [-5, 1.3, 0],
    },
    {
      id: 'log',
      label: 'The log',
      explanation:
        'An append-only list of events. New events only ever go on the end, and each one gets a number, its offset, counting up from 0. Reading an event does not remove it.',
      position: [0.6, 1.1, 0],
    },
    {
      id: 'consumer',
      label: 'The kitchen (consumer)',
      explanation:
        'A consumer reads events at its own pace and remembers how far it has got, like a bookmark. Many consumers can read the same log without getting in each other’s way.',
      position: [2.4, 1.3, 1.8],
    },
  ],
});
