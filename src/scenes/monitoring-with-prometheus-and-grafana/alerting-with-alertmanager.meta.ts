import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Monitoring with Prometheus & Grafana · Alerting with Alertmanager — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'Prometheus on the left with its alerting rules and a state lamp, Alertmanager in the middle, and three pager receivers on the right: the café pager, the kitchen pager and café tickets',
  fallback: {
    image: '/scenes/monitoring-with-prometheus-and-grafana-alerting-with-alertmanager.svg',
    alt: 'How an alert travels. On the left, an orange box "Prometheus" holds the rule "KitchenSlow: p95 > 0.5s for 2m" and a row of three states, "inactive", "pending" and "firing". Below it, a grey box "promtool test rules" feeds made-up series to the rule and checks the alerts that come out. An orange arrow labelled "firing alerts" goes from Prometheus to a pink box "Alertmanager", which lists "route", "group", "inhibit" and "silence". From Alertmanager a routing tree branches to three receivers: "team=kitchen" to "kitchen-pager", "severity=ticket" to "cafe-tickets", and "everything else" to "cafe-pager". A grey bar labelled "silence: alertname=KitchenSlow, 1h" lies across the road to kitchen-pager. Above, "Grafana" reads both Prometheus and Alertmanager.',
  },
  initial: {
    camera: { position: [0, 8, 13], target: [0.5, 1, 0] },
    description:
      'An orange Prometheus block stands on the left with three yellow rule cards on top and a grey lamp. A pink Alertmanager block stands in the middle, and three pager blocks wait on the right: violet for the café, teal for the kitchen and yellow for tickets.',
  },
  steps: {
    'alerting-rules': {
      camera: { position: [-4.5, 5, 6], target: [-4.5, 1.2, 0] },
      highlight: ['rules', 'prometheus'],
      keyTerm: 'Alerting rule',
      description:
        'Prometheus\'s yellow rule cards light up. Each is a named PromQL question, such as "is the kitchen\'s 95th percentile over half a second?", that Prometheus asks every 10 seconds.',
    },
    'pending-and-firing': {
      camera: { position: [-3.5, 5, 6], target: [-4, 1.5, 0] },
      highlight: ['lamp'],
      keyTerm: 'Pending and firing',
      description:
        "The lamp on Prometheus turns yellow: the rule's answer is true, but not for 2 minutes yet, so the alert is pending and nobody is told.",
    },
    'test-with-promtool': {
      camera: { position: [-4.5, 5, 8], target: [-4.5, 0.6, 2.5] },
      highlight: ['promtool', 'rules'],
      keyTerm: 'promtool test rules',
      description:
        "In front of Prometheus, promtool's grey test bench feeds three orange made-up series into the rule and checks which alerts come out, and when.",
    },
    'fire-an-alert': {
      camera: { position: [0, 7, 11], target: [0.5, 0.8, 0] },
      highlight: ['lamp', 'to-alertmanager', 'wrong-road', 'receiver-cafe'],
      keyTerm: 'Firing alert and receiver',
      description:
        "The lamp turns orange: KitchenSlow is firing. The road to Alertmanager turns orange, and Alertmanager's only road leads to the violet café pager, even though this is the kitchen's alert.",
    },
    routing: {
      camera: { position: [4, 7, 8], target: [3.5, 0.5, 0] },
      highlight: ['routes', 'receivers'],
      keyTerm: 'Routing tree',
      description:
        "Alertmanager's road now branches at a junction into three: to the violet café pager, the teal kitchen pager and the yellow tickets box. Each branch is a route with its own matchers.",
    },
    grouping: {
      camera: { position: [1.5, 5, 7], target: [0.5, 1.8, 0] },
      highlight: ['group', 'alertmanager'],
      keyTerm: 'Grouping',
      description:
        'Three orange alerts stack up on top of Alertmanager into one bundle: alerts with the same name and service travel together as one notification.',
    },
    silences: {
      camera: { position: [4.5, 5, 6], target: [4, 0.4, 0] },
      highlight: ['silence', 'receiver-kitchen'],
      keyTerm: 'Silence',
      description:
        'A grey lid covers the road to the teal kitchen pager. The alert still fires, but Alertmanager sends nothing down that road until the silence ends.',
    },
    'alerts-in-grafana': {
      camera: { position: [-1, 8, 11], target: [-2, 2, 0] },
      highlight: ['grafana'],
      keyTerm: 'Alerting in Grafana',
      description:
        'A pink Grafana panel floats above Prometheus and Alertmanager, showing the rules, the alerts and the silences from both.',
    },
  },
  hotspots: [],
});
