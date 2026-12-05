import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Monitoring with Prometheus & Grafana · Dashboards with Grafana — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Prometheus, Loki and Tempo along the back, Grafana in the middle joined to each by a data source road, and a dashboard wall in front with three RED panels, a logs panel and a drop-down, loaded from a JSON file in a folder',
  fallback: {
    image: '/scenes/monitoring-with-prometheus-and-grafana-dashboards-with-grafana.svg',
    alt: 'A map of how Grafana builds the café\'s dashboard. Along the top, three stores: "Prometheus (PromQL)", "Loki (LogQL)" and "Tempo (TraceQL)". Arrows labelled "data source, uid" connect each to a box "Grafana", with a note "datasources.yaml: provisioned at start". Below Grafana is a dashboard titled "Café RED" with a drop-down "Service: cafe ▾" filled by "label_values(http_requests_total, job)", three panels in a row, "Rate: req/s by route", "Errors: % 5xx" and "Duration: p95 by route", and a wide "Errors in the logs" panel with a "View trace" link to Tempo. On the left, a folder "dashboards/" holds a file "cafe-red.json" with an arrow labelled "provider loads every 10 s" into Grafana, and a Git branch icon labelled "commit and review".',
  },
  initial: {
    camera: { position: [0, 7, 13], target: [0, 1, 0] },
    description:
      'Three stores stand along the back: orange Prometheus, yellow Loki and teal Tempo. Grafana, in pink, stands in the middle, and a dashboard wall rises in front of it.',
  },
  steps: {
    'data-sources': {
      camera: { position: [0, 6, 10], target: [0, 0.8, -2] },
      highlight: ['stores', 'grafana'],
      keyTerm: 'Data source',
      description:
        'The three stores and Grafana light up. Grafana holds none of the data itself; it asks each store when a panel needs it.',
    },
    'data-sources-as-code': {
      camera: { position: [0, 6, 10], target: [0, 0.8, -2] },
      highlight: ['roads', 'ds-file'],
      keyTerm: 'Provisioned data sources',
      description:
        'Three roads join Grafana to the stores, and a small slate card beside Grafana lights up: the data source file it reads when it starts.',
    },
    panels: {
      camera: { position: [0, 4, 8], target: [0, 1.5, 1.5] },
      highlight: ['panels'],
      keyTerm: 'Panel',
      description: 'Three yellow panels light up on the dashboard wall, each a query to Prometheus drawn as a picture.',
    },
    'build-a-dashboard': {
      camera: { position: [0, 4, 8], target: [0, 1.5, 1.5] },
      highlight: ['panels'],
      keyTerm: 'RED dashboard',
      description: 'The three panels stand in a row: Rate, Errors and Duration, read from left to right.',
    },
    variables: {
      camera: { position: [0, 4, 7], target: [0, 2.3, 1.5] },
      highlight: ['variable'],
      keyTerm: 'Variable',
      description:
        'A small violet drop-down appears above the panels. Choosing a service in it changes every panel below.',
    },
    'logs-and-traces': {
      camera: { position: [1, 4, 8], target: [1, 0.8, 1.5] },
      highlight: ['logs-panel', 'trace-link'],
      keyTerm: 'Logs panel',
      description:
        'A wide panel under the three graphs fills with log lines from Loki, and a teal link runs from one line back to Tempo.',
    },
    'dashboards-as-code': {
      camera: { position: [-3, 5, 9], target: [-3.5, 0.8, 1] },
      highlight: ['folder', 'file'],
      keyTerm: 'Dashboard provider',
      description:
        'On the left, a slate folder holds a yellow JSON file. Grafana loads every file in the folder and draws it on the wall.',
    },
    'change-the-code': {
      camera: { position: [-3, 5, 9], target: [-3.5, 0.8, 1] },
      highlight: ['file', 'git'],
      keyTerm: 'The file wins',
      description:
        'The JSON file lights up beside a small violet Git block: change the file, commit it, and Grafana loads the new version within 10 seconds.',
    },
  },
  hotspots: [],
});
