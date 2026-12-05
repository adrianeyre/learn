import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kafka · Replication & Fault Tolerance — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Leader and follower replicas on three brokers, and a new leader elected when a broker stops',
  fallback: {
    image: '/scenes/kafka-replication-and-fault-tolerance.svg',
    alt: 'Three Kafka brokers side by side, kafka-1, kafka-2 and kafka-3, each holding one copy of each of the three orders-placed partitions. Leader replicas have a thick solid border and the word "leader"; follower replicas have a dashed border and the word "follower". kafka-1 leads partition 1, kafka-3 leads partition 0, and kafka-2, drawn with a dotted outline and marked "stopped", held the leader of partition 2. A curved arrow shows leadership of partition 2 moving from kafka-2 to kafka-3, labelled "new leader elected from the ISR". A box underneath reads: replication factor 3, min.insync.replicas 2, ISR for every partition is now brokers 3 and 1, so every partition is under-replicated until kafka-2 comes back.',
  },
  initial: {
    camera: { position: [0, 7, 10.5], target: [0, 0.8, 0] },
    description: 'A wide grey platform with three flat violet broker blocks: kafka-1, kafka-2 and kafka-3.',
  },
  steps: {
    'why-copies': {
      camera: { position: [0, 6.5, 10], target: [0, 0.8, 0.5] },
      highlight: ['replica-2-0', 'replica-0-1', 'replica-1-2'],
      keyTerm: 'Replica',
      description:
        'Three flat violet brokers stand in a row. On top of each stands one tall coloured block: a single copy of one partition. Partition 0 (pink) is on kafka-3, partition 1 (yellow) on kafka-1 and partition 2 (teal) on kafka-2. If a broker stops, its partition has no other copy.',
    },
    'leaders-and-followers': {
      camera: { position: [0, 6.5, 10], target: [0, 0.8, 0.8] },
      highlight: ['replica-1-2', 'replica-2-2', 'replica-0-2'],
      keyTerm: 'Leader and followers',
      description:
        'Every broker now holds three blocks on top, in a row from front to back, one for each partition: pink partition 0 at the front, yellow partition 1 in the middle, teal partition 2 at the back. Each partition has one tall block, its leader, and two short blocks, its followers. Kafka-3 leads partition 0, kafka-1 leads partition 1 and kafka-2 leads partition 2. The three teal blocks of partition 2 glow.',
    },
    'in-sync-replicas': {
      camera: { position: [0, 7, 8.5], target: [0, 1, 0.5] },
      highlight: ['isr'],
      keyTerm: 'In-sync replicas (ISR)',
      description:
        'A small white light sits on top of every follower block: each one is fully caught up with its leader, so all three copies of every partition are in sync.',
    },
    'stop-a-broker': {
      camera: { position: [0.5, 6.5, 9.5], target: [0.5, 0.8, 0.5] },
      highlight: ['replica-2-2'],
      keyTerm: 'Failover',
      description:
        'Kafka-2 turns see-through and sinks: it has stopped, and its three copies fade with it. The teal partition 2 block on kafka-3 grows tall and glows: it is the new leader of partition 2. The leaders of partitions 0 and 1 stay where they were.',
    },
    'under-replicated': {
      camera: { position: [0, 7, 9], target: [0, 0.8, 0.5] },
      highlight: ['missing'],
      keyTerm: 'Under-replicated',
      description:
        'Over the faded kafka-2, three orange warning blocks float where its copies should be, one per partition. Every partition now has only two in-sync copies out of three: it is under-replicated, but still has enough copies to keep taking orders.',
    },
    'broker-comes-back': {
      camera: { position: [0, 6.5, 10], target: [0, 0.8, 0.8] },
      highlight: ['broker-2', 'replica-1-2'],
      keyTerm: 'Preferred leader',
      description:
        'Kafka-2 rises back up and turns solid, and the warning blocks disappear: its copies have caught up and every white in-sync light is back. Then the teal partition 2 block on kafka-2 grows tall again: a preferred leader election gave it back its leadership.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 10.5], target: [0, 0.8, 0] },
      keyTerm: 'Tidy up',
      description: 'The cluster has gone. Only the empty platform is left.',
    },
  },
  hotspots: [
    {
      id: 'leader-replica',
      label: 'Leader replica',
      explanation:
        "Each partition has one leader replica. The till writes to it and the kitchen reads from it. The first broker in the partition's Replicas list is its preferred leader.",
      position: [3, 1.9, 1],
    },
    {
      id: 'follower-replica',
      label: 'Follower replica',
      explanation:
        "A follower keeps copying new events from its leader. While it is caught up it is one of the in-sync replicas (ISR), and can take over as leader if the leader's broker stops.",
      position: [-3, 1.4, 1],
    },
    {
      id: 'stopped-broker',
      label: 'Stopped broker',
      explanation:
        'When a broker stops, the controller fences it, drops it from every ISR and elects new leaders for the partitions it led. Its partitions are under-replicated until it comes back and catches up.',
      position: [0, 1.6, -1.6],
    },
  ],
});
