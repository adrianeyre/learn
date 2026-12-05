import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kafka · Consumers & Consumer Groups — Scene data (no Three.js): per-Step
 * camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Kitchen consumers in a group sharing the three partitions of the orders topic, and a loyalty group reading the same orders',
  fallback: {
    image: '/scenes/kafka-consumers-and-consumer-groups.svg',
    alt: 'On the left, the orders-placed topic with three partitions, each a row of records with a bookmark marking the kitchen group\'s committed offset. In the middle, the kitchen consumer group has two consumers: kitchen 1 reads partitions 0 and 1, and kitchen 2 reads partition 2, shown by solid arrows. Two more kitchens are drawn with dashed outlines and labelled "left: rebalance", because they left the group and their partitions were shared out again. On the right, a separate loyalty group with one consumer reads all three partitions, shown by a dotted arrow from the whole topic, and keeps its own bookmarks.',
  },
  initial: {
    camera: { position: [0, 7.5, 10], target: [0, 0.5, 0] },
    description:
      'The orders-placed topic on the left: three partition lanes, one behind the other. The right-hand side, where the consumers will stand, is empty.',
  },
  steps: {
    'start-the-cafe': {
      camera: { position: [0, 7, 9.5], target: [0, 0.5, 0] },
      highlight: ['kitchen-1'],
      keyTerm: 'Consumer',
      description:
        'Records sit in partition 0 (the back lane) and partition 2 (the front lane); partition 1, in the middle, is empty. To the right stands one tall pink block, the kitchen consumer, as wide as all three lanes, with a thin line from the end of each lane to it: it polls all three partitions.',
    },
    'committed-offsets': {
      camera: { position: [-1, 5.5, 7.5], target: [-1.5, 0.5, 0] },
      highlight: ['bookmarks'],
      keyTerm: 'Committed offset',
      description:
        "A tall white bookmark stands just after the last record in partitions 0 and 2: the kitchen group's committed offsets. There is nothing waiting after either bookmark, so the lag is 0. The empty middle lane has no bookmark.",
    },
    'kitchen-closes': {
      camera: { position: [-1, 6, 8.5], target: [-1, 0.5, 0] },
      highlight: ['waiting'],
      keyTerm: 'Lag',
      description:
        'The kitchen consumer has gone. The bookmarks stay where they were, and new see-through records pile up after them: four in partition 0 and two in partition 2. That pile is the lag. When the kitchen comes back, it starts reading at the bookmarks.',
    },
    'scale-the-kitchen': {
      camera: { position: [1, 7, 9.5], target: [0.5, 0.5, 0] },
      highlight: ['kitchen-1', 'kitchen-2', 'kitchen-3'],
      keyTerm: 'Consumer group',
      description:
        'Three pink kitchen consumers now stand in a column on the right, one opposite each lane, on a shared violet base: the kitchen group. Each has one line, from its own partition. The one opposite the empty middle lane has nothing to read.',
    },
    rebalance: {
      camera: { position: [1, 7, 9.5], target: [0.5, 0.5, 0] },
      highlight: ['kitchen-1', 'kitchen-2'],
      keyTerm: 'Rebalance',
      description:
        'After a fourth kitchen joined and sat idle, two kitchens left. Two remain: a long consumer opposite partitions 0 and 1 reads both, and a short one opposite partition 2 reads that. Kafka shared the partitions out again: a rebalance.',
    },
    'second-group': {
      camera: { position: [2, 7.5, 10], target: [1.5, 0.6, 0] },
      highlight: ['loyalty'],
      keyTerm: 'Independent groups',
      description:
        'A teal loyalty consumer stands on its own base at the far right: a second group. Raised lines run over the kitchens from every lane to it, so it reads all the same records. A small teal bookmark of its own sits part-way along partition 2.',
    },
    'reset-offsets': {
      camera: { position: [0, 6.5, 9], target: [-0.5, 0.5, 0] },
      highlight: ['loyalty-bookmarks'],
      keyTerm: 'Reset offsets',
      description:
        "The loyalty group's small teal bookmarks jump back to the very start of every lane, offset 0. The kitchen's tall white bookmarks stay where they were.",
    },
    'tidy-up': {
      camera: { position: [0, 7.5, 10], target: [0, 0.5, 0] },
      keyTerm: 'Tidy up',
      description: 'The café has stopped and its data is deleted. Only the empty floor is left.',
    },
  },
  hotspots: [
    {
      id: 'bookmark',
      label: 'Committed offset (bookmark)',
      explanation:
        'Each group saves its place in each partition in Kafka every few seconds. A consumer that starts, or takes over a partition after a rebalance, carries on from there.',
      position: [-1.1, 1.2, -1.6],
    },
    {
      id: 'kitchen-group',
      label: 'The kitchen consumer group',
      explanation:
        'Within one group, each partition is read by exactly one consumer. More consumers share the work, up to one per partition; any extra consumers sit idle.',
      position: [2, 1.6, 0],
    },
    {
      id: 'loyalty-group',
      label: 'The loyalty group',
      explanation:
        'A second group gets its own copy of every record and keeps its own bookmarks, so it never takes orders away from the kitchen. auto.offset.reset decides where a brand-new group starts.',
      position: [4.6, 1.8, 0],
    },
  ],
});
