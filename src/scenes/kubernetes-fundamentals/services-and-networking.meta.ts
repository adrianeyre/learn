import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes Fundamentals · Services & Networking — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A Service giving the café Pods one stable address and sharing requests between them',
  fallback: {
    image: '/scenes/kubernetes-fundamentals-services-and-networking.svg',
    alt: 'A client Pod calls the Service named cafe at http://cafe/. The Service selects Pods with the label app.kubernetes.io/name=learn-cafe and shares requests between the three café Pods on two worker Nodes. A fourth Pod relabelled off-duty does not match the selector, so it gets no traffic.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
    description: 'A wide grey platform, the learn cluster, with two teal pads on it: the two worker Nodes.',
  },
  steps: {
    'pod-ips-change': {
      camera: { position: [0, 5.5, 8], target: [0, 0.6, -0.6] },
      highlight: ['pod-3'],
      keyTerm: 'Pod IP address',
      description:
        'Three pink café Pods sit on the two teal worker Nodes. A faded Pod lies on the floor in front: it was deleted. Its glowing replacement stands on the right-hand Node with a new IP address.',
    },
    'create-a-service': {
      camera: { position: [0, 6, 8.5], target: [0, 0.6, 0.4] },
      highlight: ['service', 'links'],
      keyTerm: 'Service',
      description:
        'A long purple bar, the cafe Service, appears in front of the Nodes. A purple line runs from it to each of the three Pods: one stable address in front of Pods that come and go.',
    },
    'reach-by-name': {
      camera: { position: [1.5, 5, 8.5], target: [0, 0.6, 1] },
      highlight: ['client', 'links'],
      keyTerm: 'DNS name',
      description:
        'A yellow client Pod stands in front of the Service and calls it by the name cafe. Each request goes through the Service to one of the three Pods, sometimes one, sometimes another.',
    },
    'port-forward': {
      camera: { position: [-3, 5, 8], target: [-1.4, 0.5, 1] },
      highlight: ['port-forward'],
      keyTerm: 'Port-forward',
      description:
        'The client has gone. A yellow plug on the front edge, port 8000 on your computer, has one yellow line running under the Service straight to a single Pod. Every request through it reaches that same Pod.',
    },
    'labels-and-selectors': {
      camera: { position: [-1.5, 5.5, 8], target: [-1, 0.6, -0.4] },
      highlight: ['off-duty', 'pod-4'],
      keyTerm: 'Label selector',
      description:
        'One Pod has turned grey and stepped back: it was relabelled off-duty, so its line to the Service is gone. A new pink Pod, glowing, has appeared on the right-hand Node with its own line, so the Service still reaches three Pods.',
    },
    'service-types': {
      camera: { position: [0, 6.5, 9.5], target: [0, 0.5, 0] },
      highlight: ['node-ports', 'service'],
      keyTerm: 'Service type',
      description:
        'Two orange plugs appear on the outer edges of the cluster, one on each worker Node, showing how a NodePort Service would open a port on every Node. The purple Service in front stays a ClusterIP Service, reachable only inside the cluster.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['cluster'],
      keyTerm: 'Clean up',
      description:
        'The Service, the Deployment and every café Pod, including the grey off-duty one, are gone. Only the cluster and its two worker Nodes are left.',
    },
  },
  hotspots: [
    {
      id: 'service',
      label: 'Service: cafe',
      explanation:
        'A ClusterIP Service. It has one IP address and the DNS name cafe (in full, cafe.default.svc.cluster.local) that never change, and it shares requests between the Pods its selector matches.',
      position: [0, 1.4, 1.6],
    },
    {
      id: 'selector',
      label: 'Selector',
      explanation:
        'The Service sends traffic to every ready Pod with the label app.kubernetes.io/name=learn-cafe. Change a Pod’s label and it drops out of the Service’s EndpointSlice.',
      position: [2.3, 1.3, -0.4],
    },
    {
      id: 'worker-node',
      label: 'Worker Node',
      explanation:
        'Each worker Node runs some of the café Pods. Every Pod gets its own IP address, but it changes whenever the Pod is replaced, which is why you call the Service instead.',
      position: [-2.3, 0.5, 0.4],
    },
  ],
});
