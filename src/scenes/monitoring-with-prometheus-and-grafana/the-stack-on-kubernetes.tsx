import { Block, Floor, Lights, palette } from '../../components/scene/primitives';
import { defineScene } from '../../lib/scene/types';
import type { SceneModelProps } from '../../lib/scene/types';
import meta from './the-stack-on-kubernetes.meta';

/**
 * Monitoring with Prometheus & Grafana · The Stack on Kubernetes — one kind Node with the café's namespace on the
 * left and the monitoring namespace on the right, and the API server at the back. Later Steps add Prometheus's
 * discovery and scrape roads, a third café Pod, kube-state-metrics and cAdvisor, the Collector's log roads, an
 * OOMKilled kitchen Pod and Grafana's port-forward.
 */

const HIDDEN_Y = -2;
const MAT = '#d9d2f5';
const ROAD_Y = 0.3;
const CAFE_ROW_Z = -0.8;
const KITCHEN_ROW_Z = 1.2;
const LOG_ROW_Z = 2.4;
const API: [number, number, number] = [0, 1.2, -3.2];
const PROMETHEUS_X = 2;
const COLLECTOR_X = 4;
const LOKI_X = 5.6;
const GRAFANA: [number, number, number] = [5.6, 1, -0.8];

/** The café's Pods that ask to be scraped: two café Pods and the kitchen. */
const SCRAPED: [number, number][] = [
  [-5, CAFE_ROW_Z],
  [-3.5, CAFE_ROW_Z],
  [-5, KITCHEN_ROW_Z],
];

function Model({ stepId, highlight, reducedMotion }: SceneModelProps) {
  const discovering = stepId === 'discover-pods';
  const scraping = stepId === 'relabelling';
  const measuring = stepId === 'kubernetes-metrics' || stepId === 'debug-a-restart';
  const logging = stepId === 'logs-and-events';
  const debugging = stepId === 'debug-a-restart';
  const forwarding = stepId === 'grafana-and-tidy-up';

  return (
    <>
      <Lights />
      <Floor size={22} />

      {/* The kind Node, and the API server at the back */}
      <Block
        position={[0, 0.1, 0]}
        size={[15, 0.2, 8.4]}
        color={palette.slate}
        highlighted={highlight.has('node')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={API}
        size={[2, 2.4, 1]}
        color={palette.slate}
        highlighted={highlight.has('api')}
        reducedMotion={reducedMotion}
      />

      {/* The two namespaces, as lighter mats on the Node */}
      <Block
        position={[-3.6, 0.24, 0.8]}
        size={[6, 0.08, 4.6]}
        color={MAT}
        highlighted={highlight.has('cafe-namespace')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[3.9, 0.24, 0.8]}
        size={[6.2, 0.08, 4.6]}
        color={MAT}
        highlighted={highlight.has('monitoring-namespace')}
        reducedMotion={reducedMotion}
      />

      {/* cAdvisor in the kubelet: a teal plate under the café's Pods */}
      <Block
        position={[-3.6, measuring ? 0.3 : HIDDEN_Y, 0.4]}
        size={[5.2, 0.04, 3.4]}
        color={palette.teal}
        highlighted={highlight.has('cadvisor')}
        reducedMotion={reducedMotion}
      />

      {/* The café's Pods: two café Pods and the kitchen ask to be scraped; traffic doesn't */}
      {SCRAPED.map(([x, z]) => (
        <Block
          key={`pod-${x}-${z}`}
          position={[x, 0.8, z]}
          size={[1, 1, 1]}
          color={palette.violet}
          highlighted={highlight.has('scraped')}
          reducedMotion={reducedMotion}
        />
      ))}
      <Block
        position={[-2, scraping ? 0.8 : HIDDEN_Y, CAFE_ROW_Z]}
        size={[1, 1, 1]}
        color={palette.violet}
        highlighted={highlight.has('new-pod')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-2, 0.7, LOG_ROW_Z]}
        size={[0.8, 0.8, 0.8]}
        color={palette.violet}
        highlighted={false}
        reducedMotion={reducedMotion}
      />
      {/* The new kitchen Pod that keeps being OOMKilled */}
      <Block
        position={[-3.5, debugging ? 0.45 : HIDDEN_Y, KITCHEN_ROW_Z]}
        size={[1, 0.3, 1]}
        color={palette.orange}
        highlighted={highlight.has('bad-kitchen')}
        reducedMotion={reducedMotion}
      />

      {/* The monitoring stack */}
      <Block
        position={[PROMETHEUS_X, 0.9, CAFE_ROW_Z]}
        size={[1.4, 1.4, 1.4]}
        color={palette.orange}
        highlighted={highlight.has('prometheus')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[PROMETHEUS_X, 0.55, KITCHEN_ROW_Z + 0.4]}
        size={[0.8, 0.7, 0.8]}
        color={palette.teal}
        highlighted={highlight.has('ksm')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[COLLECTOR_X, 0.7, LOG_ROW_Z - 0.4]}
        size={[1.2, 1, 1.2]}
        color={palette.slate}
        highlighted={highlight.has('collector')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[LOKI_X, 0.8, LOG_ROW_Z - 0.4]}
        size={[1.2, 1.2, 1.2]}
        color={palette.yellow}
        highlighted={highlight.has('loki')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={GRAFANA}
        size={[1.4, 1.4, 1.4]}
        color={palette.pink}
        highlighted={highlight.has('grafana')}
        reducedMotion={reducedMotion}
      />

      {/* Discovery: Prometheus asks the API server which Pods exist */}
      <Block
        position={[PROMETHEUS_X, discovering ? ROAD_Y : HIDDEN_Y, -2.35]}
        size={[0.18, 0.1, 2.3]}
        color={palette.orange}
        highlighted={highlight.has('discovery')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[1.5, discovering ? ROAD_Y : HIDDEN_Y, API[2]]}
        size={[1, 0.1, 0.18]}
        color={palette.orange}
        highlighted={highlight.has('discovery')}
        reducedMotion={reducedMotion}
      />

      {/* Scrape roads: from Prometheus along the café row and the kitchen row */}
      <Block
        position={[-1.5, scraping ? ROAD_Y : HIDDEN_Y, CAFE_ROW_Z]}
        size={[6.4, 0.1, 0.18]}
        color={palette.orange}
        highlighted={highlight.has('scrape-roads')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[-1.5, scraping ? ROAD_Y : HIDDEN_Y, KITCHEN_ROW_Z]}
        size={[6.4, 0.1, 0.18]}
        color={palette.orange}
        highlighted={highlight.has('scrape-roads')}
        reducedMotion={reducedMotion}
      />

      {/* kube-state-metrics watches the API server */}
      <Block
        position={[1, measuring ? ROAD_Y : HIDDEN_Y, -1]}
        size={[0.18, 0.1, 4.4]}
        color={palette.teal}
        highlighted={highlight.has('ksm')}
        reducedMotion={reducedMotion}
      />

      {/* Log roads: container output from the Pods, and events from the API server, into the Collector, then Loki */}
      <Block
        position={[-0.6, logging ? ROAD_Y : HIDDEN_Y, LOG_ROW_Z - 0.4]}
        size={[8.4, 0.1, 0.18]}
        color={palette.yellow}
        highlighted={highlight.has('log-roads')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[3.2, logging ? ROAD_Y : HIDDEN_Y, -0.65]}
        size={[0.18, 0.1, 5.1]}
        color={palette.yellow}
        highlighted={highlight.has('log-roads')}
        reducedMotion={reducedMotion}
      />
      <Block
        position={[4.8, logging ? ROAD_Y : HIDDEN_Y, LOG_ROW_Z - 0.4]}
        size={[0.6, 0.1, 0.18]}
        color={palette.yellow}
        highlighted={highlight.has('log-roads')}
        reducedMotion={reducedMotion}
      />

      {/* Grafana's port-forward, out over the edge of the Node to your computer */}
      <Block
        position={[7.4, forwarding ? 0.6 : HIDDEN_Y, GRAFANA[2]]}
        size={[2.2, 0.1, 0.18]}
        color={palette.pink}
        highlighted={highlight.has('port-forward')}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export default defineScene({ ...meta, Model });
