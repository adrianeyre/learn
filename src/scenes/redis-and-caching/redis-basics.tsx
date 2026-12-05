import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './redis-basics.meta';

/**
 * Redis & Caching · Redis Basics — a pink Redis server on a slate Docker platform, with a row of pigeonholes along its
 * front, and an orange redis-cli terminal joined to it by a cable. Yellow key blocks fill the holes as they're SET;
 * one is replaced, one is deleted, menu keys turn violet as a family, and reset.sh empties every hole.
 */

const ORDER = [
  'start-redis',
  'connect-with-redis-cli',
  'keys-and-values',
  'set-and-get',
  'del-and-exists',
  'naming-keys',
  'one-command-and-reset',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const SERVER_X = 1.5;
const HOLE_X = (hole: number): number => SERVER_X - 2 + hole * 0.8;
const HOLE_Z = 1.3;

/** The keys, by pigeonhole: 0 item 1's name, 1 item 2's name, 2 item 2's price, 3 item 7's name, 4 orders:next-id. */
const MENU_HOLES = [0, 1, 3];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const server = reached(stepId, 'start-redis');
  const cli = reached(stepId, 'connect-with-redis-cli');
  const holes = reached(stepId, 'keys-and-values');
  const set = reached(stepId, 'set-and-get');
  const deleted = reached(stepId, 'del-and-exists');
  const named = reached(stepId, 'naming-keys');
  const reset = stepId === 'one-command-and-reset';

  const filled = (hole: number): boolean => {
    if (reset || !set) return false;
    if (hole === 1) return true;
    if (hole === 2) return !deleted;
    return named;
  };

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Docker: the platform the café runs on */}
      <Block position={[0, 0.05, 0]} size={[8, 0.1, 4]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* The Redis server */}
      <Block
        position={[SERVER_X, server ? 0.9 : HIDDEN_Y, -0.3]}
        size={[4.4, 1.6, 2]}
        color={palette.pink}
        highlighted={highlight.has('server')}
        reducedMotion={reducedMotion}
      />

      {/* The pigeonholes, and the keys in them */}
      {[0, 1, 2, 3, 4].map((hole) => (
        <Block
          key={`hole-${hole}`}
          position={[HOLE_X(hole), server ? 0.2 : HIDDEN_Y, HOLE_Z]}
          size={[0.65, 0.2, 0.6]}
          color={palette.slate}
          highlighted={holes && highlight.has('holes')}
          reducedMotion={reducedMotion}
        />
      ))}
      {[0, 1, 2, 3, 4].map((hole) => (
        <Block
          key={`key-${hole}`}
          position={[HOLE_X(hole), filled(hole) ? 0.5 : HIDDEN_Y, HOLE_Z]}
          size={[0.45, 0.4, 0.4]}
          color={named && MENU_HOLES.includes(hole) ? palette.violet : palette.yellow}
          highlighted={
            (hole === 1 && highlight.has('key-name')) ||
            (hole === 2 && highlight.has('key-price')) ||
            (MENU_HOLES.includes(hole) && highlight.has('menu-family'))
          }
          reducedMotion={reducedMotion}
        />
      ))}

      {/* redis-cli, and the cable to the server */}
      <Block
        position={[-3, cli ? 0.6 : HIDDEN_Y, 0]}
        size={[1.2, 1, 0.9]}
        color={palette.orange}
        highlighted={highlight.has('cli')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.6, cli ? 0.3 : HIDDEN_Y, 0]}
        size={[1.6, 0.08, 0.08]}
        color={palette.teal}
        highlighted={highlight.has('cable')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
