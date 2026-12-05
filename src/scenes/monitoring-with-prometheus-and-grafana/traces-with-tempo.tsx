import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './traces-with-tempo.meta';

/**
 * Monitoring with Prometheus & Grafana · Traces with Tempo — the café and the kitchen on the left, joined by the
 * traceparent call, the OpenTelemetry Collector in the middle and Tempo on the right, full of trace blocks. In front
 * lies one order's waterfall: five span bars, each under its parent. Later Steps pick traces out with TraceQL, turn
 * the kitchen's delay span orange, and add Loki, Grafana and Prometheus beside Tempo.
 */

const HIDDEN_Y = -2;
const CAFE_X = -6;
const KITCHEN_X = -6;
const CAFE_Z = -1.4;
const KITCHEN_Z = 0.6;
const COLLECTOR_X = -2.5;
const TEMPO_X = 1.5;
const SIDE_X = 5;
const WATERFALL_Z = 3;
const WATERFALL_X = -4.5;

/** One order's spans: where each bar starts and how long it is (scaled from milliseconds), and who made it. */
const SPANS = [
  { start: 0, length: 4.44, service: 'cafe', delay: false },
  { start: 0, length: 4.43, service: 'cafe', delay: false },
  { start: 0.01, length: 4.41, service: 'kitchen', delay: false },
  { start: 0.01, length: 4.0, service: 'kitchen', delay: true },
  { start: 4.01, length: 0.4, service: 'kitchen', delay: false },
] as const;

/** Traces stored in Tempo, as small blocks in a grid; TraceQL picks out the slow ones. */
const STORED = Array.from({ length: 12 }, (_, i) => ({
  x: TEMPO_X - 0.6 + (i % 3) * 0.6,
  z: -1.2 + Math.floor(i / 3) * 0.6,
}));
const PICKED = new Set([1, 5, 10]);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const slowHop = stepId === 'find-the-slow-hop' || stepId === 'traces-in-grafana';
  const searching = stepId === 'traceql' || stepId === 'find-the-slow-hop';
  const lokiShown = stepId === 'trace-to-logs' || stepId === 'traces-in-grafana';
  const grafanaShown = stepId === 'traces-in-grafana';
  const prometheusShown = stepId === 'traces-to-metrics';

  return (
    <>
      <Lights />
      <Floor size={24} />

      {/* The café and the kitchen, joined by the café's call with its traceparent header */}
      {[
        { x: CAFE_X, z: CAFE_Z },
        { x: KITCHEN_X, z: KITCHEN_Z },
      ].map(({ x, z }) => (
        <Block
          key={`service-${z}`}
          position={[x, 0.6, z]}
          size={[1.4, 1.2, 1.2]}
          color={palette.violet}
          highlighted={highlight.has('services')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[CAFE_X, 0.3, (CAFE_Z + KITCHEN_Z) / 2]}
        size={[0.2, 0.1, KITCHEN_Z - CAFE_Z - 1.2]}
        color={palette.teal}
        highlighted={highlight.has('traceparent')}
        reducedMotion={reducedMotion}
      />

      {/* Spans travel over OTLP to the Collector, and on to Tempo */}
      {[CAFE_Z, KITCHEN_Z].map((z) => (
        <Block
          key={`otlp-${z}`}
          position={[(CAFE_X + 0.7 + COLLECTOR_X - 0.8) / 2, 0.3, z]}
          size={[COLLECTOR_X - 0.8 - CAFE_X - 0.7, 0.1, 0.2]}
          color={palette.teal}
          highlighted={highlight.has('roads')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[COLLECTOR_X, 0.7, -0.4]}
        size={[1.6, 1.4, 2.4]}
        color={palette.slate}
        highlighted={highlight.has('collector')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[(COLLECTOR_X + 0.8 + TEMPO_X - 1.1) / 2, 0.3, -0.4]}
        size={[TEMPO_X - 1.1 - COLLECTOR_X - 0.8, 0.1, 0.2]}
        color={palette.teal}
        highlighted={highlight.has('roads')}
        reducedMotion={reducedMotion}
      />

      {/* Tempo: a floor of stored traces; TraceQL lifts the matching ones */}
      <Block
        position={[TEMPO_X, 0.15, -0.3]}
        size={[2.2, 0.3, 2.8]}
        color={palette.teal}
        highlighted={highlight.has('tempo')}
        reducedMotion={reducedMotion}
      />
      {STORED.map(({ x, z }, i) => (
        <Block
          key={`trace-${i}`}
          position={[x, searching && PICKED.has(i) ? 1.1 : 0.5, z]}
          size={[0.4, 0.4, 0.4]}
          color={searching && PICKED.has(i) ? palette.orange : palette.teal}
          highlighted={highlight.has('stored') || (PICKED.has(i) && highlight.has('picked'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* One order's waterfall: each span a bar, under its parent, starting when it started */}
      {SPANS.map((span, i) => (
        <Block
          key={`span-${i}`}
          position={[WATERFALL_X + span.start + span.length / 2, 0.1, WATERFALL_Z + i * 0.45]}
          size={[span.length, 0.2, 0.32]}
          color={span.delay && slowHop ? palette.orange : span.service === 'cafe' ? palette.violet : palette.teal}
          highlighted={highlight.has('waterfall') || (span.delay && highlight.has('slow-span'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Loki beside Tempo, and the link between a trace and its log lines */}
      <Block
        position={[SIDE_X, lokiShown ? 0.6 : HIDDEN_Y, -1.2]}
        size={[1.6, 1.2, 1.4]}
        color={palette.yellow}
        highlighted={highlight.has('loki')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[(TEMPO_X + 1.1 + SIDE_X - 0.8) / 2, lokiShown ? 0.3 : HIDDEN_Y, -1.2]}
        size={[SIDE_X - 0.8 - TEMPO_X - 1.1, 0.1, 0.2]}
        color={palette.yellow}
        highlighted={highlight.has('loki')}
        reducedMotion={reducedMotion}
      />

      {/* Grafana over Tempo and Loki */}
      <Block
        position={[(TEMPO_X + SIDE_X) / 2, grafanaShown ? 3 : HIDDEN_Y, -0.6]}
        size={[5, 0.8, 2.6]}
        color={palette.pink}
        highlighted={highlight.has('grafana')}
        reducedMotion={reducedMotion}
      />

      {/* Prometheus, fed by the Collector's span metrics */}
      <Block
        position={[SIDE_X, prometheusShown ? 0.6 : HIDDEN_Y, 1.4]}
        size={[1.6, 1.2, 1.4]}
        color={palette.orange}
        highlighted={highlight.has('prometheus')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[(COLLECTOR_X + SIDE_X - 0.8) / 2, prometheusShown ? 0.3 : HIDDEN_Y, 1.4]}
        size={[SIDE_X - 0.8 - COLLECTOR_X, 0.1, 0.2]}
        color={palette.orange}
        highlighted={highlight.has('prometheus')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
