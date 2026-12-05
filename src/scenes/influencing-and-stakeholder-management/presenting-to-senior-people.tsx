import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './presenting-to-senior-people.meta';

/**
 * Influencing & Stakeholder Management · Presenting to Senior People — Minto's pyramid in three floating tiers. A heap
 * of detail lies on the floor by Martin; the answer appears at the top, three reasons beneath it, SCQA steps rise
 * towards the answer, and finally the detail lifts into place under the reasons.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const DETAIL: Vec3 = [0.35, 0.35, 0.35];
const HIDDEN_Y = -0.8;

const ANSWER_Y = 2.8;
const REASON_Y = 1.9;
const DETAIL_Y = 1.15;
const REASON_X = [-1.3, 0, 1.3] as const;

/** The SCQA steps: Situation, Complication, Question, each higher, leading up towards the answer. */
const SCQA_STEPS: readonly { id: string; x: number; height: number }[] = [
  { id: 'situation', x: -3.6, height: 0.8 },
  { id: 'complication', x: -3.0, height: 1.6 },
  { id: 'question', x: -2.4, height: 2.4 },
];

/** Nine pieces of detail: in a heap on the floor at first, then three under each reason. */
const DETAILS: readonly { heap: Vec3; placed: Vec3 }[] = REASON_X.flatMap((rx, r) =>
  [-0.4, 0, 0.4].map((dx, i) => ({
    heap: [-1.6 + i * 0.45 + r * 0.15, DETAIL[1] / 2, 1.4 + r * 0.45] as Vec3,
    placed: [rx + dx, DETAIL_Y, 0] as Vec3,
  })),
);

const STEPS_ORDER = [
  'senior-people-need-the-answer',
  'answer-first',
  'group-your-reasons',
  'scqa',
  'keep-the-detail-ready',
] as const;

function reached(stepId: string | null, step: (typeof STEPS_ORDER)[number]): boolean {
  if (stepId === null) return false;
  const at = STEPS_ORDER.indexOf(stepId as (typeof STEPS_ORDER)[number]);
  return at >= STEPS_ORDER.indexOf(step);
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const answer = reached(stepId, 'answer-first');
  const reasons = reached(stepId, 'group-your-reasons');
  const scqa = reached(stepId, 'scqa');
  const placed = reached(stepId, 'keep-the-detail-ready');

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* Martin, short of time */}
      <Block
        position={[3.3, PERSON[1] / 2, 1]}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('martin')}
        reducedMotion={reducedMotion}
      />

      {/* The answer at the top */}
      <Block
        position={[0, answer ? ANSWER_Y : HIDDEN_Y, 0]}
        size={[1.6, 0.6, 0.8]}
        color={palette.orange}
        highlighted={answer && highlight.has('answer')}
        reducedMotion={reducedMotion}
      />

      {/* Three grouped reasons */}
      {REASON_X.map((x) => (
        <Block
          key={`reason-${x}`}
          position={[x, reasons ? REASON_Y : HIDDEN_Y, 0]}
          size={[1.0, 0.5, 0.8]}
          color={palette.teal}
          highlighted={reasons && highlight.has('reasons')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* SCQA: three rising steps that lead up to the answer */}
      {SCQA_STEPS.map((step) => (
        <Block
          key={step.id}
          position={[step.x, scqa ? step.height / 2 : HIDDEN_Y - step.height / 2, 0]}
          size={[0.5, step.height, 0.8]}
          color={palette.yellow}
          highlighted={scqa && highlight.has('scqa')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The detail: a heap at first, then in place beneath the reasons */}
      {DETAILS.map((detail, i) => (
        <Block
          key={`detail-${i}`}
          position={placed ? detail.placed : detail.heap}
          size={DETAIL}
          color={palette.violet}
          highlighted={(!placed && highlight.has('heap')) || (placed && highlight.has('detail'))}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
