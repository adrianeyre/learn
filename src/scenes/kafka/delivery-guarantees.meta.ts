import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kafka · Delivery Guarantees — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Orders lost, duplicated or delivered exactly once on their way from the till to the kitchen',
  fallback: {
    image: '/scenes/kafka-delivery-guarantees.svg',
    alt: 'Three rows, each showing orders travelling from the till, through a Kafka log, to the kitchen. Row 1, at most once: orders 1 and 3 arrive, but order 2 is lost, shown as an empty dashed box. Row 2, at least once: nothing is lost, but order 2 is in the log twice. Row 3, exactly once: orders 1, 2 and 3 each appear once. Notes underneath: acks=all and retries stop losses; idempotence (a producer id and sequence numbers) stops duplicates from retries; commit the offset after the work, not before; transactions and read_committed give exactly once inside Kafka.',
  },
  initial: {
    camera: { position: [0, 8, 10], target: [0, 0.4, 0] },
    description: 'An empty floor, waiting for the café.',
  },
  steps: {
    'what-can-go-wrong': {
      camera: { position: [0, 8, 10], target: [0, 0.4, 0] },
      highlight: ['lost-gap', 'duplicate'],
      keyTerm: 'Delivery guarantee',
      description:
        'Three rows, each with an orange till on the left, a grey Kafka log in the middle and a teal kitchen on the right. Yellow order cubes sit on each log. In the back row, at most once, the second order is missing: only a faint see-through outline marks the gap. In the middle row, at least once, the second order has a copy stacked on top of it. In the front row, exactly once, three orders sit in a neat line.',
    },
    'acks-and-retries': {
      camera: { position: [-1.5, 4.5, 6.5], target: [-1.5, 0.4, 0] },
      highlight: ['ack', 'buffer'],
      keyTerm: 'Acknowledgement',
      description:
        "Close-up of one row. Three orders are already on the Kafka log. Three more wait in a line just in front of the till, kept in its memory while Kafka was away. A thin pink bar runs back from the log to the till: the ack, Kafka's answer that it got an order.",
    },
    idempotence: {
      camera: { position: [0, 4.5, 6], target: [0, 0.5, 0] },
      highlight: ['duplicate-copy', 'sequence-tags'],
      keyTerm: 'Idempotent producer',
      description:
        "Four orders sit on the Kafka log, each with a small white tag on top: its sequence number. Above the last order hovers a see-through copy, sent again by a retry. It isn't on the log: Kafka has seen its sequence number before and thrown it away.",
    },
    'consumer-commits': {
      camera: { position: [1.5, 4.5, 6.5], target: [1.5, 0.4, 0] },
      highlight: ['committed-offset', 're-read'],
      keyTerm: 'Committed offset',
      description:
        "Six orders on the Kafka log, and the teal kitchen on the right. A tall thin violet post stands between the third and fourth orders: the kitchen group's committed offset. The three orders after the post glow: if the kitchen crashed now, it would read them again when it restarts.",
    },
    transactions: {
      camera: { position: [0, 4.5, 6], target: [0, 0.4, 0] },
      highlight: ['aborted-order', 'markers'],
      keyTerm: 'Transaction',
      description:
        'The log now holds the paid-orders topic. At offset 0, a see-through order: the aborted coffee. At offset 1, a thin white slab: the abort marker. At offset 2, a solid order: the committed tea, followed by another thin white slab, its commit marker. The kitchen, reading with read_committed, only takes the solid order.',
    },
    'exactly-once': {
      camera: { position: [0, 8, 10], target: [0, 0.4, 0] },
      highlight: ['exactly-once-row', 'outside-kafka'],
      keyTerm: 'Exactly once',
      description:
        "The three rows again. The front row, exactly once, glows: each order once, from till to Kafka to kitchen. Beside its kitchen sits a flat white envelope, an email to the customer. It is outside Kafka, so a Kafka transaction can't take it back.",
    },
    'tidy-up': {
      camera: { position: [0, 8, 10], target: [0, 0.4, 0] },
      keyTerm: 'Clean up',
      description: 'Everything has gone: the café stack is stopped and its data is deleted.',
    },
  },
  hotspots: [
    {
      id: 'acks',
      label: 'Acks and retries',
      explanation:
        'Kafka answers each write with an ack. With acks=all it waits until every in-sync replica has the order. No ack means the producer retries, so a lost order is sent again.',
      position: [-3, 0.9, 0.9],
    },
    {
      id: 'sequence-numbers',
      label: 'Producer id and sequence numbers',
      explanation:
        'An idempotent producer gets a producer id and numbers every message it sends to each partition. Kafka throws away any copy with a number it has already written.',
      position: [-1.6, 1, 0],
    },
    {
      id: 'committed-offset',
      label: 'Committed offset',
      explanation:
        "The group's saved place in the partition. Commit before the work and a crash loses orders (at most once). Commit after the work and a crash repeats them (at least once).",
      position: [0.1, 1.5, 0],
    },
  ],
});
