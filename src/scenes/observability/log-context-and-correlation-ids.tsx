import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './log-context-and-correlation-ids.meta';

/**
 * Observability · Log Context & Correlation IDs — two logs side by side (Orders and Kitchen) whose lines from four
 * orders are shuffled together. One order's lines light up; four threads each hold their own id; a filter tags every
 * line; a header carries the id from Orders to the Kitchen; and one search pulls one order's lines out to the front.
 */

type Order = 'a' | 'b' | 'c' | 'd';

const HIDDEN_Y = -2;
const LINE: Vec3 = [2.6, 0.24, 0.7];
const TAG: Vec3 = [0.36, 0.3, 0.76];
const ORDERS_X = -2;
const KITCHEN_X = 2;

/** Which order wrote each line, from the bottom of each log to the top: shuffled, as the orders finished. */
const ORDERS_LOG: Order[] = ['b', 'a', 'c', 'd', 'a', 'b'];
const KITCHEN_LOG: Order[] = ['a', 'c', 'b', 'a', 'd', 'c'];

const COLOUR: Record<Order, string> = {
  a: palette.yellow,
  b: palette.teal,
  c: palette.pink,
  d: palette.violet,
};

const lineY = (row: number): number => 0.3 + row * 0.45;

interface Line {
  key: string;
  order: Order;
  home: Vec3;
}

const LINES: Line[] = [
  ...ORDERS_LOG.map((order, row) => ({ key: `orders-${row}`, order, home: [ORDERS_X, lineY(row), 0] as Vec3 })),
  ...KITCHEN_LOG.map((order, row) => ({ key: `kitchen-${row}`, order, home: [KITCHEN_X, lineY(row), 0] as Vec3 })),
];

/** Where order A's lines go when one search pulls them out: a short list at the front, in the order they were found. */
const pulledOut = new Map(
  LINES.filter((line) => line.order === 'a').map((line, i) => [line.key, [0, lineY(i), 2.4] as Vec3]),
);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const coloured = stepId === 'contextvars' || stepId === 'a-filter-on-every-line' || stepId === 'pass-it-on';
  const onlyA = stepId === 'one-id-per-request' || stepId === 'good-correlation-ids';
  const tagged = stepId === 'a-filter-on-every-line' || stepId === 'pass-it-on' || stepId === 'good-correlation-ids';
  const searched = stepId === 'good-correlation-ids';

  const lineColour = (order: Order): string => {
    if (coloured) return COLOUR[order];
    if (onlyA && order === 'a') return palette.yellow;
    return palette.slate;
  };
  const lineLit = (order: Order): boolean =>
    highlight.has('lines') || (highlight.has('order-a') && order === 'a') || (highlight.has('header') && order === 'a');

  const position = (line: Line): Vec3 => (searched ? (pulledOut.get(line.key) ?? line.home) : line.home);

  return (
    <>
      <Lights />
      <Floor size={16} />

      {/* The two log files, as back boards behind their lines */}
      <Block
        position={[ORDERS_X, 1.45, -0.6]}
        size={[3, 2.9, 0.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[KITCHEN_X, 1.45, -0.6]}
        size={[3, 2.9, 0.2]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* The log lines, and the id tag the filter stamps at the start of each one */}
      {LINES.map((line) => {
        const [x, y, z] = position(line);
        return (
          <group key={line.key}>
            <Block
              position={[x, y, z]}
              size={LINE}
              color={lineColour(line.order)}
              highlighted={lineLit(line.order)}
              opacity={searched && line.order !== 'a' ? 0.45 : 1}
              reducedMotion={reducedMotion}
            />
            <Block
              position={tagged ? [x - LINE[0] / 2 + TAG[0] / 2, y, z] : [x - 1, HIDDEN_Y, z]}
              size={TAG}
              color={COLOUR[line.order]}
              highlighted={highlight.has('tags')}
              reducedMotion={reducedMotion}
            />
          </group>
        );
      })}

      {/* Four threads in Orders, each handling one order and holding its own id */}
      {(['a', 'b', 'c', 'd'] as const).map((order, i) => (
        <Block
          key={`thread-${order}`}
          position={
            stepId === 'contextvars' ? [ORDERS_X - 1.05 + i * 0.7, 3.4, 0] : [ORDERS_X - 1.05 + i * 0.7, HIDDEN_Y, 0]
          }
          size={[0.5, 0.5, 0.5]}
          color={COLOUR[order]}
          highlighted={highlight.has('threads')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The X-Correlation-ID header, carried from Orders to the Kitchen */}
      <Block
        position={stepId === 'pass-it-on' ? [0, 3.3, 0] : [ORDERS_X, HIDDEN_Y, 0]}
        size={[1.1, 0.45, 0.45]}
        color={palette.orange}
        highlighted={highlight.has('header')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
