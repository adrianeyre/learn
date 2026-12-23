import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './checkpoints-and-threads.meta';

/**
 * LangGraph · Checkpoints & Threads — Sam's conversation as a line of checkpoints that grows by one for each step,
 * with Mei's in a line of its own behind it. A slab, the file, slides under both; the latest checkpoint is lifted up
 * to look at; and a wall keeps a secret out.
 */

const HIDDEN_Y = -2;
const SAM_Z = 0.9;
const MEI_Z = -1.4;
const FIRST_X = -4;
const GAP = 1.1;
const SAM_MOST = 8;
const MEI_MOST = 3;

/** How many checkpoints Sam's line holds in each shot. */
const SAM: Record<string, number> = {
  checkpointers: 5,
  threads: 8,
  'which-saver': 8,
  'look-inside': 8,
  'what-not-to-save': 8,
};

const at = (position: Vec3, show: boolean): Vec3 => (show ? position : [position[0], HIDDEN_Y, position[2]]);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const id = stepId ?? '';
  const sam = SAM[id] ?? 1;
  const showMei = sam === SAM_MOST;
  const showFile = id === 'which-saver' || id === 'look-inside' || id === 'what-not-to-save';
  const lifted = id === 'look-inside';
  const showSecret = id === 'what-not-to-save';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The file both threads are saved in */}
      <Block
        position={at([-0.2, 0.05, -0.25], showFile)}
        size={[9.6, 0.1, 4]}
        color={palette.yellow}
        highlighted={highlight.has('file')}
        reducedMotion={reducedMotion}
      />

      {/* Sam's thread */}
      <Block
        position={[-0.15, 0.16, SAM_Z]}
        size={[8.6, 0.08, 0.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: SAM_MOST }, (_, i) => {
        const latest = i === SAM_MOST - 1;
        return (
          <Block
            key={`sam-${i}`}
            position={at([FIRST_X + i * GAP, latest && lifted ? 1.1 : 0.55, SAM_Z], i < sam)}
            size={[0.7, 0.7, 0.7]}
            color={palette.teal}
            highlighted={highlight.has('sam') || (latest && highlight.has('latest'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Mei's thread */}
      <Block
        position={at([-2.9, 0.16, MEI_Z], showMei)}
        size={[3, 0.08, 0.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      {Array.from({ length: MEI_MOST }, (_, i) => (
        <Block
          key={`mei-${i}`}
          position={at([FIRST_X + i * GAP, 0.55, MEI_Z], showMei)}
          size={[0.7, 0.7, 0.7]}
          color={palette.orange}
          highlighted={highlight.has('mei')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A secret, and the wall that keeps it out */}
      <Block
        position={at([0.6, 0.4, 3.6], showSecret)}
        size={[0.8, 0.5, 0.5]}
        color={palette.pink}
        highlighted={highlight.has('secret')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at([0.6, 0.5, 2.5], showSecret)}
        size={[3.4, 1, 0.15]}
        color={palette.slate}
        opacity={0.7}
        highlighted={highlight.has('wall')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
