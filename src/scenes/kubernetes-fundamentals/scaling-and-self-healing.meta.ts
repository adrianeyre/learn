import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes Fundamentals · Scaling & Self-healing — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'Café Pods that restart, get replaced and are added by a HorizontalPodAutoscaler under load',
  fallback: {
    image: '/scenes/kubernetes-fundamentals-scaling-and-self-healing.svg',
    alt: 'A cluster with two worker Nodes. On the first worker Node, next to the storage claim, sit five café Pods. One is marked "restarts: 1" because its container crashed and came back. Three are drawn with dashed outlines and marked "added" by the HorizontalPodAutoscaler. A Service sends requests to every Pod with solid arrows. On the second worker Node, a load Pod sends a stream of requests to the Service. metrics-server measures the Pods\' CPU and passes it to the HorizontalPodAutoscaler with a dotted arrow, and a dashed arrow from the HorizontalPodAutoscaler to the cafe Deployment shows it changing the number of replicas between 1 and 5.',
  },
  initial: {
    camera: { position: [0, 7.5, 10.5], target: [0, 0.5, 0] },
    description: 'A wide grey platform, the learn cluster, with two worker Nodes waiting for the café.',
  },
  steps: {
    'run-the-cafe': {
      camera: { position: [-1.5, 6, 9], target: [-1.5, 0.6, 0] },
      highlight: ['pod-1', 'pod-2', 'service'],
      keyTerm: 'Probe',
      description:
        'Two pink café Pods stand on the left worker Node, beside a small teal block: the storage claim. A violet Deployment board stands behind them, and a yellow bar in front, the cafe Service, has a line to each Pod. Each Pod has a small white light on top: its health checks.',
    },
    'restart-a-container': {
      camera: { position: [-2.5, 4.5, 6.5], target: [-2.5, 0.8, 0] },
      highlight: ['pod-1'],
      keyTerm: 'Restart count',
      description:
        'The first café Pod turns orange: its container has stopped. A small orange counter block now sits on top of it, for one restart. The Pod is the same Pod, in the same place: only the container inside it was restarted.',
    },
    readiness: {
      camera: { position: [-1.5, 5, 7.5], target: [-1.5, 0.7, 0.3] },
      highlight: ['pod-bad', 'service'],
      keyTerm: 'Readiness probe',
      description:
        "A third café Pod appears, see-through and with a dark light on top: it is running but not ready. The yellow Service has lines only to the two ready Pods, so no customer is sent to the one that isn't ready.",
    },
    'replace-and-scale': {
      camera: { position: [0, 6.5, 9.5], target: [-0.5, 0.6, 0] },
      highlight: ['pod-3', 'pod-4', 'node-2'],
      keyTerm: 'Scaling by hand',
      description:
        'Four café Pods now stand in a row on the left worker Node, all next to the storage claim. The right worker Node stays empty, because the storage claim can only be used from one Node.',
    },
    metrics: {
      camera: { position: [1, 6, 9], target: [0.5, 0.8, 0] },
      highlight: ['metrics-server', 'gauge-1', 'gauge-2'],
      keyTerm: 'metrics-server',
      description:
        'Back to two café Pods. A teal block, metrics-server, appears on the right worker Node. A short orange bar above each café Pod shows its CPU use: very low, because nobody is ordering.',
    },
    autoscale: {
      camera: { position: [0.5, 6.5, 10], target: [0, 0.8, 0] },
      highlight: ['hpa', 'load', 'pod-3', 'pod-4', 'pod-5'],
      keyTerm: 'HorizontalPodAutoscaler',
      description:
        'A yellow load Pod on the right worker Node sends a stream of requests into the Service. The CPU bars above the café Pods grow tall. An orange HorizontalPodAutoscaler board stands beside the Deployment and links to it, and three new café Pods appear until there are five. When the load stops, the HorizontalPodAutoscaler waits about five minutes, then takes Pods away again.',
    },
    'tidy-up': {
      camera: { position: [0, 7.5, 10.5], target: [0, 0.5, 0] },
      keyTerm: 'Delete the cluster',
      description: 'The whole cluster has gone. Only the empty floor is left: the Course is complete.',
    },
  },
  hotspots: [
    {
      id: 'restarted-pod',
      label: 'Restarted café Pod',
      explanation:
        'When a container stops or fails its liveness probe, the kubelet on its Node restarts it inside the same Pod and adds one to its restart count.',
      position: [-4, 1.6, 0],
    },
    {
      id: 'cafe-service',
      label: 'cafe Service',
      explanation:
        'The Service sends requests only to Pods whose readiness probe passes. A Pod that is not ready stays running but gets no customers until it is ready.',
      position: [-2, 0.9, 1.9],
    },
    {
      id: 'hpa-board',
      label: 'HorizontalPodAutoscaler',
      explanation:
        "Every 15 seconds the HPA compares the Pods' average CPU use with its 70% target and changes the Deployment's replicas, between 1 and 5. It needs metrics-server to measure the CPU.",
      position: [1.6, 2.2, -2.2],
    },
  ],
});
