import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kafka · Schemas & Serialisation — Scene data (no Three.js): per-Step camera
 * and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Café orders serialised against a schema registry on their way from the till to the kitchen',
  fallback: {
    image: '/scenes/kafka-schemas-and-serialisation.svg',
    alt: 'The till, on the left, serialises an order and sends it to a Kafka topic in the middle; the kitchen, on the right, deserialises it. Above them, a schema registry holds two versions of the OrderPlaced schema: id 1, and id 2, which adds takeaway with a default. Dashed arrows show the till asking the registry for an id and the kitchen fetching a schema by id. Below, two records are drawn as bytes. A JSON record is 143 bytes of text with every field name. An Avro record is 50 bytes: a magic byte 00, a 4-byte schema id 0000 0001, then the values with no field names. A note says the registry refused a version 2 with no default for takeaway, because under the BACKWARD rule new readers must be able to read old orders.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.6, -0.8] },
    description: 'An empty floor, waiting for the café.',
  },
  steps: {
    'bytes-on-the-wire': {
      camera: { position: [0, 5, 8], target: [0, 0.4, 0.5] },
      highlight: ['json-records'],
      keyTerm: 'Serialisation',
      description:
        'An orange till on the left, a grey Kafka log in the middle and a teal kitchen on the right. Two long yellow bars lie on the log: orders serialised as JSON text, long because every field name is written out in each one.',
    },
    'schemas-as-a-contract': {
      camera: { position: [0, 5, 8], target: [0, 0.8, 0.5] },
      highlight: ['schema-card'],
      keyTerm: 'Schema',
      description:
        'A white card floats above the log, between the till and the kitchen: the schema, a contract saying what every order looks like. Both sides must agree to it.',
    },
    'schema-registry': {
      camera: { position: [0, 7, 10], target: [0, 0.6, -0.8] },
      highlight: ['registry', 'schema-v1'],
      keyTerm: 'Schema registry',
      description:
        'The two JSON orders still lie on the log. Behind it stands a violet platform, the schema registry. The white schema card now stands on it as version 1, with id 1. Thin grey lines join the registry to the till and to the kitchen.',
    },
    'schema-id-in-the-record': {
      camera: { position: [0, 5, 8], target: [0, 0.4, 0] },
      highlight: ['schema-id-cap'],
      keyTerm: 'Schema id',
      description:
        "The long JSON bars have gone. In their place is a short yellow Avro record, much smaller, with a thin violet cap on its front end: the magic byte and schema id 1. The rest of the record is just the order's values.",
    },
    compatibility: {
      camera: { position: [0.5, 6, 8.5], target: [0.5, 0.8, -1.5] },
      highlight: ['schema-v2', 'rejected-card'],
      keyTerm: 'Compatibility',
      description:
        'On the registry, a second card, version 2, stands beside version 1: it adds takeaway with a default. Off to the right, outside the registry and behind a low grey barrier, is a see-through card: the version 2 with no default, which the registry refused.',
    },
    'evolve-the-order': {
      camera: { position: [0, 7, 10], target: [0, 0.6, -0.8] },
      highlight: ['schema-v2', 'v2-record'],
      keyTerm: 'Schema evolution',
      description:
        "The registry holds versions 1 and 2. On the log sit two short Avro records: Ali's order with a short violet cap (schema id 1) and Bea's takeaway order with a taller pink cap (schema id 2). The kitchen reads both.",
    },
    'tidy-up': {
      camera: { position: [0, 7, 10], target: [0, 0.6, -0.8] },
      keyTerm: 'Clean up',
      description: 'Everything has gone: the café stack and the registry are stopped, and their data is deleted.',
    },
  },
  hotspots: [
    {
      id: 'serialiser',
      label: 'Serialiser',
      explanation:
        'The till turns each order into bytes. An Avro serialiser checks the order against its schema, gets the schema id from the registry, and writes the id in front of the values.',
      position: [-4.5, 1.4, 0.5],
    },
    {
      id: 'schema-id',
      label: 'Schema id in the record',
      explanation:
        'Every Avro record starts with a magic byte, 00, then a 4-byte schema id. The kitchen uses the id to fetch the right schema, so old and new orders can share a topic.',
      position: [-0.6, 1, 0.5],
    },
    {
      id: 'registry',
      label: 'Schema registry',
      explanation:
        'Keeps every version of every schema, filed under a subject such as orders-placed-avro-value. It refuses a new version that breaks its compatibility rule, BACKWARD by default.',
      position: [0, 1.8, -2.5],
    },
  ],
});
