import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './following-a-request-across-services.meta';

/**
 * Observability · Following a Request Across Services — the Orders and Kitchen services, with a board behind them
 * showing one order's trace as a waterfall of span bars. At first only Orders' three bars are there; a traceparent
 * tag (four parts) travels from Orders to the Kitchen; then the Kitchen's request span and each of its steps join
 * the same waterfall, with fetch oat milk the long bar; finally log lines stack up beside the Kitchen.
 */

const HIDDEN_Y = -2;
const BOARD_Z = -2;
const ORDERS_X = -4;
const KITCHEN_X = 4;
const BUILDING: Vec3 = [2.2, 1.5, 1.6];

/** The waterfall's timeline: 0 to 453 ms spread across x = -5 to 5. */
const TOTAL_MS = 453;
const LEFT = -5;
const WIDTH = 10;

interface Bar {
  id: string;
  row: number;
  start: number;
  ms: number;
  service: 'orders' | 'kitchen';
}

const BARS: Bar[] = [
  { id: 'post-orders', row: 0, start: 0, ms: 453, service: 'orders' },
  { id: 'take-payment', row: 1, start: 0, ms: 11, service: 'orders' },
  { id: 'call-kitchen', row: 2, start: 12, ms: 441, service: 'orders' },
  { id: 'post-tickets', row: 3, start: 48, ms: 405, service: 'kitchen' },
  { id: 'grind-beans', row: 4, start: 48, ms: 24, service: 'kitchen' },
  { id: 'pull-shot', row: 5, start: 72, ms: 27, service: 'kitchen' },
  { id: 'fetch-oat-milk', row: 6, start: 99, ms: 309, service: 'kitchen' },
  { id: 'steam-milk', row: 7, start: 408, ms: 42, service: 'kitchen' },
];

function barSize(bar: Bar): Vec3 {
  return [Math.max(0.12, (bar.ms / TOTAL_MS) * WIDTH), 0.26, 0.26];
}

function barPosition(bar: Bar, shown: boolean): Vec3 {
  const [length] = barSize(bar);
  const x = LEFT + (bar.start / TOTAL_MS) * WIDTH + length / 2;
  return [x, shown ? 4.2 - bar.row * 0.42 : HIDDEN_Y, BOARD_Z];
}

/** The traceparent tag's four parts: version, trace id, parent span id and flags. */
const HEADER_PARTS = [
  { id: 'version', offset: -0.66, width: 0.24, color: palette.slate },
  { id: 'trace-id', offset: -0.2, width: 0.6, color: palette.violet },
  { id: 'parent-id', offset: 0.32, width: 0.36, color: palette.pink },
  { id: 'flags', offset: 0.66, width: 0.24, color: palette.yellow },
] as const;

function headerCentre(stepId: string | null): Vec3 {
  switch (stepId) {
    case 'the-traceparent-header':
      return [0, 1.3, 1.5];
    case 'inject-and-extract':
    case 'a-span-for-each-kitchen-step':
    case 'logs-that-lead-to-traces':
      return [KITCHEN_X - 1.9, 1.3, 1.5];
    default:
      return [ORDERS_X, HIDDEN_Y, 1.5];
  }
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const kitchenJoined =
    stepId === 'inject-and-extract' ||
    stepId === 'a-span-for-each-kitchen-step' ||
    stepId === 'logs-that-lead-to-traces';
  const kitchenSteps = stepId === 'a-span-for-each-kitchen-step' || stepId === 'logs-that-lead-to-traces';
  const logsShown = stepId === 'logs-that-lead-to-traces';
  const centre = headerCentre(stepId);

  const shown = (bar: Bar): boolean => {
    if (bar.service === 'orders') return true;
    if (bar.id === 'post-tickets') return kitchenJoined;
    return kitchenSteps;
  };
  const colour = (bar: Bar): string => {
    if (bar.id === 'fetch-oat-milk' && kitchenSteps) return palette.orange;
    return bar.service === 'orders' ? palette.violet : palette.teal;
  };
  const lit = (bar: Bar): boolean =>
    (highlight.has('orders-bars') && bar.service === 'orders') ||
    (highlight.has('kitchen-request') && bar.id === 'post-tickets') ||
    (highlight.has('oat-milk') && bar.id === 'fetch-oat-milk');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The two services */}
      <Block
        position={[ORDERS_X, BUILDING[1] / 2, 1.5]}
        size={BUILDING}
        color={palette.violet}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[KITCHEN_X, BUILDING[1] / 2, 1.5]}
        size={BUILDING}
        color={palette.teal}
        reducedMotion={reducedMotion}
      />

      {/* The board the waterfall is drawn on */}
      <Block
        position={[0, 2.75, BOARD_Z - 0.3]}
        size={[11, 4, 0.2]}
        color={palette.floor}
        reducedMotion={reducedMotion}
      />

      {/* One order's spans, as bars on one timeline */}
      {BARS.map((bar) => (
        <Block
          key={bar.id}
          position={barPosition(bar, shown(bar))}
          size={barSize(bar)}
          color={colour(bar)}
          highlighted={lit(bar)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The traceparent tag, in four parts, travelling from Orders to the Kitchen */}
      {HEADER_PARTS.map((part) => (
        <Block
          key={part.id}
          position={[centre[0] + part.offset, centre[1], centre[2]]}
          size={[part.width, 0.4, 0.3]}
          color={part.color}
          highlighted={highlight.has('header')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Log lines beside the Kitchen; the pink one is the error, carrying the trace id */}
      {[0, 1, 2, 3].map((i) => (
        <Block
          key={`log-${i}`}
          position={logsShown ? [KITCHEN_X + 2, 0.1 + i * 0.22, 0.2] : [KITCHEN_X + 2, HIDDEN_Y, 0.2]}
          size={[1.4, 0.16, 0.6]}
          color={i === 2 ? palette.pink : palette.slate}
          highlighted={i === 2 && highlight.has('error-log')}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
