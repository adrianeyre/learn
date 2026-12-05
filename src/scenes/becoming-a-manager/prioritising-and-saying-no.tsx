import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './prioritising-and-saying-no.meta';

/**
 * Becoming a Manager · Prioritising and Saying No — an Eisenhower matrix of four coloured boxes on the floor.
 * A heap of tasks is sorted into the boxes, the back row (important) glows as the team's focus, the front row
 * clears (hand over to a team member; drop with a no or a "not now"), and a new request arrives split in two.
 */

const TILE: Vec3 = [2.4, 0.1, 2.4];
const TASK: Vec3 = [0.6, 0.6, 0.6];
const PERSON: Vec3 = [0.45, 1.5, 0.45];

type BoxId = 'do-now' | 'plan' | 'hand-over' | 'drop';

interface Box {
  id: BoxId;
  color: string;
  /** Centre of the box on the floor: back row is important, left column is urgent. */
  at: [number, number];
}

const BOXES: readonly Box[] = [
  { id: 'do-now', color: palette.orange, at: [-1.3, -1.3] },
  { id: 'plan', color: palette.teal, at: [1.3, -1.3] },
  { id: 'hand-over', color: palette.yellow, at: [-1.3, 1.3] },
  { id: 'drop', color: palette.slate, at: [1.3, 1.3] },
];

const TOP_ROW = new Set<BoxId>(['do-now', 'plan']);

interface Task {
  id: string;
  box: BoxId;
  /** In the unsorted heap beside the grid. */
  heap: Vec3;
  /** In its box once sorted. */
  sorted: Vec3;
  /** Where it goes when the front row clears; null means it's dropped for good. Back-row tasks stay put. */
  cleared?: Vec3 | null;
}

const TASKS: readonly Task[] = [
  { id: 'do-1', box: 'do-now', heap: [-4.7, 0.3, -0.35], sorted: [-1.8, 0.4, -0.9] },
  { id: 'do-2', box: 'do-now', heap: [-4.05, 0.3, -0.35], sorted: [-0.8, 0.4, -0.9] },
  { id: 'plan-1', box: 'plan', heap: [-4.7, 0.3, 0.35], sorted: [0.8, 0.4, -0.9] },
  { id: 'plan-2', box: 'plan', heap: [-4.05, 0.3, 0.35], sorted: [1.8, 0.4, -0.9] },
  { id: 'hand-1', box: 'hand-over', heap: [-4.7, 0.95, -0.35], sorted: [-1.8, 0.4, 1.3], cleared: [-4.0, 0.3, 2.9] },
  { id: 'hand-2', box: 'hand-over', heap: [-4.05, 0.95, -0.35], sorted: [-0.8, 0.4, 1.3], cleared: [-3.3, 0.3, 2.9] },
  { id: 'drop-1', box: 'drop', heap: [-4.7, 0.95, 0.35], sorted: [0.8, 0.4, 1.3], cleared: null },
  { id: 'drop-2', box: 'drop', heap: [-4.05, 0.95, 0.35], sorted: [1.8, 0.4, 1.3], cleared: [3.9, 0.3, 2.0] },
];

/** The team member who takes on the Hand over tasks. */
const MEMBER: Vec3 = [-3.65, 0.75, 2.1];

/** The seasonal menu: a small part due Friday (Do now) and the rest next week (Plan). Hidden under the floor until it arrives. */
const MENU_NOW: { size: Vec3; at: Vec3 } = { size: [0.5, 0.5, 0.5], at: [-1.3, 0.35, -1.95] };
const MENU_LATER: { size: Vec3; at: Vec3 } = { size: [1.1, 0.7, 0.7], at: [1.3, 0.45, -1.95] };

const SORTED_STEPS = new Set([
  'four-boxes',
  'protect-the-teams-focus',
  'saying-no-kindly',
  'pushing-back-with-trade-offs',
]);
const CLEARED_STEPS = new Set(['saying-no-kindly', 'pushing-back-with-trade-offs']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const sorted = stepId !== null && SORTED_STEPS.has(stepId);
  const cleared = stepId !== null && CLEARED_STEPS.has(stepId);
  const menu = stepId === 'pushing-back-with-trade-offs';

  return (
    <>
      <Lights />
      <Floor size={12} />

      {/* The four boxes: back row important, left column urgent */}
      {BOXES.map((box) => (
        <Block
          key={box.id}
          position={[box.at[0], 0.05, box.at[1]]}
          size={TILE}
          color={box.color}
          highlighted={TOP_ROW.has(box.id) && highlight.has('top-row')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The two dividers: urgent or not (left to right), important or not (back to front) */}
      <Block
        position={[0, 0.12, 0]}
        size={[5.4, 0.12, 0.12]}
        color={palette.violet}
        highlighted={highlight.has('dividers')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, 0.12, 0]}
        size={[0.12, 0.12, 5.4]}
        color={palette.violet}
        highlighted={highlight.has('dividers')}
        reducedMotion={reducedMotion}
      />

      {/* The tasks: a heap at first, then sorted into the boxes; the front row clears once you say no */}
      {TASKS.map((task) => {
        if (cleared && task.cleared === null) return null;
        const moved = cleared && task.cleared !== undefined;
        const position = moved && task.cleared ? task.cleared : sorted ? task.sorted : task.heap;
        return (
          <Block
            key={task.id}
            position={position}
            size={TASK}
            color={palette.violet}
            highlighted={(sorted && highlight.has('tasks')) || (moved && highlight.has('cleared'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The team member who takes on the Hand over tasks */}
      {cleared ? (
        <Block
          position={MEMBER}
          size={PERSON}
          color={palette.slate}
          highlighted={highlight.has('cleared')}
          reducedMotion={reducedMotion}
        />
      ) : null}

      {/* The seasonal menu request, split: drinks and prices by Friday, the full menu next week */}
      <Block
        position={menu ? MENU_NOW.at : [MENU_NOW.at[0], -0.5, MENU_NOW.at[2]]}
        size={MENU_NOW.size}
        color={palette.pink}
        highlighted={menu && highlight.has('menu')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={menu ? MENU_LATER.at : [MENU_LATER.at[0], -0.6, MENU_LATER.at[2]]}
        size={MENU_LATER.size}
        color={palette.pink}
        highlighted={menu && highlight.has('menu')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
