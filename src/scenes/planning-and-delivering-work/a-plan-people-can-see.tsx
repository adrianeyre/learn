import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './a-plan-people-can-see.meta';

/**
 * Planning & Delivering Work · A Plan People Can See — the counter refit weekend as a Gantt chart on the floor.
 * Time runs left to right in half days across Saturday, Sunday and Monday; each task is a bar in its own row.
 * Milestones rise as yellow markers, the tasks and their links appear, the critical path turns orange, the painting
 * shows its slack, the camera looks down on it as a chart, and the team gathers by the plan with Alex's posts tied
 * to milestones.
 */

const SLOT = 1.5;
const START_X = -4.5;
const HIDDEN_Y = -1;
const BAR_H = 0.3;
const BAR_D = 0.5;
const MILESTONE_Z = -3;
const PERSON: Vec3 = [0.45, 1.5, 0.45];

/** The x position of a moment, counted in half days from Saturday morning. */
const at = (halfDays: number) => START_X + halfDays * SLOT;

type Task = { id: string; z: number; start: number; length: number; critical: boolean };

const TASKS: Task[] = [
  { id: 'old-counter', z: -2, start: 0, length: 1, critical: true },
  { id: 'new-counter', z: -1.2, start: 1, length: 1, critical: true },
  { id: 'machine', z: -0.4, start: 2, length: 1, critical: true },
  { id: 'till', z: 0.4, start: 3, length: 1, critical: true },
  { id: 'training', z: 1.2, start: 4, length: 2, critical: true },
  { id: 'paint', z: 2, start: 4, length: 1, critical: false },
];

/** Links between each critical task and the one waiting for it, at the moment one ends and the next starts. */
const CRITICAL = TASKS.filter((task) => task.critical);
const LINKS = CRITICAL.slice(1).flatMap((next, i) => {
  const before = CRITICAL[i];
  if (!before) return [];
  const from = before.z + BAR_D / 2;
  const to = next.z - BAR_D / 2;
  return [{ id: `${before.id}-link`, x: at(next.start), z: (from + to) / 2, length: to - from }];
});

/** Milestones, in half days from Saturday morning. */
const MILESTONES = [
  { id: 'counter-in', at: 2 },
  { id: 'coffee-flowing', at: 3 },
  { id: 'till-taking-payments', at: 4 },
  { id: 'ready-to-open', at: 6 },
];

/** Alex's posts, tied to milestones. */
const POSTS = [3, 6];

const TEAM: { id: string; z: number; color: string }[] = [
  { id: 'you', z: -1.2, color: palette.violet },
  { id: 'alex', z: -0.2, color: palette.slate },
  { id: 'martin', z: 0.8, color: palette.slate },
  { id: 'kwame', z: 1.8, color: palette.slate },
];

const ORDER = [
  'set-milestones',
  'map-the-dependencies',
  'find-the-critical-path',
  'slack-and-float',
  'draw-a-gantt-chart',
  'share-the-plan',
];

/** True once the clip has reached `step` (Steps play in order). */
function reached(stepId: string | null, step: string): boolean {
  if (stepId === null) return false;
  const now = ORDER.indexOf(stepId);
  return now !== -1 && now >= ORDER.indexOf(step);
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const milestones = reached(stepId, 'set-milestones');
  const tasks = reached(stepId, 'map-the-dependencies');
  const critical = reached(stepId, 'find-the-critical-path');
  const slack = reached(stepId, 'slack-and-float');
  const team = reached(stepId, 'share-the-plan');

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* Saturday, Sunday and Monday, each two half days wide */}
      {[0, 1, 2].map((day) => (
        <Block
          key={day}
          position={[at(day * 2 + 1), 0.02, -0.5]}
          size={[SLOT * 2 - 0.08, 0.04, 5.6]}
          color={day === 1 ? palette.violet : palette.slate}
          opacity={0.18}
          highlighted={highlight.has('days')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The doors open on Tuesday at 7 o'clock */}
      <Block
        position={[at(6) + 0.9, 0.7, MILESTONE_Z]}
        size={[0.3, 1.4, 0.3]}
        color={palette.pink}
        reducedMotion={reducedMotion}
      />

      {/* Milestones */}
      {MILESTONES.map((m) => (
        <Block
          key={m.id}
          position={[at(m.at), milestones ? 0.45 : HIDDEN_Y, MILESTONE_Z]}
          size={[0.2, 0.9, 0.2]}
          color={palette.yellow}
          highlighted={milestones && (highlight.has('milestones') || highlight.has(m.id))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Alex's posts, beside the milestones they wait for */}
      {POSTS.map((post) => (
        <Block
          key={post}
          position={[at(post) + 0.3, team ? 0.15 : HIDDEN_Y, MILESTONE_Z - 0.3]}
          size={[0.3, 0.3, 0.3]}
          color={palette.pink}
          highlighted={team && highlight.has('posts')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The painting's slack: anywhere from Saturday evening to Monday evening */}
      <Block
        position={[(at(2) + at(6)) / 2, slack ? 0.06 : HIDDEN_Y, 2]}
        size={[at(6) - at(2) - 0.1, 0.12, BAR_D + 0.2]}
        color={palette.teal}
        opacity={0.3}
        highlighted={slack && highlight.has('slack')}
        reducedMotion={reducedMotion}
      />

      {/* The tasks, one row each */}
      {TASKS.map((task) => {
        const color = task.critical
          ? critical
            ? palette.orange
            : palette.slate
          : slack
            ? palette.teal
            : palette.slate;
        return (
          <Block
            key={task.id}
            position={[at(task.start) + (task.length * SLOT) / 2, tasks ? BAR_H / 2 + 0.04 : HIDDEN_Y, task.z]}
            size={[task.length * SLOT - 0.1, BAR_H, BAR_D]}
            color={color}
            highlighted={
              tasks &&
              (highlight.has('tasks') ||
                highlight.has(task.id) ||
                (task.critical && highlight.has('critical')) ||
                (!task.critical && highlight.has('paint')))
            }
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Links from each critical task to the one waiting for it */}
      {LINKS.map((link) => (
        <Block
          key={link.id}
          position={[link.x, tasks ? BAR_H / 2 + 0.04 : HIDDEN_Y, link.z]}
          size={[0.1, 0.1, link.length]}
          color={palette.violet}
          highlighted={tasks && (highlight.has('links') || highlight.has('critical'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* You and the team, gathered beside the plan */}
      {TEAM.map((person) => (
        <Block
          key={person.id}
          position={[at(0) - 1.6, team ? PERSON[1] / 2 : HIDDEN_Y - PERSON[1], person.z]}
          size={PERSON}
          color={person.color}
          highlighted={team && (highlight.has('team') || highlight.has(person.id))}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
