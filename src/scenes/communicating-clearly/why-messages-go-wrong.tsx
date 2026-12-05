import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-messages-go-wrong.meta';

/**
 * Communicating Clearly · Why Messages Go Wrong — the curse of knowledge. Martin stands beside a tall stack of what
 * he knows; only a thin one-line message reaches Mei. A see-through wall rises between them, five empty outlines
 * beside Mei show the gaps, you go and read it from her side, and finally copies of Martin's blocks fill her gaps.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const PIECE: Vec3 = [0.8, 0.4, 0.8];
/** The copies sit just inside Martin's blocks until the rewrite, so they can't be seen. */
const COPY: Vec3 = [0.76, 0.36, 0.76];
const HIDDEN_Y = -1.5;

const MARTIN_X = -3.5;
const MEI_X = 3.5;
const STACK_X = 1.1;

/** What Martin knows, bottom to top: why, what exactly, who, when, what good looks like. */
const KNOWLEDGE = [palette.teal, palette.yellow, palette.pink, palette.orange, palette.violet];

/** Height of the centre of the i-th block in a stack. */
function stackY(i: number): number {
  return PIECE[1] / 2 + i * (PIECE[1] + 0.04);
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const sent = stepId !== null;
  const wall = stepId === 'curse-of-knowledge' || stepId === 'what-gets-left-out' || stepId === 'read-it-as-them';
  const gaps = stepId === 'what-gets-left-out' || stepId === 'read-it-as-them';
  const filled = stepId === 'rewrite-for-a-newcomer';
  const youWithMei = stepId === 'read-it-as-them' || filled;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Martin and Mei */}
      <Block
        position={[MARTIN_X, PERSON[1] / 2, 0]}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('martin')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[MEI_X, PERSON[1] / 2, 0]}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('mei')}
        reducedMotion={reducedMotion}
      />

      {/* You: at the front, then beside Mei to read it as she would */}
      <Block
        position={youWithMei ? [MEI_X + 0.4, PERSON[1] / 2, 1.3] : [0, PERSON[1] / 2, 2.6]}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />

      {/* What Martin knows */}
      {KNOWLEDGE.map((color, i) => (
        <Block
          key={`knowledge-${i}`}
          position={[MARTIN_X - STACK_X, stackY(i), 0]}
          size={PIECE}
          color={color}
          highlighted={highlight.has('knowledge')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The one-line message: from Martin to Mei */}
      <Block
        position={[sent ? MEI_X - 1.1 : MARTIN_X + 1.1, 0.05, 0.9]}
        size={[0.8, 0.1, 0.5]}
        color={palette.violet}
        highlighted={highlight.has('message')}
        reducedMotion={reducedMotion}
      />

      {/* The wall between what the writer knows and what the reader gets */}
      <Block
        position={[0, wall ? 1.2 : HIDDEN_Y, 0]}
        size={[0.12, 2.4, 3.4]}
        color={palette.slate}
        opacity={0.3}
        highlighted={wall && highlight.has('wall')}
        reducedMotion={reducedMotion}
      />

      {/* The gaps beside Mei: see-through outlines of what the message left out */}
      {KNOWLEDGE.map((color, i) => (
        <Block
          key={`gap-${i}`}
          position={[MEI_X + STACK_X, gaps ? stackY(i) : HIDDEN_Y, 0]}
          size={PIECE}
          color={color}
          opacity={0.3}
          highlighted={gaps && highlight.has('gaps')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The rewrite: copies of Martin's blocks move across to fill Mei's gaps */}
      {KNOWLEDGE.map((color, i) => (
        <Block
          key={`filled-${i}`}
          position={filled ? [MEI_X + STACK_X, stackY(i), 0] : [MARTIN_X - STACK_X, stackY(i), 0]}
          size={COPY}
          color={color}
          highlighted={filled && highlight.has('filled')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
