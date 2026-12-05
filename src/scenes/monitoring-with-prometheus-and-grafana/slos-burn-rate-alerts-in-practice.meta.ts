import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Monitoring with Prometheus & Grafana · SLOs & Burn-Rate Alerts in Practice — Scene data (no Three.js): per-Step
 * camera and descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'The café on the left, Prometheus in the middle with seven recording-rule bars for its time windows, two burn-rate alerts and Alertmanager on the right, and a tall yellow tank for the error budget',
  fallback: {
    image: '/scenes/monitoring-with-prometheus-and-grafana-slos-burn-rate-alerts-in-practice.svg',
    alt: 'A map of the café\'s SLO from metrics to alerts. On the left, "café" with its counter http_requests_total{status}. An arrow labelled "scrape" goes to "Prometheus". Inside Prometheus, "SLI = 5xx ÷ all requests" feeds seven recording rules, cafe:http_errors:ratio_rate5m, 30m, 1h, 2h, 6h, 1d and 3d, drawn as bars. Two alert boxes read the bars in pairs: "CafeErrorBudgetBurnFast, severity: page: 1h and 5m over 14.4 × 0.005, or 6h and 30m over 6 × 0.005" and "CafeErrorBudgetBurnSlow, severity: ticket: 1d and 2h over 3 × 0.005, or 3d and 6h over 1 × 0.005". Both go to "Alertmanager", which routes the page to "cafe-pager" and the ticket to "cafe-tickets". A box "promtool check rules and test rules" points at the rule file. On the right, a tank labelled "Error budget: 0.5% of requests over 30 days" is partly drained, and "Grafana: Café SLO" shows four panels: Availability (30 days), Error budget left, Burn rate (1 hour) and Burn rate by window.',
  },
  initial: {
    camera: { position: [0, 7, 13], target: [0, 1, 0] },
    description:
      'The violet café stands on the left. In the middle is orange Prometheus. On the right stand slate Alertmanager and a tall, full yellow tank: the café’s error budget.',
  },
  steps: {
    'the-cafes-slo': {
      camera: { position: [3, 6, 10], target: [3, 1.5, 0] },
      highlight: ['budget', 'cafe'],
      keyTerm: 'SLO and error budget',
      description:
        'The café and the tall yellow tank light up. The tank is the error budget: the 0.5% of requests that may fail in 30 days, full to the top.',
    },
    'measure-the-sli': {
      camera: { position: [-4, 5, 8], target: [-4, 0.8, 0] },
      highlight: ['cafe', 'requests'],
      keyTerm: 'SLI: error ratio',
      description:
        'A row of small violet request blocks runs from the café towards Prometheus. A few of them are orange: the failed requests. The SLI is the orange ones divided by all of them.',
    },
    'recording-rules': {
      camera: { position: [0, 5, 9], target: [0, 1, 0] },
      highlight: ['windows'],
      keyTerm: 'Recording rules',
      description:
        'Seven teal bars rise beside Prometheus, one for each window from 5 minutes to 3 days, each a saved recording rule.',
    },
    'burn-rate-windows': {
      camera: { position: [0, 5, 9], target: [0, 1, 0] },
      highlight: ['window-pairs'],
      keyTerm: 'Long and short windows',
      description:
        'The teal bars light up in pairs, a long window with its short one: 1 hour with 5 minutes, 6 hours with 30 minutes, 1 day with 2 hours, and 3 days with 6 hours.',
    },
    'burn-rate-alerts': {
      camera: { position: [2.5, 5, 9], target: [2.5, 1, 0] },
      highlight: ['alerts', 'alertmanager'],
      keyTerm: 'Multi-window burn-rate alerts',
      description:
        'Two alert blocks appear between Prometheus and Alertmanager: a pink one for a fast burn that pages someone, and a yellow one for a slow burn that opens a ticket.',
    },
    'test-the-rules': {
      camera: { position: [0, 6, 9], target: [0.5, 1, 0] },
      highlight: ['promtool', 'windows', 'alerts'],
      keyTerm: 'promtool test rules',
      description:
        'A small slate promtool block stands in front of the rules and alerts, checking them with pretend series before they are loaded.',
    },
    'watch-it-burn': {
      camera: { position: [4, 6, 10], target: [4, 1.2, 0] },
      highlight: ['budget', 'alerts', 'receivers'],
      keyTerm: 'Fast burn',
      description:
        'The yellow tank drains quickly, the pink fast-burn alert lights up, and Alertmanager passes it to the pink pager, while the slow-burn ticket waits in the yellow tray beside it.',
    },
    'slo-dashboard': {
      camera: { position: [5, 7, 10], target: [5, 2, 0] },
      highlight: ['grafana', 'budget'],
      keyTerm: 'SLO dashboard',
      description:
        'A pink Grafana panel rises above the tank and the alerts, showing the budget left and the burn rate by window, read from the same recording rules.',
    },
  },
  hotspots: [],
});
