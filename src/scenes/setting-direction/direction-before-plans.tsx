import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './direction-before-plans.meta';

/**
 * Setting Direction · Direction Before Plans — Roger Martin's "A Plan Is Not a Strategy": Martin's plan as a row of
 * to-do blocks and a budget block on a teal square (what you control), strategy as two linked choices (where to play,
 * how to win) facing customers and the chain beyond the square, the team drifting on separate tasks, six direction
 * questions, and finally the team and a shorter plan lined up behind a violet direction arrow.
 */

const PERSON: Vec3 = [0.4, 1.3, 0.4];
const HIDDEN_Y = -1.5;

type StepId =
  | 'plans-and-direction'
  | 'plan-is-not-a-strategy'
  | 'why-teams-drift'
  | 'questions-for-direction'
  | 'direction-then-plan';

/** Martin's to-do list: where each item sits in the list, and where it goes once it's lined up with the direction. */
const TASKS: { id: string; list: [number, number]; aligned: [number, number] | null }[] = [
  { id: 'task-1', list: [-4.5, -1.8], aligned: [-1, -1.2] },
  { id: 'task-2', list: [-4.5, -0.6], aligned: [-1, 0] },
  { id: 'task-3', list: [-4.5, 0.6], aligned: null },
  { id: 'task-4', list: [-4.5, 1.8], aligned: null },
];

/** The team: scattered while drifting, lined up behind the direction at the end. */
const TEAM: { id: string; drift: [number, number]; aligned: [number, number] }[] = [
  { id: 'rosa', drift: [-2.5, 3], aligned: [1, 2.6] },
  { id: 'kwame', drift: [2.8, 3.2], aligned: [1.6, 2.6] },
  { id: 'tomasz', drift: [-5, 3.6], aligned: [2.2, 2.6] },
  { id: 'mei', drift: [5, 2.4], aligned: [2.8, 2.6] },
  { id: 'alex', drift: [0.2, 4.2], aligned: [3.4, 2.6] },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const step = stepId as StepId | null;
  const strategy = step === 'plan-is-not-a-strategy';
  const drift = step === 'why-teams-drift';
  const questions = step === 'questions-for-direction';
  const aligned = step === 'direction-then-plan';
  const arrow = step === 'plans-and-direction' || questions || aligned;
  const teamOn = drift || aligned;

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* What you control: the comfortable square under the plan */}
      <Block
        position={[-4, strategy ? 0.03 : HIDDEN_Y, 0]}
        size={[3, 0.06, 5]}
        color={palette.teal}
        highlighted={strategy && highlight.has('control')}
        reducedMotion={reducedMotion}
      />

      {/* Martin's plan: a list of things to do */}
      {TASKS.map((task) => {
        const visible = !aligned || task.aligned !== null;
        const [x, z] = aligned && task.aligned ? task.aligned : task.list;
        return (
          <Block
            key={task.id}
            position={[x, visible ? 0.3 : HIDDEN_Y, z]}
            size={[1.2, 0.6, 0.8]}
            color={palette.slate}
            highlighted={visible && highlight.has('plan')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The budget */}
      <Block
        position={aligned ? [-1, 0.3, 1.2] : [-3.2, 0.3, 0]}
        size={[0.9, 0.6, 0.9]}
        color={palette.yellow}
        highlighted={highlight.has('budget')}
        reducedMotion={reducedMotion}
      />

      {/* Strategy: where to play and how to win, two choices that fit together */}
      <Block
        position={[1.6, strategy ? 0.5 : HIDDEN_Y, -0.6]}
        size={[1.2, 1, 1.2]}
        color={palette.orange}
        highlighted={strategy && highlight.has('where-to-play')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.6, strategy ? 0.5 : HIDDEN_Y, 0.9]}
        size={[1.2, 1, 1.2]}
        color={palette.pink}
        highlighted={strategy && highlight.has('how-to-win')}
        reducedMotion={reducedMotion}
      />

      {/* Outside your control: customers and the chain */}
      {[-1.2, 0, 1.2].map((z, i) => (
        <Block
          key={`customer-${i}`}
          position={[4, strategy ? PERSON[1] / 2 : HIDDEN_Y, z]}
          size={PERSON}
          color={palette.slate}
          highlighted={strategy && highlight.has('customers')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[5.6, strategy ? 1.2 : HIDDEN_Y, -2.4]}
        size={[1.6, 2.4, 1.6]}
        color={palette.slate}
        highlighted={strategy && highlight.has('chain')}
        reducedMotion={reducedMotion}
      />

      {/* The direction: a long arrow pointing ahead */}
      <Block
        position={[2.2, arrow ? 0.05 : HIDDEN_Y, 0]}
        size={[5, 0.1, 0.8]}
        color={palette.violet}
        highlighted={arrow && highlight.has('direction')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[5.1, arrow ? 0.05 : HIDDEN_Y, 0]}
        size={[0.8, 0.1, 1.6]}
        color={palette.violet}
        highlighted={arrow && highlight.has('direction')}
        reducedMotion={reducedMotion}
      />

      {/* Six direction questions along the arrow */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Block
          key={`question-${i}`}
          position={[0 + i * 0.85, questions ? 0.35 : HIDDEN_Y, -1.2]}
          size={[0.5, 0.5, 0.5]}
          color={palette.yellow}
          highlighted={questions && highlight.has('questions')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The team: drifting apart, then lined up behind the direction */}
      {TEAM.map((person) => {
        const [x, z] = aligned ? person.aligned : person.drift;
        return (
          <Block
            key={person.id}
            position={[x, teamOn ? PERSON[1] / 2 : HIDDEN_Y, z]}
            size={PERSON}
            color={palette.slate}
            highlighted={teamOn && highlight.has('team')}
            reducedMotion={reducedMotion}
          />
        );
      })}
      {/* Each person's own separate task while drifting */}
      {TEAM.map((person) => (
        <Block
          key={`own-task-${person.id}`}
          position={[person.drift[0] + 0.6, drift ? 0.2 : HIDDEN_Y, person.drift[1] - 0.4]}
          size={[0.4, 0.4, 0.4]}
          color={palette.orange}
          highlighted={drift && highlight.has('team')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You */}
      <Block
        position={[-1.6, PERSON[1] / 2, -3]}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
