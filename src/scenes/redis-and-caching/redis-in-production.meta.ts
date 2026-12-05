import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Redis & Caching · Redis in Production — Scene data (no Three.js): per-Step camera and descriptions, and the static
 * fallback picture. A pink primary is joined by two replicas, the primary drops out and a replica takes its place,
 * three small yellow Sentinels appear around them, two more pink primaries form a cluster, a teal cloud platform
 * slides under everything, a slate fence goes round it, and at the end the servers turn violet: Valkey.
 */
export default defineSceneMeta({
  title:
    'A Redis primary with replicas, a failover, Sentinels watching, a cluster of primaries, a managed platform, a private fence, and a swap to Valkey',
  fallback: {
    image: '/scenes/redis-and-caching-redis-in-production.svg',
    alt: 'Three panels. Replication and Sentinel: a primary with two read-only replicas; writes go to the primary, which copies each change to them. Three Sentinels watch; when the primary fails they agree, promote a replica with REPLICAOF NO ONE and tell clients the new address. Cluster: three primaries, each owning a range of the 16,384 hash slots, 0 to 5460, 5461 to 10922 and 10923 to 16383, each with its own replica; {menu} hash tags keep keys in one slot. Managed or your own: the provider runs servers, failover and backups; you own keys, TTLs, memory, security and cost. Underneath: Redis and Valkey take the same commands.',
  },
  initial: {
    camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
    description: 'An empty platform, ready for the café.',
  },
  steps: {
    'one-redis-is-a-risk': {
      camera: { position: [-2, 5, 8], target: [-2, 0.8, 0] },
      highlight: ['primary'],
      keyTerm: 'Single point of failure',
      description:
        'One pink Redis server stands alone on the platform. If it fails, everything that needs it fails too.',
    },
    replication: {
      camera: { position: [-1, 6, 10], target: [-1, 0.6, 0] },
      highlight: ['replicas', 'links'],
      keyTerm: 'Replication',
      description:
        'Two smaller pink replicas rise beside the primary, joined by teal links. Every change flows from the primary along the links to them.',
    },
    'failover-by-hand': {
      camera: { position: [-1, 6, 10], target: [-1, 0.6, 0] },
      highlight: ['promoted'],
      keyTerm: 'Failover',
      description:
        'The primary sinks out of sight. One replica grows to full size and takes its place: it has been promoted with REPLICAOF NO ONE.',
    },
    sentinel: {
      camera: { position: [-1, 6.5, 10], target: [-1, 0.6, 0] },
      highlight: ['sentinels'],
      keyTerm: 'Sentinel',
      description:
        'Three small yellow Sentinels appear around the servers, watching. Together they decide when a primary is down and which replica takes over.',
    },
    cluster: {
      camera: { position: [1, 7, 12], target: [1, 0.6, 0] },
      highlight: ['shards'],
      keyTerm: 'Cluster',
      description:
        'Two more pink primaries rise on the right, each with its own small replica. The data is split between the three primaries by hash slot.',
    },
    'managed-options': {
      camera: { position: [0, 8, 13], target: [0, 0.4, 0] },
      highlight: ['managed'],
      keyTerm: 'Managed service',
      description:
        'A teal platform slides in under all the servers: a managed service, where the provider runs the servers, failover and backups.',
    },
    'run-it-safely': {
      camera: { position: [0, 8, 13], target: [0, 0.4, 0] },
      highlight: ['fence'],
      keyTerm: 'Private and limited',
      description: 'A low slate fence goes up around the platform: Redis is kept private, behind a password and TLS.',
    },
    'redis-or-valkey': {
      camera: { position: [0, 7, 12], target: [0, 0.6, 0] },
      highlight: ['primary-servers'],
      keyTerm: 'Redis or Valkey',
      description:
        'Every server turns from pink to violet: Valkey in place of Redis. Nothing else moves, because the commands are the same.',
    },
  },
  hotspots: [],
});
