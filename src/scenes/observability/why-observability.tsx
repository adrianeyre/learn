import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './why-observability.meta';

/**
 * Observability · Why Observability? — a dashboard of green health checks above the Orders and Kitchen services.
 * Orders flow from left to right; two blueberry muffins turn red at the Kitchen while every light stays green. Then
 * logs, metrics and traces rise behind the Kitchen and point at its cake cabinet, the cause.
 */

const HIDDEN_Y = -2;
const TOKEN: Vec3 = [0.4, 0.4, 0.4];
const ORDERS_X = -1.5;
const KITCHEN_X = 2.5;
const READY_X = 5.8;
const TELEMETRY_Z = -2.2;

/** Six orders: four that will be made, and two blueberry muffins (indexes 2 and 4) that will fail. */
const MUFFINS = new Set([2, 4]);

/** Where order `i` waits before the load script sends it: in a line to the left of Orders. */
function waiting(i: number): Vec3 {
  return [-3.2 - i * 0.55, TOKEN[1] / 2, 0];
}

/** Where order `i` ends up once the load script has run: on the ready counter, or failed beside the Kitchen. */
function served(i: number): Vec3 {
  if (i === 2) return [KITCHEN_X - 0.35, TOKEN[1] / 2, 1.3];
  if (i === 4) return [KITCHEN_X + 0.35, TOKEN[1] / 2, 1.3];
  const slot = [0, 1, 3, 5].indexOf(i);
  return [READY_X, 0.8 + TOKEN[1] / 2, -0.6 + slot * 0.4];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const ran = stepId !== null && stepId !== 'build-practice-repo';
  const logsShown = stepId === 'logs-metrics-traces' || stepId === 'read-the-logs';
  const othersShown = stepId === 'logs-metrics-traces';
  const telemetryLit = highlight.has('telemetry');
  const logsLit = telemetryLit || highlight.has('logs');

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The dashboard on the office wall, with three health-check lights: all green */}
      <Block position={[-2, 2.3, -3.2]} size={[5, 2.2, 0.2]} color={palette.slate} reducedMotion={reducedMotion} />
      {[-3.4, -2, -0.6].map((x) => (
        <Block
          key={`light-${x}`}
          position={[x, 2.4, -3.05]}
          size={[0.8, 0.8, 0.15]}
          color={palette.teal}
          highlighted={highlight.has('lights')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The Orders and Kitchen services, joined by the web request Orders sends for each ticket */}
      <Block
        position={[ORDERS_X, 0.6, 0]}
        size={[1.6, 1.2, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('services')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[KITCHEN_X, 0.6, 0]}
        size={[1.6, 1.2, 1.6]}
        color={palette.violet}
        highlighted={highlight.has('services')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[(ORDERS_X + KITCHEN_X) / 2, 0.6, 0]}
        size={[KITCHEN_X - ORDERS_X - 1.6, 0.15, 0.15]}
        color={palette.slate}
        highlighted={highlight.has('services')}
        reducedMotion={reducedMotion}
      />

      {/* The Kitchen's cake cabinet, where the muffin goes missing */}
      <Block
        position={[KITCHEN_X + 1.2, 0.35, 0.9]}
        size={[0.6, 0.7, 0.6]}
        color={palette.yellow}
        highlighted={highlight.has('cabinet')}
        reducedMotion={reducedMotion}
      />

      {/* The ready counter, where placed orders end up */}
      <Block position={[READY_X, 0.4, 0]} size={[1, 0.8, 2]} color={palette.slate} reducedMotion={reducedMotion} />

      {/* Six orders: before the load script, waiting on the left; after it, ready or failed */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const muffin = MUFFINS.has(i);
        const colour = muffin ? (ran ? palette.pink : palette.orange) : palette.teal;
        return (
          <Block
            key={`order-${i}`}
            position={ran ? served(i) : waiting(i)}
            size={TOKEN}
            color={colour}
            highlighted={muffin && highlight.has('failed-orders')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Logs: a pile of free-text lines behind the Kitchen; two are the failures */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Block
          key={`log-${i}`}
          position={[0.6, logsShown ? 0.1 + i * 0.2 : HIDDEN_Y, TELEMETRY_Z]}
          size={[1.4, 0.14, 0.9]}
          color={i === 1 || i === 4 ? palette.pink : palette.yellow}
          highlighted={logsLit}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Metrics: bars that count orders; the short pink one is the failures */}
      {[
        { x: 2.1, h: 1.8, colour: palette.teal },
        { x: 2.6, h: 0.4, colour: palette.pink },
        { x: 3.1, h: 1.2, colour: palette.teal },
      ].map(({ x, h, colour }) => (
        <Block
          key={`metric-${x}`}
          position={[x, othersShown ? h / 2 : HIDDEN_Y, TELEMETRY_Z]}
          size={[0.4, h, 0.4]}
          color={colour}
          highlighted={telemetryLit}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* A trace: one order's steps as a staggered waterfall of bars */}
      {[
        { x: 4.9, y: 1.1, w: 1.6 },
        { x: 4.6, y: 0.75, w: 0.4 },
        { x: 5.2, y: 0.4, w: 1.0 },
      ].map(({ x, y, w }) => (
        <Block
          key={`span-${y}`}
          position={[x, othersShown ? y : HIDDEN_Y, TELEMETRY_Z]}
          size={[w, 0.25, 0.4]}
          color={palette.orange}
          highlighted={telemetryLit}
          reducedMotion={reducedMotion}
        />
      ))}
    </>
  );
}

export default defineScene({ ...meta, Model });
