import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './building-a-growth-plan.meta';

/**
 * Mentoring & Growing People · Building a Growth Plan — 70-20-10 as three floor blocks sized roughly 7:2:1:
 * learning on the job (teal), from others (yellow) and formal learning (pink). Tomasz's goal rises behind them, small
 * steps fill each block, and at the end one step is done, a new one arrives and check-ins mark the reviews.
 */

const PERSON: Vec3 = [0.45, 1.5, 0.45];
const STEP: Vec3 = [0.45, 0.45, 0.45];
const DEPTH = 2.2;
const BASE_H = 0.14;
const HIDDEN_Y = -0.6;

/** The three blocks, left to right, with their width on the floor (about 7:2:1). */
const BLOCKS = [
  { id: 'on-the-job', x: -1.5, width: 4.9, color: palette.teal },
  { id: 'from-others', x: 2.15, width: 1.8, color: palette.yellow },
  { id: 'formal', x: 3.75, width: 0.9, color: palette.pink },
] as const;

const ON_TOP = BASE_H + STEP[1] / 2;

/** The small steps in each block: four on the job, two from others and one formal. */
const STEPS: { id: string; position: Vec3; color: string }[] = [
  { id: 'rota', position: [-3.2, ON_TOP, 0], color: palette.violet },
  { id: 'opening', position: [-2.1, ON_TOP, 0], color: palette.violet },
  { id: 'stock', position: [-1.0, ON_TOP, 0], color: palette.violet },
  { id: 'training', position: [0.1, ON_TOP, 0], color: palette.violet },
  { id: 'shadow-rosa', position: [2.15, ON_TOP, -0.45], color: palette.violet },
  { id: 'martin-chats', position: [2.15, ON_TOP, 0.45], color: palette.violet },
  { id: 'course', position: [3.75, ON_TOP, 0], color: palette.violet },
];

const TOMASZ: Vec3 = [-0.6, 0.75, -2.4];
const GOAL_SHOWN: Vec3 = [0.6, 0.6, -2.4];
const GOAL_HIDDEN: Vec3 = [0.6, -1, -2.4];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const goal = stepId !== null && stepId !== 'the-70-20-10-model';
  const filled = stepId === 'small-specific-next-steps' || stepId === 'reviewing-the-plan';
  const reviewing = stepId === 'reviewing-the-plan';

  return (
    <>
      <Lights />
      <Floor size={13} />

      {/* The three blocks of 70-20-10 */}
      {BLOCKS.map((block) => (
        <Block
          key={block.id}
          position={[block.x, BASE_H / 2, 0]}
          size={[block.width, BASE_H, DEPTH]}
          color={block.color}
          highlighted={highlight.has('blocks')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Tomasz, and the goal that's his */}
      <Block
        position={TOMASZ}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('tomasz')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={goal ? GOAL_SHOWN : GOAL_HIDDEN}
        size={[0.8, 1.2, 0.8]}
        color={palette.orange}
        highlighted={goal && highlight.has('goal')}
        reducedMotion={reducedMotion}
      />

      {/* Small, specific steps in each block. In the review, the first is done: it sinks and dims. */}
      {STEPS.map((step, i) => {
        const done = reviewing && i === 0;
        const [x, y, z] = step.position;
        return (
          <Block
            key={step.id}
            position={[x, !filled ? HIDDEN_Y : done ? BASE_H : y, z]}
            size={STEP}
            color={step.color}
            opacity={done ? 0.35 : 1}
            highlighted={filled && highlight.has('steps')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* A new step added at the review */}
      <Block
        position={[-3.2, reviewing ? ON_TOP : HIDDEN_Y, 0.7]}
        size={STEP}
        color={palette.violet}
        highlighted={reviewing && highlight.has('review')}
        reducedMotion={reducedMotion}
      />

      {/* Check-ins: reviews in your 1:1s */}
      {[-1.2, 0.2].map((x) => (
        <Block
          key={`check-in-${x}`}
          position={[x, reviewing ? 0.15 : HIDDEN_Y, 1.7]}
          size={[0.3, 0.3, 0.3]}
          color={palette.orange}
          highlighted={reviewing && highlight.has('review')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
