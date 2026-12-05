import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import type { Vec3 } from '../../lib/scene/orbit';
import meta from './from-principles-to-a-stack.meta';

/**
 * Monitoring with Prometheus & Grafana · From Principles to a Stack — the café and kitchen on the left, the
 * OpenTelemetry Collector in the middle, Prometheus, Loki and Tempo on the right, Grafana above them and
 * Alertmanager beside Prometheus. Logs, metrics and a trace start beside the café, then move into their stores.
 */

const HIDDEN_Y = -2;
const SERVICES_X = -5;
const COLLECTOR_X = -1;
const STORES_X = 3;
const CAFE_Z = -1;
const KITCHEN_Z = 1.8;
/** Each store's row, and its colour: Prometheus (metrics), Loki (logs), Tempo (traces). */
const PROM_Z = -2.5;
const LOKI_Z = 0;
const TEMPO_Z = 2.5;
const STORE_TOP = 1.2;

/** Where each signal is: beside the services (first shot), or on top of its store (every shot after). */
function signalSpot(atStore: boolean, z: number, beside: number): Vec3 {
  return atStore ? [STORES_X, STORE_TOP, z] : [SERVICES_X + 1.7, 0, beside];
}

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const shown = stepId !== null;
  const atStore = shown && stepId !== 'three-signals';
  const traceShown = stepId === 'follow-the-orders';
  const signalsLit = highlight.has('signals');
  const storesLit = highlight.has('stores');

  const logs = signalSpot(atStore, LOKI_Z, 0);
  const metrics = signalSpot(atStore, PROM_Z, -1.6);
  const spans = signalSpot(atStore, TEMPO_Z, 1.6);

  return (
    <>
      <Lights />
      <Floor size={22} />

      {/* The café and the kitchen, joined by the café's POST /tickets call */}
      {[CAFE_Z, KITCHEN_Z].map((z) => (
        <Block
          key={`service-${z}`}
          position={[SERVICES_X, 0.6, z]}
          size={[1.6, 1.2, 1.6]}
          color={palette.violet}
          highlighted={highlight.has('services')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[SERVICES_X, 0.6, (CAFE_Z + KITCHEN_Z) / 2]}
        size={[0.15, 0.15, KITCHEN_Z - CAFE_Z - 1.6]}
        color={palette.slate}
        reducedMotion={reducedMotion}
      />

      {/* The OpenTelemetry Collector, with the log and span roads into it and out to Loki and Tempo */}
      <Block
        position={[COLLECTOR_X, 0.7, 0.4]}
        size={[1.6, 1.4, 3.2]}
        color={palette.slate}
        highlighted={highlight.has('collector')}
        reducedMotion={reducedMotion}
      />
      {[
        { from: SERVICES_X + 0.8, to: COLLECTOR_X - 0.8, z: 0.2, colour: palette.yellow },
        { from: SERVICES_X + 0.8, to: COLLECTOR_X - 0.8, z: 1.2, colour: palette.teal },
        { from: COLLECTOR_X + 0.8, to: STORES_X - 0.9, z: LOKI_Z, colour: palette.yellow },
        { from: COLLECTOR_X + 0.8, to: STORES_X - 0.9, z: TEMPO_Z, colour: palette.teal },
      ].map(({ from, to, z, colour }) => (
        <Block
          key={`road-${from}-${z}`}
          position={[(from + to) / 2, 0.3, z]}
          size={[to - from, 0.1, 0.18]}
          color={colour}
          highlighted={highlight.has('collector')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Prometheus's scrape: an orange line from Prometheus back to the café, past the Collector */}
      <Block
        position={[(SERVICES_X + STORES_X) / 2, 1.6, PROM_Z]}
        size={[STORES_X - SERVICES_X - 1.8, 0.1, 0.18]}
        color={palette.orange}
        highlighted={highlight.has('scrape')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[SERVICES_X + 0.1, 1.6, (PROM_Z + CAFE_Z) / 2 - 0.2]}
        size={[0.18, 0.1, CAFE_Z - PROM_Z - 0.4]}
        color={palette.orange}
        highlighted={highlight.has('scrape')}
        reducedMotion={reducedMotion}
      />

      {/* The three stores: Prometheus, Loki and Tempo */}
      {[
        { z: PROM_Z, colour: palette.orange },
        { z: LOKI_Z, colour: palette.yellow },
        { z: TEMPO_Z, colour: palette.teal },
      ].map(({ z, colour }) => (
        <Block
          key={`store-${z}`}
          position={[STORES_X, STORE_TOP / 2, z]}
          size={[1.8, STORE_TOP, 1.8]}
          color={colour}
          highlighted={storesLit}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Grafana above and behind the stores, with a line down to each one */}
      <Block
        position={[STORES_X, 3.6, -0.2]}
        size={[2.4, 1.2, 6.6]}
        color={palette.pink}
        highlighted={highlight.has('grafana')}
        reducedMotion={reducedMotion}
      />
      {[PROM_Z, LOKI_Z, TEMPO_Z].map((z) => (
        <Block
          key={`reads-${z}`}
          position={[STORES_X, 2.1, z]}
          size={[0.12, 1.8, 0.12]}
          color={palette.slate}
          highlighted={highlight.has('grafana')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Alertmanager beside Prometheus, and the pager it notifies */}
      <Block
        position={[STORES_X + 1.8, 0.2, PROM_Z]}
        size={[1.8, 0.1, 0.18]}
        color={palette.pink}
        highlighted={highlight.has('alertmanager')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[STORES_X + 3.2, 0.5, PROM_Z]}
        size={[1.2, 1, 1.2]}
        color={palette.pink}
        highlighted={highlight.has('alertmanager')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[STORES_X + 4.6, 0.3, PROM_Z]}
        size={[0.6, 0.6, 0.6]}
        color={palette.slate}
        highlighted={highlight.has('alertmanager')}
        reducedMotion={reducedMotion}
      />

      {/* The signals: a pile of log lines, metric bars and a trace */}
      {[0, 1, 2].map((i) => (
        <Block
          key={`log-${i}`}
          position={shown ? [logs[0], logs[1] + 0.08 + i * 0.18, logs[2]] : [logs[0], HIDDEN_Y, logs[2]]}
          size={[1, 0.12, 0.7]}
          color={palette.yellow}
          highlighted={signalsLit}
          reducedMotion={reducedMotion}
        />
      ))}
      {[0.5, 0.9, 0.3].map((h, i) => (
        <Block
          key={`metric-${i}`}
          position={[metrics[0] - 0.4 + i * 0.4, shown ? metrics[1] + h / 2 : HIDDEN_Y, metrics[2]]}
          size={[0.3, h, 0.3]}
          color={palette.orange}
          highlighted={signalsLit}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[spans[0], shown ? spans[1] + 0.15 : HIDDEN_Y, spans[2]]}
        size={[1.4, 0.2, 0.5]}
        color={palette.teal}
        highlighted={signalsLit || highlight.has('trace')}
        reducedMotion={reducedMotion}
      />

      {/* One order's trace in Tempo: the kitchen's span inside the café's */}
      <Block
        position={[STORES_X + 0.2, traceShown ? STORE_TOP + 0.45 : HIDDEN_Y, TEMPO_Z]}
        size={[0.9, 0.2, 0.5]}
        color={palette.violet}
        highlighted={highlight.has('trace')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
