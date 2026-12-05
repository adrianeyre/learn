import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Redis & Caching · Redis Basics — Scene data (no Three.js): per-Step camera and descriptions, and the static fallback
 * picture. A pink Redis server sits on a slate Docker platform; an orange redis-cli terminal joins it by a cable. A row
 * of pigeonholes on the server fills with yellow key blocks as they are SET, one is replaced, one is DELeted, keys
 * line up in violet families by prefix, and at the end every key disappears when the café is reset.
 */
export default defineSceneMeta({
  title:
    'The Redis server with a row of pigeonholes for keys, and redis-cli connected to it, as keys are set, read, overwritten, deleted, grouped by prefix and cleared',
  fallback: {
    image: '/scenes/redis-and-caching-redis-basics.svg',
    alt: 'A redis-cli terminal on the left, showing the prompt 127.0.0.1:6379>, connected by a line labelled "port 6379, inside Docker" to the Redis server on the right. The server has a row of labelled pigeonholes: menu:item:1:name holding "Espresso", menu:item:2:name holding "Flat white", menu:item:7:name holding "Croissant" and orders:next-id holding "100". A crossed-out empty hole is labelled menu:item:2:price, DEL. Under the commands: SET stores, GET reads, DEL removes and EXISTS counts. The three menu keys are bracketed together as "menu:*".',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
    description: 'An empty platform: Docker, ready to run the café.',
  },
  steps: {
    'start-redis': {
      camera: { position: [1.5, 5.5, 9], target: [1, 0.6, 0] },
      highlight: ['server'],
      keyTerm: 'The Redis server',
      description:
        'A pink block, the Redis server, rises on the Docker platform, with an empty row of pigeonholes along its front. It is listening on port 6379.',
    },
    'connect-with-redis-cli': {
      camera: { position: [-1, 5.5, 9], target: [-1, 0.6, 0] },
      highlight: ['cli', 'cable'],
      keyTerm: 'redis-cli',
      description:
        'An orange terminal, redis-cli, appears beside the server, and a cable joins them. PING goes along the cable and PONG comes back.',
    },
    'keys-and-values': {
      camera: { position: [1.5, 4.5, 7], target: [1.5, 0.6, 0] },
      highlight: ['holes'],
      keyTerm: 'Keys and values',
      description: 'The camera moves in on the pigeonholes. Each has a label, its key, and can hold one value.',
    },
    'set-and-get': {
      camera: { position: [1.5, 4.5, 7], target: [1.5, 0.6, 0] },
      highlight: ['key-name', 'key-price'],
      keyTerm: 'SET and GET',
      description:
        "SET drops two yellow blocks into two pigeonholes: the flat white's name and price. The price block is swapped for a new one when SET runs again: SET overwrites.",
    },
    'del-and-exists': {
      camera: { position: [1.5, 4.5, 7], target: [1.5, 0.6, 0] },
      highlight: ['key-name'],
      keyTerm: 'DEL and EXISTS',
      description: 'DEL lifts the price block out and its hole is empty. EXISTS counts one block left: the name.',
    },
    'naming-keys': {
      camera: { position: [1.5, 5, 8], target: [1.5, 0.6, 0] },
      highlight: ['menu-family'],
      keyTerm: 'Key names',
      description:
        'Three menu keys turn violet and line up together, sharing the prefix menu:. The order number sits apart in its own family, orders:.',
    },
    'one-command-and-reset': {
      camera: { position: [0, 6, 10], target: [0, 0.5, 0] },
      highlight: ['server'],
      keyTerm: 'Starting again',
      description: 'reset.sh empties every pigeonhole. The server keeps running, ready for the next Lesson.',
    },
  },
  hotspots: [],
});
