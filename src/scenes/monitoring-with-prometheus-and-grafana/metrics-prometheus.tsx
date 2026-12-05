import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './metrics-prometheus.meta';

/**
 * Monitoring with Prometheus & Grafana · Metrics & Prometheus — the café and kitchen on the left with their /metrics
 * pages, Prometheus on the right with rows of time series. Later Steps add the scrape config and its two roads, a
 * counter, a gauge and a histogram behind the stage, extra series for high cardinality, and the Prometheus UI.
 */

const HIDDEN_Y = -2;
const SERVICES_X = -6;
const PAGES_X = -4.2;
const PROM_X = 1.5;
const SERIES_X = 3.6;
const CAFE_Z = -1.2;
const KITCHEN_Z = 1.2;
const KINDS_Z = -3.5;

/** Counter: only goes up. Gauge: up and down. Histogram: cumulative buckets. */
const COUNTER = [0.3, 0.6, 0.9, 1.2, 1.5];
const GAUGE = [0.6, 1.2, 0.4, 0.9, 0.5];
const BUCKETS = [0.4, 0.9, 1.3, 1.5, 1.5];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const configShown = stepId !== null && stepId !== 'time-series' && stepId !== 'metrics-page';
  const kindsShown = stepId === 'counters' || stepId === 'gauges' || stepId === 'histograms';
  const crowdShown = stepId === 'labels-and-cardinality';
  const uiShown = stepId === 'prometheus-ui';

  return (
    <>
      <Lights />
      <Floor size={24} />

      {/* The café and the kitchen, each with its /metrics page */}
      {[CAFE_Z, KITCHEN_Z].map((z) => (
        <group key={`service-${z}`}>
          <Block
            position={[SERVICES_X, 0.6, z]}
            size={[1.4, 1.2, 1.4]}
            color={palette.violet}
            highlighted={highlight.has('services')}
            reducedMotion={reducedMotion}
          />
          <Block
            position={[PAGES_X, 0.5, z]}
            size={[0.12, 1, 1]}
            color={palette.yellow}
            highlighted={highlight.has('pages')}
            reducedMotion={reducedMotion}
          />
        </group>
      ))}

      {/* Prometheus, with its scrape config card on top */}
      <Block
        position={[PROM_X, 0.8, 0]}
        size={[1.8, 1.6, 3]}
        color={palette.orange}
        highlighted={highlight.has('prometheus')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROM_X, configShown ? 1.7 : HIDDEN_Y, 0]}
        size={[1, 0.12, 1.4]}
        color={palette.slate}
        highlighted={highlight.has('config')}
        reducedMotion={reducedMotion}
      />

      {/* Two scrape roads: Prometheus pulls from each page */}
      {[CAFE_Z, KITCHEN_Z].map((z) => (
        <Block
          key={`road-${z}`}
          position={[(PAGES_X + PROM_X) / 2, configShown ? 0.3 : HIDDEN_Y, z]}
          size={[PROM_X - PAGES_X - 1, 0.1, 0.18]}
          color={palette.yellow}
          highlighted={highlight.has('roads')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Time series: one row per label set, one block per sample */}
      {[-1, -0.5, 0, 0.5, 1].map((z) =>
        [0, 1, 2, 3].map((i) => (
          <Block
            key={`series-${z}-${i}`}
            position={[SERIES_X + i * 0.4, 0.15, z]}
            size={[0.3, 0.3, 0.3]}
            color={palette.orange}
            highlighted={highlight.has('series')}
            reducedMotion={reducedMotion}
          />
        )),
      )}

      {/* High cardinality: a crowd of extra series */}
      {Array.from({ length: 40 }, (_, i) => (
        <Block
          key={`extra-${i}`}
          position={[SERIES_X + (i % 8) * 0.4, crowdShown ? 0.15 : HIDDEN_Y, 1.6 + Math.floor(i / 8) * 0.4]}
          size={[0.3, 0.3, 0.3]}
          color={palette.orange}
          highlighted={highlight.has('extra-series')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The three kinds of metric, behind the stage */}
      {COUNTER.map((h, i) => (
        <Block
          key={`counter-${i}`}
          position={[-3.5 + i * 0.45, kindsShown ? h / 2 : HIDDEN_Y, KINDS_Z]}
          size={[0.35, h, 0.35]}
          color={palette.orange}
          highlighted={highlight.has('counter')}
          reducedMotion={reducedMotion}
        />
      ))}
      {GAUGE.map((h, i) => (
        <Block
          key={`gauge-${i}`}
          position={[-0.9 + i * 0.45, kindsShown ? h / 2 : HIDDEN_Y, KINDS_Z]}
          size={[0.35, h, 0.35]}
          color={palette.teal}
          highlighted={highlight.has('gauge')}
          reducedMotion={reducedMotion}
        />
      ))}
      {BUCKETS.map((h, i) => (
        <Block
          key={`bucket-${i}`}
          position={[1.7 + i * 0.45, kindsShown ? h / 2 : HIDDEN_Y, KINDS_Z]}
          size={[0.35, h, 0.35]}
          color={palette.violet}
          highlighted={highlight.has('histogram')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* The Prometheus UI */}
      <Block
        position={[PROM_X + 1.5, uiShown ? 3 : HIDDEN_Y, 0]}
        size={[4, 1.2, 0.15]}
        color={palette.pink}
        highlighted={highlight.has('ui')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
