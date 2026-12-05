import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './handing-over-a-whole-area.meta';

/**
 * Leading Leaders · Handing Over a Whole Area — a pile of tasks beside one outcome, competence and clarity beside
 * Tomasz (leader-leader), the ladder of intent as five rising steps with Tomasz climbing to "I intend to", and three
 * trays for what you still need to hear.
 */

const PERSON: Vec3 = [0.4, 1.3, 0.4];
const HIDDEN_Y = -1.5;

/** The five rungs, left to right, each one step higher. */
const RUNGS = [0, 1, 2, 3, 4].map((i) => ({ id: `rung-${i + 1}`, x: -1 + i * 1.1, height: 0.25 + i * 0.25 }));

/** The pile of tasks on the left. */
const TASKS: [number, number][] = [
  [-5.2, -0.6],
  [-4.6, -0.6],
  [-5.2, 0],
  [-4.6, 0],
  [-5.2, 0.6],
  [-4.6, 0.6],
];

/** What you still need to hear: large, middle and small trays. */
const TRAYS = [
  { id: 'just-do-it', x: -2, width: 2, color: palette.slate },
  { id: 'tell-me-first', x: 0.4, width: 1.4, color: palette.yellow },
  { id: 'straight-away', x: 2.3, width: 0.8, color: palette.pink },
] as const;

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const tasks = stepId === 'tasks-or-outcomes';
  const support = stepId === 'leader-leader';
  const ladder = stepId === 'ladder-of-intent' || stepId === 'making-the-handover';
  const trays = stepId === 'what-you-still-hear' || stepId === 'making-the-handover';
  const handedOver = stepId === 'making-the-handover';
  const fourth = RUNGS[3]!;

  // Tomasz waits beside you, then stands on the fourth rung once the ladder is up.
  const tomasz: Vec3 = ladder ? [fourth.x, fourth.height + PERSON[1] / 2, 0] : [-2.6, PERSON[1] / 2, 0];
  const outcome: Vec3 = handedOver ? [fourth.x + 0.4, fourth.height + 0.25, 0.6] : [-3.6, tasks ? 0.5 : HIDDEN_Y, 0];

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The ladder of intent */}
      {RUNGS.map((rung, i) => (
        <Block
          key={rung.id}
          position={[rung.x, ladder ? rung.height / 2 : HIDDEN_Y, 0]}
          size={[1, rung.height, 1.4]}
          color={i === 3 ? palette.teal : palette.slate}
          highlighted={ladder && highlight.has(rung.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Tasks, and the one outcome */}
      {TASKS.map(([x, z], i) => (
        <Block
          key={`task-${i}`}
          position={[x, tasks ? 0.2 : HIDDEN_Y, z]}
          size={[0.4, 0.4, 0.4]}
          color={palette.slate}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={outcome}
        size={[0.9, 1, 0.9]}
        color={palette.orange}
        highlighted={highlight.has('outcome')}
        reducedMotion={reducedMotion}
      />

      {/* Leader-leader: competence and clarity beside Tomasz */}
      <Block
        position={[-1.9, support ? 0.4 : HIDDEN_Y, 0.9]}
        size={[0.5, 0.8, 0.5]}
        color={palette.teal}
        highlighted={support && highlight.has('competence')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-3.3, support ? 0.4 : HIDDEN_Y, 0.9]}
        size={[0.5, 0.8, 0.5]}
        color={palette.yellow}
        highlighted={support && highlight.has('clarity')}
        reducedMotion={reducedMotion}
      />

      {/* What you still need to hear */}
      {TRAYS.map((tray) => (
        <Block
          key={tray.id}
          position={[tray.x, trays ? 0.08 : HIDDEN_Y, 2.8]}
          size={[tray.width, 0.16, 1]}
          color={tray.color}
          highlighted={trays && highlight.has(tray.id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You, and Tomasz */}
      <Block
        position={[-2.2, PERSON[1] / 2, -1.4]}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={tomasz}
        size={PERSON}
        color={palette.slate}
        highlighted={highlight.has('tomasz')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
