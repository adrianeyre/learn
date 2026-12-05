import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kafka · Topics, Partitions & Offsets — Scene data (no Three.js): per-Step
 * camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The orders-placed topic split into three partitions, each an ordered log of numbered events, and a second topic for table bookings',
  fallback: {
    image: '/scenes/kafka-topics-partitions-and-offsets.svg',
    alt: 'A large box labelled "Topic: orders-placed" holds three rows, labelled partition 0, partition 1 and partition 2. Each row is a line of boxes numbered from offset 0. Partition 0 holds offsets 0 to 6 with keys Bea, Eli and Dee, partition 1 is empty, and partition 2 holds offsets 0 to 4 with keys Ali and Cam. A dashed box at the end of each row is marked "next", the end offset. A dotted arrow from a reader points at partition 2, offset 2, labelled "read from partition 2, offset 2". The two oldest boxes of partitions 0 and 2 are drawn faded and crossed out, labelled "deleted after retention (7 days)". Below, a smaller box labelled "Topic: table-bookings" holds two rows: partition 0 holds Ali at offset 0 and Ali at offset 1, and partition 1 holds Dee at offset 0. A note says "same key, same partition".',
  },
  initial: {
    camera: { position: [0, 7.5, 9.5], target: [0, 0.4, 0] },
    description: 'An empty floor, ready for the café’s topics.',
  },
  steps: {
    'describe-the-topic': {
      camera: { position: [0, 7, 8.5], target: [0, 0.4, 0.4] },
      highlight: ['orders-topic'],
      keyTerm: 'Topic',
      description:
        'A wide violet platform, the orders-placed topic, holds three long rows side by side, one behind the other. The front row has seven yellow event blocks, the middle row has none, and the back row has five.',
    },
    partitions: {
      camera: { position: [-1, 6, 8], target: [0, 0.4, 0.4] },
      highlight: ['partition-0', 'partition-1', 'partition-2'],
      keyTerm: 'Partition',
      description:
        'The three rows light up: they are the three partitions. Each row is its own log and fills up from its own left-hand end, so every row has its own first slot.',
    },
    offsets: {
      camera: { position: [1.5, 5.5, 7.5], target: [1, 0.4, 0.4] },
      highlight: ['end-0', 'end-1', 'end-2'],
      keyTerm: 'Offset',
      description:
        'A thin pink marker stands just after the last event in each row: the end offset, where the next event will go. In the empty middle row the marker sits right at the start, at offset 0.',
    },
    'read-a-partition': {
      camera: { position: [-0.5, 5, 7], target: [-1, 0.4, -0.2] },
      highlight: ['reader', 'p2-2', 'p2-3', 'p2-4'],
      keyTerm: 'Read from an offset',
      description:
        'A teal reader stands beside the back row, partition 2, level with its third event. That event and the two after it light up as the reader reads them. The first two events in the row are still there, unread.',
    },
    'create-a-topic': {
      camera: { position: [0, 8, 9], target: [0, 0.3, -1.6] },
      highlight: ['bookings-topic'],
      keyTerm: 'Create a topic',
      description:
        'Behind the orders topic, a second, smaller violet platform appears: the table-bookings topic. It has two empty rows, its two partitions.',
    },
    keys: {
      camera: { position: [0, 7, 7], target: [-1.5, 0.3, -2.6] },
      highlight: ['booking-ali-0', 'booking-ali-1', 'booking-dee-0'],
      keyTerm: 'Key',
      description:
        'Three bookings land on the table-bookings topic. Both orange blocks, Ali’s bookings, go into the front row, one after the other. The single teal block, Dee’s booking, goes into the back row. The same key always lands in the same row.',
    },
    retention: {
      camera: { position: [0, 7, 8.5], target: [0, 0.4, 0.4] },
      highlight: ['retention'],
      keyTerm: 'Retention',
      description:
        'Back on the orders topic, the two oldest events at the left of each filled row turn see-through: they have passed their retention time and are deleted. A thin grey wall just after them marks the retention limit. The remaining events keep their numbers.',
    },
    'tidy-up': {
      camera: { position: [0, 7.5, 9.5], target: [0, 0.4, 0] },
      keyTerm: 'docker compose down',
      description: 'Both topics have gone, with all their events. Only the empty floor is left.',
    },
  },
  hotspots: [
    {
      id: 'partition',
      label: 'A partition',
      explanation:
        'One append-only log inside a topic. Kafka keeps events in order inside each partition, but not across the whole topic.',
      position: [-4.3, 1, 1.6],
    },
    {
      id: 'end-offset',
      label: 'End offset',
      explanation:
        'The offset the next event in this partition will get. kafka-get-offsets.sh shows it as topic:partition:offset. Offsets are never reused.',
      position: [2.2, 1.3, 1.6],
    },
    {
      id: 'key',
      label: 'Keys and partitions',
      explanation:
        'The producer turns each event’s key into a number, a hash, to pick a partition. The same key always picks the same partition, so one customer’s events stay in order.',
      position: [-2.4, 1, -2.4],
    },
  ],
});
