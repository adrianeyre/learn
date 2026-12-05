import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Monitoring with Prometheus & Grafana · The Stack on Kubernetes — Scene data (no Three.js): per-Step camera and
 * descriptions, and the static fallback picture.
 */
export default defineSceneMeta({
  title:
    'A kind cluster as one large Node: the café namespace on the left with café, kitchen and traffic Pods, the monitoring namespace on the right with Prometheus, Loki, Grafana, kube-state-metrics and the Collector, and the API server at the back',
  fallback: {
    image: '/scenes/monitoring-with-prometheus-and-grafana-the-stack-on-kubernetes.svg',
    alt: 'A map of the monitoring stack on a kind cluster. A large box, "kind Node: learn-monitoring-control-plane", holds two namespaces. On the left, namespace "cafe": two Pods "cafe" with the annotations prometheus.io/scrape: "true" and prometheus.io/port: "8000", one Pod "kitchen" with the same annotations, and a Pod "traffic" with none. A dashed box "new cafe Pod (scaled up)" sits under the café Pods. At the back, "API server". On the right, namespace "monitoring": "Prometheus", "kube-state-metrics", "Loki", "Tempo", "Alertmanager", "Grafana" and "OpenTelemetry Collector (DaemonSet)". An orange arrow labelled "kubernetes_sd_configs: list and watch Pods" goes from Prometheus to the API server, and orange arrows labelled "scrape /metrics" go from Prometheus to each annotated Pod; the traffic Pod is crossed out, "dropped: no annotation". A teal arrow labelled "replicas, restarts, OOMKilled" goes from kube-state-metrics to the API server, and Prometheus scrapes kube-state-metrics and "cAdvisor (kubelet)". A yellow arrow labelled "/var/log/pods" goes from the Pods to the Collector, and another labelled "events (k8s_objects)" from the API server to the Collector, which sends both on to Loki. Grafana reads Prometheus and Loki. A note says: relabelling turns app into job, plus namespace and pod.',
  },
  initial: {
    camera: { position: [0, 9, 14], target: [0, 0.5, 0] },
    description:
      'A wide grey slab is the kind cluster’s one Node. On its left half stand the café’s violet Pods; on its right half stand the monitoring stack’s blocks: orange Prometheus, yellow Loki, pink Grafana, a small teal kube-state-metrics and the grey Collector. A tall slate API server stands at the back.',
  },
  steps: {
    'same-stack-new-home': {
      camera: { position: [0, 9, 14], target: [0, 0.5, 0] },
      highlight: ['cafe-namespace', 'monitoring-namespace'],
      keyTerm: 'Namespaces cafe and monitoring',
      description:
        'Two lighter mats on the Node light up: the café’s namespace on the left, holding its Pods, and the monitoring namespace on the right, holding the whole stack.',
    },
    'start-the-cluster': {
      camera: { position: [0, 11, 12], target: [0, 0, 0] },
      highlight: ['node', 'api'],
      keyTerm: 'kind cluster',
      description:
        'The grey Node slab and the slate API server light up: one container running a whole Kubernetes cluster, with every Pod standing on it.',
    },
    'discover-pods': {
      camera: { position: [-1, 7, 10], target: [-1, 0.5, -1] },
      highlight: ['prometheus', 'api', 'discovery'],
      keyTerm: 'kubernetes_sd_configs',
      description:
        'An orange road runs from Prometheus to the API server at the back: Prometheus asks it which Pods exist, and keeps watching for changes.',
    },
    relabelling: {
      camera: { position: [-3, 7, 9], target: [-3, 0.5, 0] },
      highlight: ['scraped', 'new-pod', 'scrape-roads'],
      keyTerm: 'Relabelling and job',
      description:
        'Orange roads run from Prometheus to each café and kitchen Pod, and a third café Pod rises from the floor and gets its own road at once. The traffic Pod has no road: it never asked to be scraped.',
    },
    'kubernetes-metrics': {
      camera: { position: [3, 7, 9], target: [2.5, 0.5, -1] },
      highlight: ['ksm', 'cadvisor', 'api'],
      keyTerm: 'kube-state-metrics and cAdvisor',
      description:
        'The small teal kube-state-metrics block lights up with a teal road to the API server, and a teal plate under the Pods lights up: cAdvisor, measuring what each container uses.',
    },
    'logs-and-events': {
      camera: { position: [2, 7, 10], target: [1.5, 0.5, 0] },
      highlight: ['collector', 'loki', 'log-roads'],
      keyTerm: 'DaemonSet and events',
      description:
        'Yellow roads run from the Pods and from the API server into the grey Collector, and one road runs on into yellow Loki: container output and the cluster’s events, both kept as logs.',
    },
    'debug-a-restart': {
      camera: { position: [-3, 6, 8], target: [-3, 0.5, 1] },
      highlight: ['bad-kitchen', 'ksm', 'loki'],
      keyTerm: 'OOMKilled',
      description:
        'A second, orange kitchen Pod stands beside the healthy one, shrunk and flattened: it keeps being killed for using too much memory. The old violet kitchen Pod carries on serving.',
    },
    'grafana-and-tidy-up': {
      camera: { position: [4, 8, 10], target: [4, 1.5, 0] },
      highlight: ['grafana', 'port-forward'],
      keyTerm: 'kubectl port-forward',
      description:
        'Pink Grafana lights up, with a thin pink road running from it out over the edge of the Node to your computer: the port-forward.',
    },
  },
  hotspots: [],
});
