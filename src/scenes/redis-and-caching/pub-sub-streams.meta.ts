import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Redis & Caching · Pub/Sub & Streams — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A violet menu service and a pink Redis sit on a slate Docker platform, with three teal listeners
 * joined to Redis by the orders:ready channel. Messages reach the listeners and are lost when they switch off; a row
 * of stream entries builds up in front of Redis, two orange baristas share them out, and three slate Kafka brokers
 * appear behind for comparison.
 */
export default defineSceneMeta({
  title:
    'The menu service sending "order ready" messages through Redis, by pub/sub to three listeners and into a stream shared by two baristas, with Kafka behind for comparison',
  fallback: {
    image: '/scenes/redis-and-caching-pub-sub-streams.svg',
    alt: 'Top, "Pub/sub: fire and forget": the menu service runs PUBLISH orders:ready "Order 42 is ready"; Redis passes it along the orders:ready channel to three subscribers, the screen, the app and the till. A crossed-out subscriber that was switched off misses it, and nothing is kept. Bottom, "Stream: kept in order": XADD adds entries to orders:events, a row of boxes for orders 42, 44 and 45, each with an ID made from the time. In the baristas consumer group, Sam gets order 42 and acknowledges it with XACK; Alex gets order 44, which stays pending until he does. A note says: like a small Kafka topic, kept in memory.',
  },
  initial: {
    camera: { position: [0, 6.5, 11], target: [0, 0.6, 0] },
    description: 'An empty platform: Docker, ready to run the café.',
  },
  steps: {
    'telling-everyone': {
      camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
      highlight: ['service', 'redis', 'listeners'],
      keyTerm: 'Messaging',
      description:
        'The menu service, Redis in the middle, and three teal listeners on the right: the screen, the app and the till. The menu service only talks to Redis, never to the listeners.',
    },
    'publish-subscribe': {
      camera: { position: [2, 5, 8], target: [2, 0.6, 0] },
      highlight: ['channel', 'messages'],
      keyTerm: 'PUBLISH and SUBSCRIBE',
      description:
        'A message runs along the teal orders:ready channel, and a yellow copy lands on every listener at once.',
    },
    'fire-and-forget': {
      camera: { position: [2, 5, 8], target: [2, 0.6, 0] },
      highlight: ['channel', 'redis'],
      keyTerm: 'Fire and forget',
      description:
        'The listeners switch off and sink out of sight. A message goes along the channel, finds nobody, and is gone: Redis keeps nothing.',
    },
    streams: {
      camera: { position: [0, 4.5, 7.5], target: [0, 0.5, 1] },
      highlight: ['entries'],
      keyTerm: 'Redis Streams',
      description:
        'Three yellow entries line up in front of Redis, one for each order, in the order they arrived. They stay there after they are read.',
    },
    'consumer-groups': {
      camera: { position: [0, 4.5, 7.5], target: [0, 0.5, 1.5] },
      highlight: ['consumers', 'entries'],
      keyTerm: 'Consumer groups',
      description:
        'Two orange baristas, Sam and Alex, stand by the entries. Each takes a different one. Sam acknowledges his, and it turns teal; the one Alex took is still pending.',
    },
    'pubsub-or-streams': {
      camera: { position: [1, 6, 10], target: [1, 0.6, 0.5] },
      highlight: ['channel', 'entries'],
      keyTerm: 'Pub/sub or Streams',
      description:
        'Both at once, as the café does: messages race along the channel to the listeners, while the same orders are kept in the row of stream entries.',
    },
    'streams-and-kafka': {
      camera: { position: [0, 7, 11], target: [0, 0.5, -0.5] },
      highlight: ['kafka', 'entries'],
      keyTerm: 'Streams and Kafka',
      description:
        'Behind Redis, three long slate blocks appear: Kafka brokers, holding a much longer log on disk. The short row of stream entries in front of Redis does the same job on a smaller scale.',
    },
  },
  hotspots: [],
});
