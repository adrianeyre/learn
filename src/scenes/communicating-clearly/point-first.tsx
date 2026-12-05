import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './point-first.meta';

/**
 * Communicating Clearly · Point First — the Pyramid Principle. The message starts as a long queue in the order it
 * was worked out, with the answer at the back. The answer moves to the front, then everything folds into a pyramid:
 * the answer on top, three grouped reasons under it and six blocks of detail at the base. Three SCQA steps lead up
 * to the answer, and finally the camera comes in close to the top.
 */

const HIDDEN_Y = -1.5;
const LAYER = 0.5;

type Group = 'answer' | 'reasons' | 'details';

interface Piece {
  id: string;
  group: Group;
  size: Vec3;
  color: string;
  /** Where it sits in the pyramid. */
  pyramid: Vec3;
  /** Its place in the queue, front (0) to back, in the order it was worked out. */
  queue: number;
}

const DETAIL: Vec3 = [0.8, LAYER, 0.8];
const REASON: Vec3 = [1.8, LAYER, 0.9];
const ANSWER: Vec3 = [1.6, LAYER, 0.9];

const PIECES: Piece[] = [
  ...[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((x, i) => ({
    id: `detail-${i}`,
    group: 'details' as const,
    size: DETAIL,
    color: palette.slate,
    pyramid: [x, LAYER / 2, 0] as Vec3,
    queue: [0, 2, 3, 5, 6, 8][i]!,
  })),
  ...[-2, 0, 2].map((x, i) => ({
    id: `reason-${i}`,
    group: 'reasons' as const,
    size: REASON,
    color: palette.teal,
    pyramid: [x, LAYER * 1.5, 0] as Vec3,
    queue: [1, 4, 7][i]!,
  })),
  { id: 'answer', group: 'answer', size: ANSWER, color: palette.violet, pyramid: [0, LAYER * 2.5, 0], queue: 9 },
];

/** A place in the queue, running from the front (z = 4) away to the back. */
function queuePosition(piece: Piece): Vec3 {
  return [0, piece.size[1] / 2, 4 - piece.queue];
}

/** The SCQA steps, rising up the left side to the answer. */
const SCQA = [
  { id: 'situation', color: palette.yellow, height: 0.5, x: -3.9 },
  { id: 'complication', color: palette.orange, height: 0.9, x: -3.2 },
  { id: 'question', color: palette.pink, height: 1.3, x: -2.5 },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const queued = stepId === null || stepId === 'answer-first';
  const answerFirst = stepId === 'answer-first';
  const scqa = stepId === 'scqa';

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The message: a queue in the order it was worked out, then the pyramid */}
      {PIECES.map((piece) => {
        let position: Vec3 = queued ? queuePosition(piece) : piece.pyramid;
        if (answerFirst && piece.group === 'answer') position = [0, piece.size[1] / 2, 5.2];
        return (
          <Block
            key={piece.id}
            position={position}
            size={piece.size}
            color={piece.color}
            highlighted={highlight.has(piece.group)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* SCQA: Situation, Complication and Question lead up to the Answer */}
      {SCQA.map((step) => (
        <Block
          key={step.id}
          position={[step.x, scqa ? step.height / 2 : HIDDEN_Y, 1.2]}
          size={[0.6, step.height, 0.6]}
          color={step.color}
          highlighted={scqa && highlight.has(step.id)}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
