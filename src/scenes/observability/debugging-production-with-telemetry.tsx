import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './debugging-production-with-telemetry.meta';

/**
 * Observability · Debugging Production with Telemetry — three stops from left to right: the order-time metric with
 * two spiking items, the slowest order's trace as a waterfall with one long loyalty points bar, and the log lines,
 * one picked out by the trace id. A stack of 61 pages shows the cause; the fix collapses it to one and the alarm
 * goes out.
 */

const HIDDEN_Y = -2;

// The metric: the slowest order of each item, in ms, from python -m cafe metrics at lesson-10-start and after the fix.
const CHART_X = -4.6;
const ITEMS_SLOW = [22, 112, 835, 58, 1087, 398, 448, 106]; // muffin, cappuccino, toastie, croissant, flat white, …
const ITEMS_FIXED = [22, 112, 178, 58, 422, 398, 448, 106];
const SPIKES = new Set([2, 4]); // the cheese toastie and the flat white
const MS_PER_UNIT = 400;

// The trace: the slowest order's spans as (start ms, length ms), top to bottom, in a waterfall standing up.
const TRACE_LEFT = -0.6;
const TRACE_WIDTH = 4.2;
const TRACE_MS = 1087;
const ROW_HEIGHT = 0.32;
const TOP_ROW_Y = 3.1;
const SPANS: { id: string; start: number; ms: number; fixedMs?: number; color: string }[] = [
  { id: 'post-orders', start: 0, ms: 1087, fixedMs: 430, color: palette.violet },
  { id: 'take-payment', start: 0, ms: 10, color: palette.violet },
  { id: 'call-kitchen', start: 10, ms: 409, color: palette.violet },
  { id: 'post-tickets', start: 27, ms: 390, color: palette.teal },
  { id: 'grind-beans', start: 27, ms: 21, color: palette.teal },
  { id: 'pull-shot', start: 50, ms: 28, color: palette.teal },
  { id: 'oat-milk', start: 78, ms: 300, color: palette.teal },
  { id: 'steam-milk', start: 378, ms: 40, color: palette.teal },
  { id: 'loyalty', start: 419, ms: 667, fixedMs: 10, color: palette.violet },
];

// The logs: thin slabs stacked like lines in a file; the fourth is the one the trace id finds.
const LOGS_X = 5.6;
const LOG_LINES = 6;
const MATCHING_LINE = 3;

// The pages the loyalty lookup reads: 61 before the fix, 1 after.
const PAGE_THICKNESS = 0.035;
const PAGES_AT: Vec3 = [4.15, 0, 0.6];

function spanBlock(start: number, ms: number, row: number): { position: Vec3; size: Vec3 } {
  const width = Math.max(0.04, (ms / TRACE_MS) * TRACE_WIDTH);
  const x = TRACE_LEFT + (start / TRACE_MS) * TRACE_WIDTH + width / 2;
  return { position: [x, TOP_ROW_Y - row * ROW_HEIGHT, 0], size: [width, ROW_HEIGHT * 0.7, 0.3] };
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const fixed = stepId === 'fix-and-recheck' || stepId === 'the-debugging-mindset';
  const investigating = stepId !== null && !fixed;
  const pages = stepId === 'the-cause' ? 61 : stepId === 'fix-and-recheck' ? 1 : 0;
  const found = stepId === 'from-metric-to-trace' || stepId === 'the-cause' || fixed;

  return (
    <>
      <Lights />
      <Floor size={18} />

      {/* The alarm, above the chart: lit while the objective is missed */}
      <Block
        position={[CHART_X, 3.9, -0.6]}
        size={[0.9, 0.6, 0.6]}
        color={investigating ? palette.orange : palette.slate}
        highlighted={investigating && highlight.has('alarm')}
        reducedMotion={reducedMotion}
      />

      {/* The metric: one column per item, as tall as its slowest order */}
      {(fixed ? ITEMS_FIXED : ITEMS_SLOW).map((ms, i) => {
        const spike = SPIKES.has(i);
        const height = Math.max(0.08, ms / MS_PER_UNIT);
        return (
          <Block
            key={`item-${i}`}
            position={[CHART_X + (i - 3.5) * 0.55, height / 2, 0]}
            size={[0.4, height, 0.4]}
            color={spike && investigating ? palette.pink : palette.teal}
            highlighted={highlight.has('chart') || (spike && highlight.has('spikes'))}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The trace: a waterfall of spans, Orders in violet and the Kitchen in teal */}
      {SPANS.map((span, row) => {
        const { position, size } = spanBlock(span.start, fixed && span.fixedMs ? span.fixedMs : span.ms, row);
        const slow = span.id === 'loyalty' && found && !fixed;
        return (
          <Block
            key={span.id}
            position={position}
            size={size}
            color={slow ? palette.pink : span.color}
            highlighted={highlight.has('trace') || highlight.has(span.id)}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* The pages the loyalty lookup reads, one slab per page */}
      {Array.from({ length: 61 }, (_, i) => (
        <Block
          key={`page-${i}`}
          position={
            i < pages ? [PAGES_AT[0], PAGE_THICKNESS / 2 + i * PAGE_THICKNESS, PAGES_AT[2]] : [PAGES_AT[0], HIDDEN_Y, 0]
          }
          size={[0.7, PAGE_THICKNESS * 0.8, 0.5]}
          color={palette.yellow}
          highlighted={highlight.has('pages')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The logs: one slab per line; the trace id picks out one */}
      {Array.from({ length: LOG_LINES }, (_, i) => {
        const matching = i === MATCHING_LINE && found;
        return (
          <Block
            key={`log-${i}`}
            position={[LOGS_X, 0.4 + i * 0.4, 0]}
            size={[1.8, 0.14, 0.5]}
            color={matching ? palette.yellow : palette.slate}
            highlighted={highlight.has('logs') || (matching && highlight.has('log-line'))}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </>
  );
}

export default defineScene({ ...meta, Model });
