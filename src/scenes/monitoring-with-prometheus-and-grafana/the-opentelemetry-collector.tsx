import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './the-opentelemetry-collector.meta';

/**
 * Monitoring with Prometheus & Grafana · The OpenTelemetry Collector — the café on the left, the Collector as a long
 * low platform in the middle with a receiver, processor and exporter station on each pipeline lane, and the three
 * stores on the right: Loki, Tempo and Prometheus. At first only the traces lane runs; later Steps open the logs and
 * metrics lanes, join traces to metrics with the span_metrics connector, add a sampling gate and a second traces
 * lane, and put a gauge on the Collector for its own metrics.
 */

const HIDDEN_Y = -2;
const APP_X = -7;
const COLLECTOR_X = 0;
const STORES_X = 6.5;
const STATIONS_X = { receiver: -2.4, processor: 0, exporter: 2.4 } as const;
/** One lane per pipeline: logs, traces (and the sampled traces lane in front of it) and metrics. */
const LANE_Z = { logs: -2, traces: -0.5, sampled: 0.5, metrics: 2 } as const;

const ALL_SIGNALS = new Set([
  'three-signals',
  'processor-order',
  'sampling',
  'count-before-you-sample',
  'collector-health',
]);
const SAMPLING = new Set(['sampling', 'count-before-you-sample', 'collector-health']);

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const allSignals = ALL_SIGNALS.has(stepId ?? '');
  const sampling = SAMPLING.has(stepId ?? '');
  const split = stepId === 'count-before-you-sample' || stepId === 'collector-health';
  const healthShown = stepId === 'collector-health';

  const lanes = [
    { name: 'logs', z: LANE_Z.logs, colour: palette.yellow, shown: allSignals },
    { name: 'traces', z: LANE_Z.traces, colour: palette.teal, shown: true },
    { name: 'metrics', z: LANE_Z.metrics, colour: palette.orange, shown: allSignals },
  ] as const;
  const stores = [
    { name: 'loki', z: LANE_Z.logs, colour: palette.yellow },
    { name: 'tempo', z: LANE_Z.traces, colour: palette.teal },
    { name: 'prometheus', z: LANE_Z.metrics, colour: palette.orange },
  ] as const;

  return (
    <>
      <Lights />
      <Floor size={24} />

      {/* The café: it sends spans, and writes log files beside it */}
      <Block
        position={[APP_X, 0.7, 0]}
        size={[1.6, 1.4, 2]}
        color={palette.violet}
        highlighted={highlight.has('app')}
        reducedMotion={reducedMotion}
      />
      {[0, 1, 2].map((i) => (
        <Block
          key={`file-${i}`}
          position={[APP_X + 1.6, 0.08 + i * 0.16, LANE_Z.logs]}
          size={[0.9, 0.1, 0.7]}
          color={palette.yellow}
          highlighted={highlight.has('files')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The Collector: one long platform */}
      <Block
        position={[COLLECTOR_X, 0.1, 0]}
        size={[6.4, 0.2, 5.4]}
        color={palette.slate}
        highlighted={highlight.has('collector')}
        reducedMotion={reducedMotion}
      />

      {/* Each pipeline lane: a road in, three stations (receiver, processors, exporter) and a road out to its store */}
      {lanes.map((lane) => {
        const y = lane.shown ? 0.3 : HIDDEN_Y;
        // Once traces split into two pipelines, the first traces lane ends at its exporters (span_metrics, forward).
        const end = split && lane.name === 'traces' ? STATIONS_X.exporter + 0.4 : STORES_X - 0.8;
        return (
          <group key={`lane-${lane.name}`}>
            <Block
              position={[(APP_X + 0.8 + end) / 2, y, lane.z]}
              size={[end - APP_X - 0.8, 0.1, 0.2]}
              color={lane.colour}
              highlighted={highlight.has('lanes') || highlight.has(`lane-${lane.name}`)}
              reducedMotion={reducedMotion}
            />
            {(['receiver', 'processor', 'exporter'] as const).map((station) => (
              <Block
                key={`${lane.name}-${station}`}
                position={[STATIONS_X[station], lane.shown ? 0.55 : HIDDEN_Y, lane.z]}
                size={[0.7, 0.5, 0.7]}
                color={lane.colour}
                highlighted={highlight.has(`${station}s`) || highlight.has(`lane-${lane.name}`)}
                reducedMotion={reducedMotion}
              />
            ))}
          </group>
        );
      })}

      {/* The span_metrics connector: a bridge from the traces lane over to the metrics lane */}
      <Block
        position={[STATIONS_X.exporter + 0.7, allSignals ? 0.9 : HIDDEN_Y, (LANE_Z.traces + LANE_Z.metrics) / 2]}
        size={[0.3, 0.2, LANE_Z.metrics - LANE_Z.traces]}
        color={palette.orange}
        highlighted={highlight.has('connector')}
        reducedMotion={reducedMotion}
      />

      {/* Sampling: a gate on the way to Tempo, which lets only some traces through */}
      <Block
        position={[STATIONS_X.exporter - 1.2, sampling ? 0.8 : HIDDEN_Y, split ? LANE_Z.sampled : LANE_Z.traces]}
        size={[0.3, 1, 0.9]}
        color={palette.pink}
        highlighted={highlight.has('sampler')}
        reducedMotion={reducedMotion}
      />
      {/* The second traces lane, fed by the forward connector, that carries only the sampled traces to Tempo */}
      <Block
        position={[(STATIONS_X.processor + STORES_X - 0.8) / 2, split ? 0.3 : HIDDEN_Y, LANE_Z.sampled]}
        size={[STORES_X - 0.8 - STATIONS_X.processor, 0.1, 0.2]}
        color={palette.teal}
        highlighted={highlight.has('forward')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[STATIONS_X.processor, split ? 0.3 : HIDDEN_Y, (LANE_Z.traces + LANE_Z.sampled) / 2]}
        size={[0.2, 0.1, LANE_Z.sampled - LANE_Z.traces]}
        color={palette.teal}
        highlighted={highlight.has('forward')}
        reducedMotion={reducedMotion}
      />

      {/* The three stores */}
      {stores.map((store) => (
        <Block
          key={`store-${store.name}`}
          position={[STORES_X, 0.6, store.z]}
          size={[1.4, 1.2, 1.2]}
          color={store.colour}
          highlighted={highlight.has('stores') || highlight.has(store.name)}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The Collector's own metrics: a gauge on its platform, port 8888 */}
      <Block
        position={[COLLECTOR_X - 2.6, healthShown ? 0.9 : HIDDEN_Y, 2.4]}
        size={[0.8, 1.4, 0.4]}
        color={palette.orange}
        highlighted={highlight.has('gauge')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
