import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes Fundamentals · Cluster Anatomy — Scene data (no Three.js): per-Step
 * camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A Kubernetes cluster: the control plane and two worker Nodes',
  fallback: {
    image: '/scenes/kubernetes-fundamentals-cluster-anatomy.svg',
    alt: 'The learn cluster has three Nodes. The control-plane Node holds the API server, etcd, the scheduler and the controller manager, inside the kube-system namespace. Two worker Nodes each run a kubelet and kube-proxy. The API server sends a new café Pod, in the default namespace, to the kubelet on learn-worker.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
    description: 'Three grey platforms stand side by side: the Nodes of the learn cluster.',
  },
  steps: {
    'meet-the-cluster': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['control-plane-node', 'worker-1', 'worker-2'],
      keyTerm: 'Node',
      description:
        'Three grey platforms light up: the Nodes. The wide one on the left is the control-plane Node. The two on the right are worker Nodes, learn-worker and learn-worker2. With kind, each is a Docker container.',
    },
    'control-plane': {
      camera: { position: [-3.2, 4.5, 6], target: [-3.2, 0.6, 0] },
      highlight: ['api-server', 'etcd', 'scheduler', 'controller-manager'],
      keyTerm: 'Control plane',
      description:
        'Close-up of the control-plane Node. A tall purple block at the front is the API server. Behind it sit three cubes: etcd (teal), the controller manager (pink) and the scheduler (orange).',
    },
    'worker-nodes': {
      camera: { position: [2.1, 4.5, 6.5], target: [2.1, 0.5, 0] },
      highlight: ['kubelet-1', 'kubelet-2'],
      keyTerm: 'kubelet',
      description:
        'Close-up of the two worker Nodes. Each has a flat yellow bar at the front, its kubelet, and a small teal cube, kube-proxy. The control-plane Node has a kube-proxy too.',
    },
    namespaces: {
      camera: { position: [0, 7.5, 8.5], target: [0, 0.5, 0] },
      highlight: ['ns-kube-system', 'ns-default'],
      keyTerm: 'Namespace',
      description:
        'Two see-through sheets lie over the cluster. A purple sheet, kube-system, covers the control plane parts. A yellow sheet, default, spans the worker Nodes: it is where your own objects go.',
    },
    'follow-a-request': {
      camera: { position: [-0.5, 5.5, 8], target: [-0.8, 0.6, 0] },
      highlight: ['request-link', 'scheduler', 'cafe-pod'],
      keyTerm: 'Scheduling',
      description:
        'A yellow line runs from the API server across to the kubelet on learn-worker. The scheduler glows: it picked that Node. A pink café Pod now stands on learn-worker.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['worker-1'],
      keyTerm: 'Clean up',
      description:
        'The café Pod is gone from learn-worker. The control plane, kubelets and kube-proxies stay: the cluster is ready for the next Lesson.',
    },
  },
  hotspots: [
    {
      id: 'api-server',
      label: 'API server',
      explanation:
        'The front door of the cluster. kubectl, the scheduler, the controller manager and every kubelet all talk to the cluster through it, and it saves objects in etcd.',
      position: [-3.2, 1.6, 1],
    },
    {
      id: 'etcd',
      label: 'etcd',
      explanation:
        'The cluster’s memory: a small database that stores every object, such as the Pods you asked for and where they run.',
      position: [-4.3, 1.3, -0.9],
    },
    {
      id: 'kubelet',
      label: 'kubelet',
      explanation:
        'The agent on every Node. It asks the API server which Pods belong on its Node, then has the container runtime (containerd) start their containers.',
      position: [0.6, 0.8, 1.4],
    },
  ],
});
