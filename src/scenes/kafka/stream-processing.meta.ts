import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kafka · Stream Processing — Scene data (no Three.js): per-Step camera and
 * descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A stream processing app transforming, counting, windowing and joining events',
  fallback: {
    image: '/scenes/kafka-stream-processing.svg',
    alt: 'Events flow from left to right. On the left, the input topic holds lines such as "coffee tea coffee". They enter a Kafka Streams app, which runs three steps in a row: a stateless step that splits each line into words, a stateful count step, and the output. Below the count step sits the state store, with a dotted arrow down to its changelog topic in Kafka, labelled backup. On the right, the output topic holds the counts as a table: coffee 3, tea 1, cake 1. Underneath, a timeline of temperature readings is cut into three 5-second tumbling windows drawn end to end with solid borders, and two overlapping hopping windows drawn with dashed borders. At the bottom, a stream–table join: each order from the orders stream looks up the customer in a customers table and leaves with their loyalty level attached.',
  },
  initial: {
    camera: { position: [0, 8, 11], target: [0, 0.5, 0] },
    description: 'An empty floor, waiting for events.',
  },
  steps: {
    'what-is-stream-processing': {
      camera: { position: [0, 8, 11], target: [0, 0.5, 0] },
      highlight: ['app'],
      keyTerm: 'Stream processing',
      description:
        'On the left, a grey input topic carries a row of pink events towards the right. In the middle stands a violet platform: the Kafka Streams app. On the right, an empty grey output topic waits for answers.',
    },
    'stateless-transforms': {
      camera: { position: [-1, 6, 7.5], target: [-1, 0.6, 0] },
      highlight: ['stateless-step'],
      keyTerm: 'Stateless',
      description:
        'A thin white panel stands at the front of the app: the stateless step. Each big pink event that passes through it comes out as several smaller pink cubes, one for each word, just as flatMap splits a line into words.',
    },
    counting: {
      camera: { position: [1, 6.5, 8], target: [1, 0.6, 0] },
      highlight: ['count-step', 'state-store', 'results'],
      keyTerm: 'Stateful',
      description:
        'Behind the white panel, an orange block counts the words, and next to it a teal block is the state store, where the counts are kept. Yellow answer cubes now line the output topic, the coffee ones getting taller each time: 1, 2, 3.',
    },
    'kstream-and-ktable': {
      camera: { position: [2, 7, 8], target: [2, 0.5, 0] },
      highlight: ['input-topic', 'results'],
      keyTerm: 'KTable',
      description:
        'The input topic glows: a KStream, where every pink event is a new fact. The output topic glows too, with only the tallest yellow cube left for each word: a KTable, holding the latest count for each key.',
    },
    'state-stores-and-changelogs': {
      camera: { position: [0.5, 7.5, 6], target: [0.5, 0.4, -1.5] },
      highlight: ['state-store', 'changelog', 'repartition'],
      keyTerm: 'Changelog topic',
      description:
        'A grey bar runs back from the teal state store into Kafka: the changelog topic, a copy of every change to the counts. A second, shorter grey bar loops beside the app: the repartition topic, which sends every copy of a word to the same place.',
    },
    windowing: {
      camera: { position: [-2, 7, 9], target: [-2.5, 0.8, 0] },
      highlight: ['tumbling', 'hopping'],
      keyTerm: 'Window',
      description:
        'Above the input topic, see-through yellow boxes cut the stream into slices of time. The lower row sits end to end with no overlap: tumbling windows. The higher row overlaps, each box starting halfway along the last: hopping windows, where an event can be in more than one.',
    },
    'joins-and-other-tools': {
      camera: { position: [-1, 7.5, 9], target: [-1, 0.5, -0.5] },
      highlight: ['customers-table', 'join', 'badges'],
      keyTerm: 'Join',
      description:
        'A flat teal table, the customers KTable, lies behind the stream. Where the pink orders pass it, a white block marks the join, and the orders leave on the output side with a small yellow badge on each one: the customer’s loyalty level.',
    },
    'tidy-up': {
      camera: { position: [0, 8, 11], target: [0, 0.5, 0] },
      keyTerm: 'Clean up',
      description: 'Everything has gone: Kafka and the example apps are stopped and their data deleted.',
    },
  },
  hotspots: [
    {
      id: 'streams-app',
      label: 'Kafka Streams app',
      explanation:
        'A normal Java program using the Kafka Streams library. It reads from topics, runs a chain of steps called a topology, and writes the answers to other topics. Its application id is also its consumer group.',
      position: [0, 1.2, 0],
    },
    {
      id: 'state-store',
      label: 'State store',
      explanation:
        'A small local database inside the app (RocksDB by default) where stateful steps keep what they remember, such as the word counts. Every change is also written to a changelog topic in Kafka.',
      position: [1, 1.2, -1.2],
    },
    {
      id: 'output-table',
      label: 'Output topic as a KTable',
      explanation:
        'The counts are a KTable: the latest value for each key. Writing its changes to a compacted topic lets Kafka keep just the newest count for each word.',
      position: [4.6, 1, 0],
    },
  ],
});
