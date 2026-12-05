import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kafka · Managed Kafka in the Cloud — Scene data (no Three.js): per-Step
 * camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Four managed Kafka services side by side, with the café connecting to one',
  fallback: {
    image: '/scenes/kafka-managed-kafka-in-the-cloud.svg',
    alt: 'Four columns, one per service, under a dotted line marking where the provider’s jobs end and yours begin. Confluent Cloud runs the Kora engine, with elastic clusters (eCKU) or Dedicated (CKU), and signs in with an API key. Amazon MSK runs open-source Apache Kafka, as MSK Provisioned (Standard or Express brokers) or MSK Serverless, and signs in with IAM. Azure Event Hubs has a single Kafka endpoint and no Kafka brokers, uses namespaces and event hubs, and signs in with a connection string or Entra ID. Google Cloud Managed Service for Apache Kafka runs open-source Apache Kafka sized by vCPU and memory, and signs in with a service account. Below the line, on your side, the café’s till connects with bootstrap.servers and SASL_SSL, and you own the topics, client settings, schemas, permissions and the bill.',
  },
  initial: {
    camera: { position: [0, 8, 12], target: [0, 0.5, 0] },
    description: 'An empty floor, waiting for a Kafka cluster.',
  },
  steps: {
    'running-kafka-yourself': {
      camera: { position: [0, 6, 8], target: [0, 0.8, -1] },
      highlight: ['self-brokers', 'chores'],
      keyTerm: 'Self-managed',
      description:
        'One grey platform holds three orange brokers in a row, each with a small white card beside it: the chores of disks, patches and upgrades. Everything on it is yours to run.',
    },
    'shared-responsibility': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['wall', 'your-side'],
      keyTerm: 'Shared responsibility',
      description:
        'The platform turns violet: the provider now runs it. A see-through wall stands in front of it. On your side of the wall, at the front, are the pink topics and the yellow till: your data, clients and permissions.',
    },
    'four-services': {
      camera: { position: [0, 9, 13], target: [0, 0.5, -1] },
      highlight: ['confluent', 'msk', 'event-hubs', 'google'],
      keyTerm: 'Managed Kafka',
      description:
        'The one platform becomes four in a row behind the wall, left to right: Confluent Cloud, Amazon MSK, Azure Event Hubs and Google Cloud. Confluent, MSK and Google each carry three broker blocks. Event Hubs carries a single wide teal gate instead.',
    },
    'serverless-vs-provisioned': {
      camera: { position: [0, 9, 13], target: [0, 0.5, -1] },
      highlight: ['serverless'],
      keyTerm: 'Serverless',
      description:
        'On Confluent Cloud and Amazon MSK, see-through blocks stack on top of the brokers and grow taller: serverless capacity rising with traffic. The Google Cloud brokers stay a fixed size: provisioned capacity that you choose.',
    },
    'event-hubs-kafka-endpoint': {
      camera: { position: [1.6, 6, 7], target: [1.6, 0.8, -1.5] },
      highlight: ['event-hubs-gate'],
      keyTerm: 'Kafka-compatible endpoint',
      description:
        'Close-up of the Event Hubs platform. The wide teal gate glows: a Kafka endpoint. Behind it there are no broker blocks, only a flat slab: Azure’s own engine.',
    },
    'signing-in': {
      camera: { position: [0, 8, 11], target: [0, 0.5, -0.5] },
      highlight: ['locks'],
      keyTerm: 'SASL',
      description:
        'A small yellow lock sits at the front of each of the four platforms: every service encrypts the connection with TLS and asks each client to sign in.',
    },
    'point-the-cafe': {
      camera: { position: [-2, 7, 10], target: [-2.5, 0.5, 0] },
      highlight: ['till', 'bootstrap-line'],
      keyTerm: 'bootstrap.servers',
      description:
        'A solid line runs from the yellow till on your side, through the wall and the lock, to the Confluent Cloud platform on the left: the till’s bootstrap.servers address and sign-in settings, pointing it at one service.',
    },
    choosing: {
      camera: { position: [0, 9, 13], target: [0, 0.5, -1] },
      highlight: ['confluent', 'msk', 'event-hubs', 'google'],
      keyTerm: 'Choosing a service',
      description:
        'All four platforms are lit side by side behind the wall, with the till and topics in front: the choice is yours, and your side of the wall stays the same whichever you pick.',
    },
  },
  hotspots: [
    {
      id: 'responsibility-wall',
      label: 'Shared responsibility line',
      explanation:
        'Behind the wall, the provider runs brokers, controllers, disks, patches and upgrades. In front of it, your topics, clients, schemas, permissions, networking and bill are yours.',
      position: [0, 1.8, 0.4],
    },
    {
      id: 'event-hubs-endpoint',
      label: 'Event Hubs Kafka endpoint',
      explanation:
        'Event Hubs speaks the Kafka protocol on port 9093, but there are no Kafka brokers behind it. A namespace is like a cluster, and an event hub is like a topic.',
      position: [1.6, 1.4, -1.5],
    },
    {
      id: 'till-connection',
      label: 'The till’s connection settings',
      explanation:
        'To move the café, change bootstrap.servers to the service’s address and add security.protocol=SASL_SSL plus the sign-in mechanism, such as PLAIN with an API key. Keep keys out of code.',
      position: [-3, 0.9, 2.6],
    },
  ],
});
