import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './big-o-in-plain-english.meta';

/**
 * Data Structures & Algorithms · Big-O in Plain English — a 3D bar chart. Along the front, the order count n grows
 * from 1 to 6. Behind it, five rows of bars rise in turn: O(1), O(log n), O(n), O(n log n) and O(n²). The columns at
 * n = 3 and n = 6 glow to compare doubling, the O(n²) row sinks to O(n) when the nested loop is fixed, a row of cards
 * shows the best, average and worst case, and two blocks compare a list's bytes with a set's.
 */

const ORDER = [
  'what-big-o-means',
  'constant-and-logarithmic',
  'linear-and-n-log-n',
  'quadratic',
  'predict-then-measure',
  'fix-the-nested-loop',
  'best-average-worst',
  'space-as-well-as-time',
] as const;

function reached(stepId: string | null, step: (typeof ORDER)[number]): boolean {
  if (stepId === null) return false;
  return ORDER.indexOf(stepId as (typeof ORDER)[number]) >= ORDER.indexOf(step);
}

const HIDDEN_Y = -2;
const STUB = 0.08;
const UNIT = 0.3;
const COLUMNS = [1, 2, 3, 4, 5, 6] as const;
const DOUBLING = new Set([3, 6]);

const x = (n: number) => -3.6 + (n - 1) * 1.2;
const log2 = (n: number) => Math.log2(n);

const ROWS: readonly {
  id: string;
  z: number;
  color: string;
  height: (n: number) => number;
  step: (typeof ORDER)[number];
}[] = [
  { id: 'constant', z: 2.4, color: palette.teal, height: () => UNIT, step: 'constant-and-logarithmic' },
  {
    id: 'logarithmic',
    z: 1.2,
    color: palette.yellow,
    height: (n) => UNIT * (1 + log2(n)),
    step: 'constant-and-logarithmic',
  },
  { id: 'linear', z: 0, color: palette.orange, height: (n) => UNIT * n, step: 'linear-and-n-log-n' },
  {
    id: 'n-log-n',
    z: -1.2,
    color: palette.violet,
    height: (n) => (UNIT * n * (1 + log2(n))) / 2,
    step: 'linear-and-n-log-n',
  },
  { id: 'quadratic', z: -2.4, color: palette.pink, height: (n) => (UNIT * n * n) / 2, step: 'quadratic' },
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const axis = reached(stepId, 'what-big-o-means');
  const fixed = reached(stepId, 'fix-the-nested-loop');
  const cases = stepId === 'best-average-worst';
  const space = stepId === 'space-as-well-as-time';

  return (
    <>
      <Lights />
      <Floor size={20} />

      {/* The axis: n, the order count, growing from left to right */}
      <Block position={[0, 0.02, 3.6]} size={[7.6, 0.04, 0.5]} color={palette.floor} reducedMotion={reducedMotion} />
      {COLUMNS.map((n) =>
        Array.from({ length: n }, (_, i) => (
          <Block
            key={`order-${n}-${i}`}
            position={[x(n) - 0.36 + (i % 3) * 0.36, axis && !cases ? 0.14 + Math.floor(i / 3) * 0.26 : HIDDEN_Y, 3.6]}
            size={[0.24, 0.22, 0.24]}
            color={palette.pink}
            highlighted={highlight.has('axis') || (highlight.has('doubling') && DOUBLING.has(n))}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* The five rows of bars */}
      {ROWS.map((row) =>
        COLUMNS.map((n) => {
          const shown = reached(stepId, row.step);
          const height = !shown ? STUB : row.id === 'quadratic' && fixed ? UNIT * n : Math.max(STUB, row.height(n));
          return (
            <Block
              key={`${row.id}-${n}`}
              position={[x(n), height / 2, row.z]}
              size={[0.7, height, 0.7]}
              color={row.color}
              highlighted={highlight.has(row.id) || (highlight.has('doubling') && DOUBLING.has(n))}
              reducedMotion={reducedMotion}
            />
          );
        }),
      )}

      {/* Best, average and worst case: ten cards in a row, with a marker on the first, middle and last */}
      {Array.from({ length: 10 }, (_, i) => (
        <Block
          key={`card-${i}`}
          position={[-3.6 + i * 0.8, cases ? 0.32 : HIDDEN_Y, 3.6]}
          size={[0.36, 0.6, 0.08]}
          color={palette.yellow}
          reducedMotion={reducedMotion}
        />
      ))}
      {(
        [
          ['best', 0],
          ['average', 5],
          ['worst', 9],
        ] as const
      ).map(([id, card]) => (
        <Block
          key={id}
          position={[-3.6 + card * 0.8, cases ? 1 : HIDDEN_Y, 3.6]}
          size={[0.26, 0.26, 0.26]}
          color={palette.orange}
          highlighted={highlight.has(id)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Space: the bytes a list and a set of the same cards take */}
      <Block
        position={[4.6, space ? 0.25 : HIDDEN_Y, 0.8]}
        size={[1, 0.5, 1]}
        color={palette.teal}
        highlighted={highlight.has('list-bytes')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.6, space ? 1.55 : HIDDEN_Y, -0.8]}
        size={[1, 3.1, 1]}
        color={palette.violet}
        highlighted={highlight.has('set-bytes')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
