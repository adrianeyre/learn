import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './choosing-the-right-structure.meta';

/**
 * Data Structures & Algorithms · Choosing the Right Structure — a decision path. A question block at the back sends
 * a path forward that splits into eight branches, each ending at a platform holding one structure: a list, a deque,
 * a heap, a dictionary, a set, a sorted list, a tree and a graph. Each shot lights the branches for one kind of job,
 * then three job cards rise over the structures the daily report uses, and two bars compare its times.
 */

const ORDER = [
  'what-must-be-fast',
  'order-matters',
  'look-it-up',
  'sorted-ranges',
  'shapes-of-data',
  'the-daily-report',
  'measure-it',
] as const;
type Shot = (typeof ORDER)[number];

const STRUCTURES = ['list', 'deque', 'heap', 'dict', 'set', 'bisect', 'tree', 'graph'] as const;
type Structure = (typeof STRUCTURES)[number];

const HIDDEN_Y = -2;
const QUESTION_Z = -3.5;
const SPLIT_Z = -1.5;
const PLATFORM_Z = 1.2;
const CUBE = 0.32;

/** The x position of each structure's branch, left to right. */
const branchX = (s: Structure) => -7 + STRUCTURES.indexOf(s) * 2;

/** Each structure's little model, as [dx, dy, dz, height] cubes on its platform (dy is the bottom of the cube). */
const SHAPES: Record<Structure, [number, number, number, number][]> = {
  // a row, reached by position
  list: [
    [-0.4, 0, 0, CUBE],
    [0, 0, 0, CUBE],
    [0.4, 0, 0, CUBE],
  ],
  // a line leading towards the front: in at the back, out at the front
  deque: [
    [0, 0, -0.45, CUBE],
    [0, 0, 0, CUBE],
    [0, 0, 0.45, CUBE],
  ],
  // a little pyramid: the smallest on top
  heap: [
    [-0.2, 0, 0, CUBE],
    [0.2, 0, 0, CUBE],
    [0, CUBE, 0, CUBE],
  ],
  // a grid of buckets
  dict: [
    [-0.2, 0, -0.2, CUBE],
    [0.2, 0, -0.2, CUBE],
    [-0.2, 0, 0.2, CUBE],
    [0.2, 0, 0.2, CUBE],
  ],
  // scattered, with no order
  set: [
    [-0.45, 0, -0.3, CUBE],
    [0.35, 0, -0.4, CUBE],
    [0.05, 0, 0.4, CUBE],
  ],
  // a staircase: sorted
  bisect: [
    [-0.4, 0, 0, 0.25],
    [0, 0, 0, 0.5],
    [0.4, 0, 0, 0.75],
  ],
  // one on top of two: things inside things
  tree: [
    [0, 0.55, -0.1, CUBE],
    [-0.4, 0, 0.2, CUBE],
    [0.4, 0, 0.2, CUBE],
  ],
  // stops joined by streets
  graph: [
    [-0.45, 0, -0.35, CUBE],
    [0.45, 0, -0.35, CUBE],
    [0.45, 0, 0.4, CUBE],
  ],
};

/** The streets drawn between the graph's stops, as [dx, dz, width, depth]. */
const GRAPH_STREETS: [number, number, number, number][] = [
  [0, -0.35, 0.6, 0.08],
  [0.45, 0.02, 0.08, 0.45],
];

/** Which structures light up in each shot. */
const LIT: Record<Shot, Structure[]> = {
  'what-must-be-fast': [],
  'order-matters': ['list', 'deque', 'heap'],
  'look-it-up': ['dict', 'set'],
  'sorted-ranges': ['bisect'],
  'shapes-of-data': ['tree', 'graph'],
  'the-daily-report': ['set', 'dict', 'heap'],
  'measure-it': [],
};

/** Where the pointer (the choice being made) sits in each shot. */
const POINTER_AT: Record<Shot, Structure | 'question' | null> = {
  'what-must-be-fast': 'question',
  'order-matters': 'deque',
  'look-it-up': 'set',
  'sorted-ranges': 'bisect',
  'shapes-of-data': 'graph',
  'the-daily-report': null,
  'measure-it': null,
};

/** The three jobs in the daily report, and the structure each one rises above. */
const JOBS: Structure[] = ['set', 'dict', 'heap'];

const isShot = (stepId: string | null): stepId is Shot =>
  stepId !== null && (ORDER as readonly string[]).includes(stepId);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shot = isShot(stepId) ? stepId : null;
  const lit = new Set<Structure>(shot ? LIT[shot] : []);
  const pointer = shot ? POINTER_AT[shot] : null;
  const jobsUp = shot === 'the-daily-report';
  const barsUp = shot === 'measure-it';

  const pointerPosition: Vec3 =
    pointer === null
      ? [0, HIDDEN_Y, 0]
      : pointer === 'question'
        ? [0, 1.6, QUESTION_Z]
        : [branchX(pointer), 1.5, PLATFORM_Z];

  return (
    <>
      <Lights />
      <Floor size={22} />

      {/* The question: what does this code need to do fastest? */}
      <Block
        position={[0, 0.6, QUESTION_Z]}
        size={[2.4, 1.2, 0.8]}
        color={palette.violet}
        highlighted={highlight.has('question')}
        reducedMotion={reducedMotion}
      />

      {/* The path: from the question to the split, then across */}
      <Block
        position={[0, 0.04, (QUESTION_Z + SPLIT_Z) / 2 + 0.2]}
        size={[0.2, 0.06, SPLIT_Z - QUESTION_Z - 0.4]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[0, 0.04, SPLIT_Z]}
        size={[14.2, 0.06, 0.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {STRUCTURES.map((s) => {
        const x = branchX(s);
        const on = lit.has(s);
        const raise = on ? 0.25 : 0;
        return (
          <group key={s}>
            {/* The branch from the split to this structure's platform */}
            <Block
              position={[x, 0.04, (SPLIT_Z + PLATFORM_Z) / 2 - 0.4]}
              size={[0.2, 0.06, PLATFORM_Z - SPLIT_Z - 0.8]}
              color={on ? palette.yellow : palette.slate}
              reducedMotion={reducedMotion}
            />
            {/* The platform */}
            <Block
              position={[x, 0.15, PLATFORM_Z]}
              size={[1.6, 0.3, 1.6]}
              color={palette.floor}
              highlighted={highlight.has(s)}
              reducedMotion={reducedMotion}
            />
            {/* The structure's little model */}
            {SHAPES[s].map(([dx, dy, dz, h], i) => (
              <Block
                key={i}
                position={[x + dx, 0.3 + raise + dy + h / 2, PLATFORM_Z + dz]}
                size={[CUBE, h, CUBE]}
                color={on ? palette.teal : palette.slate}
                reducedMotion={reducedMotion}
              />
            ))}
            {s === 'graph' &&
              GRAPH_STREETS.map(([dx, dz, w, d], i) => (
                <Block
                  key={`street-${i}`}
                  position={[x + dx, 0.3 + raise + 0.05, PLATFORM_Z + dz]}
                  size={[w, 0.1, d]}
                  color={on ? palette.teal : palette.slate}
                  reducedMotion={reducedMotion}
                />
              ))}
          </group>
        );
      })}

      {/* The pointer: the choice being made */}
      <Block
        position={pointerPosition}
        size={[0.4, 0.4, 0.4]}
        color={palette.pink}
        highlighted={highlight.has('pointer')}
        reducedMotion={reducedMotion}
      />

      {/* The daily report's three jobs, rising above the structures that fit them */}
      {JOBS.map((s) => (
        <Block
          key={`job-${s}`}
          position={jobsUp ? [branchX(s), 2.3, PLATFORM_Z] : [branchX(s), HIDDEN_Y, PLATFORM_Z]}
          size={[1.3, 0.8, 0.1]}
          color={palette.orange}
          highlighted={highlight.has('jobs')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The report's times: before (a list for everything) and after (one structure for each job) */}
      <Block
        position={barsUp ? [-1, 1.5, 3.4] : [-1, HIDDEN_Y, 3.4]}
        size={[1, 3, 1]}
        color={palette.slate}
        highlighted={highlight.has('before')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={barsUp ? [1, 0.06, 3.4] : [1, HIDDEN_Y, 3.4]}
        size={[1, 0.12, 1]}
        color={palette.teal}
        highlighted={highlight.has('after')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
