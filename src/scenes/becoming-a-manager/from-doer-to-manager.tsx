import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './from-doer-to-manager.meta';

/**
 * Becoming a Manager · From Doer to Manager — one purple figure (you) surrounded by every task, then a team
 * appears around you, each task moves to a team member and the output stack grows. Taking the bug back shrinks
 * it again; handing it over for good and stopping needless work brings it to its full height.
 */

const YOU: Vec3 = [0, 0.75, 0];
const PERSON: Vec3 = [0.45, 1.5, 0.45];
const TASK: Vec3 = [0.5, 0.5, 0.5];
const OUTPUT_AT: [number, number] = [3.6, -1.6];
const OUTPUT_BLOCK: Vec3 = [0.8, 0.35, 0.8];

interface Task {
  id: string;
  color: string;
  /** Beside you, when you do it yourself. */
  mine: Vec3;
  /** In front of the team member who takes it on. */
  theirs: Vec3;
  /** The team member who takes it on. */
  member: Vec3;
}

const TASKS: readonly Task[] = [
  {
    id: 'coffee',
    color: palette.orange,
    mine: [-0.9, 0.25, 0.6],
    theirs: [-2.6, 0.25, 1.4],
    member: [-3.2, 0.75, 0.6],
  },
  { id: 'bug', color: palette.pink, mine: [0.9, 0.25, 0.6], theirs: [2.6, 0.25, 1.4], member: [3.2, 0.75, 0.6] },
  {
    id: 'rota',
    color: palette.yellow,
    mine: [-0.9, 0.25, -0.6],
    theirs: [-2.2, 0.25, -2.0],
    member: [-2.6, 0.75, -2.8],
  },
  { id: 'stock', color: palette.teal, mine: [0.9, 0.25, -0.6], theirs: [2.2, 0.25, -2.0], member: [2.6, 0.75, -2.8] },
];

/** A task you can simply stop doing: checking every coffee. */
const NEEDLESS: Vec3 = [0, 0.25, 1.1];

const TEAM_STEPS = new Set(['from-doing-to-multiplying', 'where-your-time-goes', 'three-traps', 'keep-hand-over-stop']);

/** Height of the output stack in each Step. */
function outputFor(stepId: string | null): number {
  switch (stepId) {
    case 'from-doing-to-multiplying':
    case 'where-your-time-goes':
      return 5;
    case 'three-traps':
      return 4;
    case 'keep-hand-over-stop':
      return 6;
    default:
      return 1;
  }
}

interface LinkProps {
  from: Vec3;
  to: Vec3;
  highlighted: boolean;
  reducedMotion: boolean;
}

/** A thin bar along the floor joining you to a team member. */
function Link({ from, to, highlighted, reducedMotion }: LinkProps) {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const mid: Vec3 = [(from[0] + to[0]) / 2, 0.08, (from[2] + to[2]) / 2];
  return (
    <group position={[...mid]} rotation={[0, -Math.atan2(dz, dx), 0]}>
      <Block
        position={[0, 0, 0]}
        size={[Math.hypot(dx, dz), 0.08, 0.1]}
        color={palette.violet}
        highlighted={highlighted}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const team = stepId !== null && TEAM_STEPS.has(stepId);
  const trap = stepId === 'three-traps';
  const stopped = stepId === 'keep-hand-over-stop';
  const output = outputFor(stepId);

  return (
    <>
      <Lights />
      <Floor size={12} />

      {/* You */}
      <Block
        position={YOU}
        size={PERSON}
        color={palette.violet}
        highlighted={highlight.has('you') || (trap && highlight.has('trap'))}
        reducedMotion={reducedMotion}
      />

      {/* The team, and the lines that are now your job */}
      {team
        ? TASKS.map((task) => (
            <group key={`member-${task.id}`}>
              <Block
                position={task.member}
                size={PERSON}
                color={palette.slate}
                highlighted={highlight.has('team') || (trap && task.id === 'bug' && highlight.has('trap'))}
                reducedMotion={reducedMotion}
              />
              <Link from={YOU} to={task.member} highlighted={highlight.has('links')} reducedMotion={reducedMotion} />
            </group>
          ))
        : null}

      {/* The tasks: yours at first, then each with a team member; the bug comes back to you in the trap */}
      {TASKS.map((task) => {
        const withYou = !team || (trap && task.id === 'bug');
        return (
          <Block
            key={task.id}
            position={withYou ? task.mine : task.theirs}
            size={TASK}
            color={task.color}
            highlighted={trap && task.id === 'bug' && highlight.has('trap')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Needless work, such as checking every coffee: gone once you stop it */}
      {!stopped ? (
        <Block position={NEEDLESS} size={[0.35, 0.35, 0.35]} color={palette.orange} reducedMotion={reducedMotion} />
      ) : null}

      {/* The team's output: one block for a doer, six for a team that's multiplied */}
      {Array.from({ length: 6 }, (_, i) => (
        <Block
          key={`output-${i}`}
          position={[OUTPUT_AT[0], i < output ? 0.2 + i * 0.4 : -0.5, OUTPUT_AT[1]]}
          size={OUTPUT_BLOCK}
          color={palette.yellow}
          highlighted={i < output && highlight.has('output')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
