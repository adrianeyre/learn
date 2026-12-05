import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kafka · Kafka Connect — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A Kafka Connect worker moving data into and out of Kafka',
  fallback: {
    image: '/scenes/kafka-kafka-connect.svg',
    alt: 'Three columns. On the left are two files: menu.txt at the top and orders.txt at the bottom. In the middle is the Connect worker, holding two connectors, each with one task and a converter: menu-from-file (a source) and orders-to-file (a sink). On the right is the Kafka broker with two topics, menu and orders-placed, and the till writing into orders-placed. A dashed arrow runs from menu.txt through the source connector into the menu topic: data coming into Kafka. A solid arrow runs from orders-placed through the sink connector into orders.txt: data going out of Kafka. A tag on each connector shows its offset: position 47 for the source, and Kafka offsets for the sink. Under Kafka sit the worker’s own topics: connect-configs, connect-offsets and connect-status.',
  },
  initial: {
    camera: { position: [0, 8, 11], target: [0, 0.5, 0] },
    description: 'An empty floor, waiting for the café.',
  },
  steps: {
    'moving-data': {
      camera: { position: [0, 8, 11], target: [0, 0.5, 0] },
      highlight: ['worker'],
      keyTerm: 'Kafka Connect',
      description:
        'On the right, a grey Kafka platform holds the pink orders-placed topic, three long bars for its three partitions, with the yellow till feeding it. In the middle stands a violet block: the Kafka Connect worker. On the left, two see-through pages wait: the menu file at the front and the orders file at the back.',
    },
    'workers-and-plugins': {
      camera: { position: [-1.6, 5.5, 7], target: [-1.6, 0.8, 0] },
      highlight: ['worker', 'plugins'],
      keyTerm: 'Worker',
      description:
        'Close-up of the violet worker. Two small white cubes sit on top of it: the plugins it loaded from plugin.path, one for the FileStreamSink and one for the FileStreamSource connector.',
    },
    'sink-connector': {
      camera: { position: [0, 7, 9], target: [0, 0.5, -1] },
      highlight: ['sink-line', 'orders-file'],
      keyTerm: 'Sink connector',
      description:
        'The orders file at the back left turns solid. A solid line runs along the back from the pink orders-placed partitions, through the worker, into the orders file: the orders-to-file sink connector copying orders out of Kafka.',
    },
    'connectors-and-tasks': {
      camera: { position: [0.5, 5.5, 5.5], target: [0, 0.6, -1.3] },
      highlight: ['sink-task'],
      keyTerm: 'Task',
      description:
        'An orange cube on top of the worker, above the orders line, is task 0 of the orders-to-file connector. Three thin lines join it to the three pink partitions: the one task reads all three.',
    },
    converters: {
      camera: { position: [1.5, 5, 6.5], target: [-0.6, 0.8, 0] },
      highlight: ['converters'],
      keyTerm: 'Converter',
      description:
        "A thin white panel glows on the worker's Kafka-facing side, where the orders line enters it: the converter, turning Kafka's bytes into records. The panel is where every connector's data crosses between Kafka and Connect.",
    },
    'source-connector': {
      camera: { position: [0, 7, 9], target: [0, 0.5, 1] },
      highlight: ['source-line', 'menu-file', 'menu-topic'],
      keyTerm: 'Source connector',
      description:
        'The menu file at the front left turns solid, and three teal bars appear on the Kafka platform: the menu topic. A dashed line runs along the front from the menu file, through the worker and its second converter panel, into the menu topic: the menu-from-file source connector bringing data into Kafka. A second orange task cube sits above this line.',
    },
    'connector-offsets': {
      camera: { position: [0, 8.5, 9], target: [0.5, 0.4, 0.5] },
      highlight: ['offset-tags', 'internal-topics'],
      keyTerm: 'Connector offset',
      description:
        "A small yellow tag sits on each connector's line, showing how far it has got: byte position 47 for the menu file, and a Kafka offset for each orders partition. At the front of the Kafka platform, three slim grey bars glow: the worker's own topics, connect-configs, connect-offsets and connect-status.",
    },
    'ecosystem-and-tidy-up': {
      camera: { position: [-1, 9, 11], target: [-1, 0.4, 0] },
      highlight: ['ecosystem'],
      keyTerm: 'Connector plugin',
      description:
        'Around the left of the worker, three see-through blocks stand for other systems that connector plugins reach: a teal database at the back, an orange cloud-storage bucket at the far left and a violet search engine at the front. When you tidy up, all of it is deleted.',
    },
  },
  hotspots: [
    {
      id: 'connect-worker',
      label: 'Connect worker',
      explanation:
        'The worker runs connectors and their tasks, and offers the REST API on port 8083. Workers with the same group.id form a Connect cluster and share the tasks.',
      position: [-1.6, 1.6, 0],
    },
    {
      id: 'sink-connector',
      label: 'Sink connector: orders-to-file',
      explanation:
        'A sink connector reads a topic and writes to another system. orders-to-file reads orders-placed as the consumer group connect-orders-to-file and adds each order to a file.',
      position: [-3.6, 0.8, -1.3],
    },
    {
      id: 'source-connector',
      label: 'Source connector: menu-from-file',
      explanation:
        'A source connector reads another system and writes into Kafka. menu-from-file turns each new line of the menu file into an event on the menu topic, and saves its byte position in connect-offsets.',
      position: [-3.6, 0.8, 1.3],
    },
  ],
});
