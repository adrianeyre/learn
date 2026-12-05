import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './persistence-durability.meta';

/**
 * Redis & Caching · Persistence & Durability — a pink Redis server with yellow keys in memory, above a slate disk.
 * A violet snapshot lands on the disk, the newest orange key is lost in a crash and then kept, a backup copy slides
 * away, a teal AOF strip grows, and an orange database rises as the source of truth.
 */

const ORDER = [
  'memory-forgets',
  'rdb-snapshots',
  'what-a-crash-loses',
  'save-and-back-up',
  'append-only-file',
  'turn-on-aof',
  'rdb-or-aof',
  'not-the-only-copy',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const SERVER_X = -1;
const KEY_X = (key: number): number => SERVER_X - 1.2 + key * 0.6;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const server = reached(stepId, 'memory-forgets');
  const snapshot = reached(stepId, 'rdb-snapshots');
  const crashed = stepId === 'what-a-crash-loses';
  const backup = reached(stepId, 'save-and-back-up');
  const aof = reached(stepId, 'append-only-file');
  const aofOn = reached(stepId, 'turn-on-aof');
  const database = reached(stepId, 'not-the-only-copy');

  // The newest key: lost in the crash, then kept by BGSAVE and, later, by the AOF.
  const newest = server && !crashed && backup;
  const aofBlocks = aofOn ? 4 : 3;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Docker: the platform the café runs on */}
      <Block position={[0, 0.05, 0]} size={[9, 0.1, 4]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The disk (the redis-data volume) */}
      <Block
        position={[SERVER_X, server ? 0.3 : HIDDEN_Y, 1.2]}
        size={[4, 0.4, 1.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* The Redis server, and its keys in memory */}
      <Block
        position={[SERVER_X, server ? 1 : HIDDEN_Y, -0.6]}
        size={[3.6, 1.6, 1.6]}
        color={palette.pink}
        highlighted={highlight.has('server')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2, 3].map((key) => (
        <Block
          key={`key-${key}`}
          position={[KEY_X(key), server ? 2 : HIDDEN_Y, -0.6]}
          size={[0.45, 0.4, 0.45]}
          color={palette.yellow}
          highlighted={highlight.has('keys')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[KEY_X(4), newest ? 2 : HIDDEN_Y, -0.6]}
        size={[0.45, 0.4, 0.45]}
        color={palette.orange}
        highlighted={highlight.has('newest')}
        reducedMotion={reducedMotion}
      />

      {/* dump.rdb, the snapshot on the disk */}
      <Block
        position={[SERVER_X - 1.2, snapshot ? 0.7 : HIDDEN_Y, 1.2]}
        size={[1, 0.4, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('snapshot')}
        reducedMotion={reducedMotion}
      />

      {/* The backup, copied somewhere else */}
      <Block
        position={[3, backup ? 0.4 : HIDDEN_Y, 1.4]}
        size={[1, 0.4, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('backup')}
        reducedMotion={reducedMotion}
      />

      {/* The AOF: one teal block for each change written down */}
      {[0, 1, 2, 3].map((line) => (
        <Block
          key={`aof-${line}`}
          position={[SERVER_X + line * 0.45, aof && line < aofBlocks ? 0.6 : HIDDEN_Y, 1.2]}
          size={[0.35, 0.2, 0.8]}
          color={palette.teal}
          highlighted={highlight.has('aof')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The kitchen's database: the source of truth, and the cable to Redis */}
      <Block
        position={[3, database ? 0.9 : HIDDEN_Y, -0.6]}
        size={[1.4, 1.6, 1.4]}
        color={palette.orange}
        highlighted={highlight.has('database')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.55, database ? 0.9 : HIDDEN_Y, -0.6]}
        size={[1.5, 0.08, 0.08]}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
