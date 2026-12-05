import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kafka · Brokers & Clusters (KRaft) — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Three Kafka brokers sharing partitions, with KRaft controllers voting on the cluster metadata',
  fallback: {
    image: '/scenes/kafka-brokers-and-clusters.svg',
    alt: 'A Kafka cluster of three nodes side by side: kafka-1, kafka-2 and kafka-3. Each node is both a broker and a KRaft controller. Along the top, the three controllers form the metadata quorum; the controller on kafka-2 is marked "active controller (leader)" and the others "follower", joined by dotted lines that copy every metadata change. Inside each broker sit two of the six table-bookings partitions: kafka-1 holds partitions 2 and 4, kafka-2 holds 0 and 5, and kafka-3 holds 1 and 3. Below, the till has a dashed arrow to kafka-1 labelled "bootstrap: who is in the cluster?", and solid arrows from the till go straight to the brokers that lead the partitions it writes to.',
  },
  initial: {
    camera: { position: [0, 7, 10.5], target: [0, 0.8, 0] },
    description: "A wide grey platform, ready for the café's Kafka cluster.",
  },
  steps: {
    'one-broker': {
      camera: { position: [-2, 5.5, 8.5], target: [-2, 0.9, 0] },
      highlight: ['broker-1'],
      keyTerm: 'Broker',
      description:
        'One violet block stands on the platform: a single Kafka broker. A yellow till in front sends it orders and a teal kitchen reads them. Everything depends on this one block.',
    },
    'start-the-cluster': {
      camera: { position: [0, 6.5, 10], target: [0, 0.9, 0] },
      highlight: ['broker-1', 'broker-2', 'broker-3'],
      keyTerm: 'Cluster',
      description:
        'Two more violet broker blocks appear beside the first, making a row of three: kafka-1, kafka-2 and kafka-3. Together they are one cluster.',
    },
    'bootstrap-servers': {
      camera: { position: [-1, 5.5, 9.5], target: [-1, 0.8, 0.8] },
      highlight: ['bootstrap-line', 'broker-1', 'broker-2', 'broker-3'],
      keyTerm: 'Bootstrap servers',
      description:
        'A yellow line runs from the till to kafka-1 only: its bootstrap server. Kafka-1 answers with the whole cluster, so all three brokers glow.',
    },
    'kraft-controllers': {
      camera: { position: [0, 7.5, 8.5], target: [0, 2, 0] },
      highlight: ['controller-2'],
      keyTerm: 'KRaft controller',
      description:
        'A flat teal slab, a controller, sits on top of every broker, and thin teal bars join the three: the metadata quorum. The slab on kafka-2 is raised higher than the others and glows: it is the active controller, and the other two copy its changes.',
    },
    'spread-partitions': {
      camera: { position: [0, 6, 9], target: [0, 0.8, 0.8] },
      highlight: ['partition-0', 'partition-5'],
      keyTerm: 'Partition',
      description:
        'Six small pink cubes, the table-bookings partitions, appear in front of the brokers: two in front of each one. The two in front of kafka-2, partitions 0 and 5, glow.',
    },
    'orders-on-the-cluster': {
      camera: { position: [0, 6, 10], target: [0, 0.8, 1] },
      highlight: ['order-line-1', 'order-line-3'],
      keyTerm: 'Partition leader',
      description:
        'Three orange cubes, the orders-placed partitions, sit one in front of each broker: each broker leads one. The till has two solid lines, straight to kafka-1 and kafka-3, the leaders of the partitions its orders go to.',
    },
    'lose-a-controller': {
      camera: { position: [0, 7, 9], target: [0, 1.6, 0] },
      highlight: ['controller-1'],
      keyTerm: 'Controller election',
      description:
        'Kafka-2 turns see-through and its controller slab drops away: it has stopped. The controller slab on kafka-1 rises and glows: the two remaining controllers elected it as the new active controller. The till still sends orders to kafka-1 and kafka-3.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 10.5], target: [0, 0.8, 0] },
      keyTerm: 'Tidy up',
      description: 'The cluster has gone. Only the empty platform is left.',
    },
  },
  hotspots: [
    {
      id: 'bootstrap-server',
      label: 'Bootstrap server',
      explanation:
        'The first broker an app connects to. Asking any one broker "who is in this cluster?" returns every broker, so an app only needs one or two bootstrap servers.',
      position: [-3, 2.1, 0.6],
    },
    {
      id: 'active-controller',
      label: 'Active controller',
      explanation:
        'Each node is also a KRaft controller. One controller is active and makes changes to the cluster metadata; the others copy every change and vote, and a majority must agree. There is no ZooKeeper.',
      position: [0, 2.6, 0],
    },
    {
      id: 'partition-leader',
      label: 'Partition leader',
      explanation:
        "A topic's partitions are spread over the brokers. The broker that leads a partition handles every read and write for it, so apps send each event straight to that broker.",
      position: [3, 0.9, 1.6],
    },
  ],
});
