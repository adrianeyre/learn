import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes Fundamentals · What is Kubernetes? — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A control plane keeping three café Pods running across two worker Nodes',
  fallback: {
    image: '/scenes/kubernetes-fundamentals-what-is-kubernetes.svg',
    alt: 'A Kubernetes cluster. At the back, the control plane holds the desired state: three café Pods. Lines run from it to two worker Nodes in front. learn-worker runs two café Pods, one of them brand new because it replaced a deleted Pod. learn-worker2 runs one café Pod. The actual state, three Pods, matches the desired state.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.5, -0.5] },
    description: 'Two wide grey platforms, two computers, side by side on the floor.',
  },
  steps: {
    'the-problem': {
      camera: { position: [0, 6, 9], target: [0, 0.5, 0.5] },
      highlight: ['crashed'],
      keyTerm: 'Node',
      description:
        'Two computers, or Nodes, each with three pink containers on it. One container on the right-hand Node has fallen flat and turned grey: it crashed, and nobody is there to replace it.',
    },
    'desired-state': {
      camera: { position: [0, 6.5, 9.5], target: [0, 0.6, -1.5] },
      highlight: ['control-plane', 'desired'],
      keyTerm: 'Desired state',
      description:
        'A violet block, the control plane, appears at the back with violet lines to both Nodes. Beside it stand three see-through pink cubes: the desired state, three cafés. Only two real Pods run on the Nodes, so the actual state is one short.',
    },
    'create-a-cluster': {
      camera: { position: [0, 7, 10], target: [0, 0.5, -0.8] },
      highlight: ['control-plane', 'workers', 'images'],
      keyTerm: 'Control plane',
      description:
        'A fresh cluster: the control-plane Node at the back and two worker Nodes, learn-worker and learn-worker2, in front, with no Pods yet. A small stack of coloured layers on each worker Node is the learn-cafe:1.0 image, loaded by kind.',
    },
    'run-the-cafe': {
      camera: { position: [0, 6, 8.5], target: [0, 0.6, 0.5] },
      highlight: ['pods'],
      keyTerm: 'Pod',
      description:
        'Three pink café Pods appear on the worker Nodes: one on learn-worker on the left and two on learn-worker2 on the right. The three see-through cubes at the back now match three real Pods.',
    },
    'self-healing': {
      camera: { position: [-1, 6, 8.5], target: [-0.5, 0.6, 0.5] },
      highlight: ['new-pod'],
      keyTerm: 'Self-healing',
      description:
        'One Pod on learn-worker2 has gone. Straight away a new Pod appears on learn-worker, so there are three again, matching the three see-through cubes at the back.',
    },
    declarative: {
      camera: { position: [-2, 6, 7.5], target: [-1.5, 0.6, -2.5] },
      highlight: ['manifest', 'desired'],
      keyTerm: 'Declarative',
      description:
        'A flat yellow sheet, a manifest, lies beside the control plane. It describes the result you want, three cafés, and the control plane keeps that true.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 10], target: [0, 0.5, -0.5] },
      highlight: ['workers'],
      keyTerm: 'Clean up',
      description:
        'The Pods and the see-through cubes are gone. The cluster stays: the control plane and both worker Nodes, with the café image still loaded, ready for the next Lesson.',
    },
  },
  hotspots: [
    {
      id: 'control-plane',
      label: 'Control plane',
      explanation:
        'The brain of the cluster. It stores the desired state, decides which Node each Pod runs on, and keeps making the actual state match.',
      position: [0, 1.6, -3.4],
    },
    {
      id: 'worker-node',
      label: 'Worker Node',
      explanation:
        'One computer in the cluster that runs Pods. With kind, each Node is a Docker container on your computer, such as learn-worker.',
      position: [-2.6, 0.4, 2.5],
    },
    {
      id: 'pod',
      label: 'Café Pod',
      explanation:
        'The smallest thing Kubernetes runs: a wrapper round the café container. If one disappears, the Deployment asks for a new one to keep three running.',
      position: [2.6, 1.3, 1.2],
    },
  ],
});
