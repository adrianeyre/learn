import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './state-and-reducers.meta';

/**
 * LangGraph · State & Reducers — three nodes in a row in front of one shared board, the state. Each hands in a
 * partial update, and a gate, the reducer, sets it down beside what's there already. Then the board holds a stack of
 * messages, and last, what goes in, what comes out and what stays private.
 */

const HIDDEN_Y = -2;
const BOARD_Z = -1.8;
const ON_BOARD = 0.55;

const NODES = [
  { id: 'add-food', x: -3.4 },
  { id: 'add-drink', x: 0 },
  { id: 'add-up', x: 3.4 },
];

const at = (position: Vec3, show: boolean): Vec3 => (show ? position : [position[0], HIDDEN_Y, position[2]]);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const ordering = stepId === 'state-is-shared' || stepId === 'overwrite-or-combine';
  const combined = stepId === 'overwrite-or-combine';
  const messages = stepId === 'messages-state';
  const inAndOut = stepId === 'input-output-private';

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The nodes */}
      {NODES.map(({ id, x }) => (
        <Block
          key={id}
          position={[x, 0.55, 1.6]}
          size={[1.6, 1.1, 1]}
          color={palette.violet}
          highlighted={highlight.has(id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The arrows between them */}
      {[-1.7, 1.7].map((x) => (
        <Block
          key={`edge-${x}`}
          position={[x, 0.3, 1.6]}
          size={[1.6, 0.1, 0.12]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The state: one board that every node reads and writes */}
      <Block
        position={[0, 0.1, BOARD_Z]}
        size={[9, 0.2, 1.8]}
        color={palette.slate}
        highlighted={highlight.has('board')}
        reducedMotion={reducedMotion}
      />

      {/* The reducer: a gate each update to `items` passes through */}
      <Block
        position={at([0, 0.5, -0.4], combined)}
        size={[4.6, 1, 0.15]}
        color={palette.pink}
        opacity={0.6}
        highlighted={highlight.has('reducer')}
        reducedMotion={reducedMotion}
      />

      {/* The items */}
      <Block
        position={at([-1, ON_BOARD, BOARD_Z], ordering || inAndOut)}
        size={[1.2, 0.6, 1]}
        color={palette.orange}
        highlighted={highlight.has('toastie')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at([0.6, ON_BOARD, BOARD_Z], combined || inAndOut)}
        size={[1.2, 0.6, 1]}
        color={palette.teal}
        highlighted={highlight.has('coffee')}
        reducedMotion={reducedMotion}
      />

      {/* The conversation: a stack of messages, one of them corrected in place */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`message-${i}`}
          position={at([0, 0.38 + i * 0.36, BOARD_Z], messages)}
          size={[2.4, 0.28, 1.2]}
          color={i === 0 ? palette.yellow : palette.teal}
          highlighted={highlight.has('messages')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* What goes in, what comes out, and the private pence */}
      <Block
        position={at([-5.6, 0.3, BOARD_Z], inAndOut)}
        size={[1, 0.3, 1]}
        color={palette.orange}
        highlighted={highlight.has('input')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at([5.6, 0.3, BOARD_Z], inAndOut)}
        size={[1, 0.3, 1]}
        color={palette.teal}
        highlighted={highlight.has('output')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={at([2.4, 0.65, BOARD_Z], inAndOut)}
        size={[1.2, 0.8, 1.2]}
        color={palette.yellow}
        opacity={0.45}
        highlighted={highlight.has('private')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
