import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './collecting-logs-with-loki.meta';

/**
 * Monitoring with Prometheus & Grafana · Collecting Logs with Loki — the café and kitchen on the left with their log
 * files, the OpenTelemetry Collector in the middle and Loki on the right: two drawers (one stream per service) and a
 * small index. Later Steps add fifty one-line streams, the lines a LogQL query keeps, the counts it makes, and
 * Grafana with its link to Tempo.
 */

const HIDDEN_Y = -2;
const SERVICES_X = -6;
const FILES_X = -4.4;
const COLLECTOR_X = -1.5;
const LOKI_X = 2.5;
const INDEX_X = 1.2;
const RESULTS_X = 5;
const CAFE_Z = -1.2;
const KITCHEN_Z = 1.2;
const DRAWER_Z = [-0.8, 0.8] as const;

/** The lines each LogQL Step keeps beside Loki: a few filtered lines, then the two failed requests. */
const FILTERED_LINES = [-1.2, -0.6, 0, 0.6];
const FAILED_LINES = [-0.3, 0.3];
/** count_over_time as bars: matching lines in each stretch of time. */
const COUNTS = [0.4, 0.9, 0.6, 1.3, 0.8];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const badShown = stepId === 'cardinality';
  const filtered = stepId === 'logql-selectors';
  const parsed = stepId === 'logql-json' || stepId === 'logs-in-grafana';
  const counted = stepId === 'logql-metrics';
  const grafanaShown = stepId === 'logs-in-grafana';
  const indexDepth = badShown ? 5.2 : 2.6;

  return (
    <>
      <Lights />
      <Floor size={24} />

      {/* The café and the kitchen, each with its log file of same-shaped JSON lines */}
      {[CAFE_Z, KITCHEN_Z].map((z) => (
        <group key={`service-${z}`}>
          <Block
            position={[SERVICES_X, 0.6, z]}
            size={[1.4, 1.2, 1.4]}
            color={palette.violet}
            highlighted={highlight.has('services')}
            reducedMotion={reducedMotion}
          />
          {[0, 1, 2, 3].map((i) => (
            <Block
              key={`line-${i}`}
              position={[FILES_X, 0.08 + i * 0.16, z]}
              size={[1, 0.1, 0.8]}
              color={palette.yellow}
              highlighted={highlight.has('files')}
              reducedMotion={reducedMotion}
            />
          ))}
        </group>
      ))}

      {/* The OpenTelemetry Collector, with roads in from both files and one road on to Loki */}
      <Block
        position={[COLLECTOR_X, 0.7, 0]}
        size={[1.6, 1.4, 3]}
        color={palette.slate}
        highlighted={highlight.has('collector')}
        reducedMotion={reducedMotion}
      />
      {[
        { from: FILES_X + 0.5, to: COLLECTOR_X - 0.8, z: CAFE_Z },
        { from: FILES_X + 0.5, to: COLLECTOR_X - 0.8, z: KITCHEN_Z },
        { from: COLLECTOR_X + 0.8, to: INDEX_X - 0.2, z: 0 },
      ].map(({ from, to, z }) => (
        <Block
          key={`road-${from}-${z}`}
          position={[(from + to) / 2, 0.3, z]}
          size={[to - from, 0.1, 0.18]}
          color={palette.yellow}
          highlighted={highlight.has('roads')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Loki: the index (labels only) in front, and one drawer per stream behind it */}
      <Block
        position={[INDEX_X, 0.3, badShown ? 1.3 : 0]}
        size={[0.4, 0.6, indexDepth]}
        color={palette.slate}
        highlighted={highlight.has('index')}
        reducedMotion={reducedMotion}
      />
      {DRAWER_Z.map((z, i) => (
        <Block
          key={`drawer-${z}`}
          position={[LOKI_X, 0.5, z]}
          size={[1.8, 1, 1.4]}
          color={palette.yellow}
          highlighted={highlight.has('streams') || (i === 0 && highlight.has('cafe-stream'))}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Fifty one-line streams, one for each order id made into a label */}
      {Array.from({ length: 50 }, (_, i) => {
        const x = LOKI_X - 0.8 + (i % 5) * 0.42;
        const z = 1.9 + Math.floor(i / 5) * 0.42;
        return (
          <Block
            key={`bad-${i}`}
            position={[x, badShown ? 0.15 : HIDDEN_Y, z]}
            size={[0.3, 0.3, 0.3]}
            color={palette.orange}
            highlighted={highlight.has('bad-streams')}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* What a LogQL query keeps: filtered lines, then the two failed requests with their trace ids */}
      {FILTERED_LINES.map((z) => (
        <Block
          key={`filtered-${z}`}
          position={[RESULTS_X, filtered ? 0.1 : HIDDEN_Y, z]}
          size={[1.4, 0.12, 0.36]}
          color={palette.yellow}
          highlighted={highlight.has('results')}
          reducedMotion={reducedMotion}
        />
      ))}
      {FAILED_LINES.map((z) => (
        <group key={`failed-${z}`}>
          {[0, 1, 2].map((f) => (
            <Block
              key={`field-${f}`}
              position={[RESULTS_X - 0.5 + f * 0.42, parsed ? 0.1 : HIDDEN_Y, z]}
              size={[0.36, 0.12, 0.36]}
              color={palette.yellow}
              highlighted={highlight.has('results')}
              reducedMotion={reducedMotion}
            />
          ))}
          <Block
            position={[RESULTS_X + 0.8, parsed ? 0.1 : HIDDEN_Y, z]}
            size={[0.36, 0.12, 0.36]}
            color={palette.teal}
            highlighted={highlight.has('results') || highlight.has('tempo')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* count_over_time: one bar for each stretch of time */}
      {COUNTS.map((h, i) => (
        <Block
          key={`count-${i}`}
          position={[RESULTS_X, counted ? h / 2 : HIDDEN_Y, -1.2 + i * 0.6]}
          size={[0.4, h, 0.4]}
          color={palette.orange}
          highlighted={highlight.has('counts')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Grafana over Loki, and the trace id's link on to Tempo */}
      <Block
        position={[LOKI_X + 1.2, grafanaShown ? 2.8 : HIDDEN_Y, 0]}
        size={[4.2, 1, 3]}
        color={palette.pink}
        highlighted={highlight.has('grafana')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[RESULTS_X + 1.8, grafanaShown ? 0.3 : HIDDEN_Y, 0.3]}
        size={[1.6, 0.1, 0.18]}
        color={palette.teal}
        highlighted={highlight.has('tempo')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[RESULTS_X + 3.2, grafanaShown ? 0.6 : HIDDEN_Y, 0.3]}
        size={[1.2, 1.2, 1.2]}
        color={palette.teal}
        highlighted={highlight.has('tempo')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
