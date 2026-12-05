import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Redis & Caching · Persistence & Durability — Scene data (no Three.js): per-Step camera and descriptions, and the
 * static fallback picture. A pink Redis server holds a row of yellow keys in memory, above a slate disk. A violet
 * snapshot block lands on the disk, the newest orange key vanishes in a crash, a backup copy slides away, a teal AOF
 * strip grows as changes are written down, and at the end an orange database appears as the source of truth.
 */
export default defineSceneMeta({
  title:
    'The Redis server with its keys in memory above a disk, as an RDB snapshot is saved, a crash loses the newest key, a backup is copied away, the AOF records every change, and a database becomes the source of truth',
  fallback: {
    image: '/scenes/redis-and-caching-persistence-durability.svg',
    alt: 'The Redis server on the left holds keys in memory, including orders:next-id 101. Below it is the disk, /data, with two ways to keep the data. RDB: dump.rdb, a snapshot of everything now and then; a crash loses changes since the last snapshot, up to an hour with the default save rules. AOF: appendonlydir, every change written down as it happens, with appendfsync everysec; a crash loses about a second. An arrow copies dump.rdb out to a backup on another computer. On the right, the kitchen database is labelled "source of truth"; an arrow from it to Redis is labelled "copies": Redis holds copies that can be rebuilt from it.',
  },
  initial: {
    camera: { position: [0, 6, 10], target: [0, 0.6, 0] },
    description: 'An empty platform, ready for the café.',
  },
  steps: {
    'memory-forgets': {
      camera: { position: [-0.5, 5.5, 9], target: [-0.5, 0.8, 0] },
      highlight: ['keys'],
      keyTerm: 'Memory and disk',
      description:
        'A pink Redis server rises with a row of yellow keys on top: its data, in memory. A slate block below it is the disk, still empty.',
    },
    'rdb-snapshots': {
      camera: { position: [-0.5, 4.5, 8], target: [-0.5, 0.5, 0] },
      highlight: ['snapshot'],
      keyTerm: 'RDB snapshot',
      description: 'A violet block, dump.rdb, drops onto the disk: a snapshot of every key at one moment.',
    },
    'what-a-crash-loses': {
      camera: { position: [-0.5, 5, 8], target: [-0.5, 0.8, 0] },
      highlight: ['server'],
      keyTerm: 'A crash',
      description:
        'Redis crashes and starts again from the snapshot. The newest change is missing from the row of keys: it was newer than the snapshot, so it is lost.',
    },
    'save-and-back-up': {
      camera: { position: [0.5, 5.5, 9], target: [0.5, 0.5, 0] },
      highlight: ['snapshot', 'backup'],
      keyTerm: 'Backup',
      description:
        'The orange key is back and stays: BGSAVE took a new snapshot. A copy of the violet snapshot slides away to the right, a backup somewhere else.',
    },
    'append-only-file': {
      camera: { position: [-0.5, 4.5, 8], target: [-0.5, 0.5, 0] },
      highlight: ['aof'],
      keyTerm: 'Append-only file',
      description: 'A strip of teal blocks grows along the disk, one for each change, like lines in a diary.',
    },
    'turn-on-aof': {
      camera: { position: [-0.5, 5, 8], target: [-0.5, 0.8, 0] },
      highlight: ['aof', 'newest'],
      keyTerm: 'AOF on',
      description:
        'Another change is written to the teal strip as it happens, so the orange key survives the next crash.',
    },
    'rdb-or-aof': {
      camera: { position: [-0.5, 4.5, 8], target: [-0.5, 0.5, 0] },
      highlight: ['snapshot', 'aof'],
      keyTerm: 'RDB and AOF',
      description: 'The violet snapshot and the teal strip glow together: many teams keep both.',
    },
    'not-the-only-copy': {
      camera: { position: [1, 6, 11], target: [1, 0.6, 0] },
      highlight: ['database'],
      keyTerm: 'Source of truth',
      description:
        'An orange database, the kitchen, rises on the right and a cable joins it to Redis. It holds the real data; Redis holds copies that can be rebuilt from it.',
    },
  },
  hotspots: [],
});
