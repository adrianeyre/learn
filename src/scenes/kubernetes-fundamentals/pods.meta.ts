import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes Fundamentals · Pods — Scene data (no Three.js): per-Step camera
 * and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A Pod as a capsule holding containers that share a network and storage',
  fallback: {
    image: '/scenes/kubernetes-fundamentals-pods.svg',
    alt: 'A worker Node holds a Pod drawn as a capsule. Inside are two containers, cafe and checker. They share one IP address, so the checker reaches the café on localhost port 8000, and both mount the same emptyDir volume, called shared. Port forwarding links port 8000 on your computer to the café.',
  },
  initial: {
    camera: { position: [0, 5.5, 8.5], target: [0, 0.8, 0] },
    description: 'A grey platform: a worker Node in the learn cluster, with nothing on it yet.',
  },
  steps: {
    'write-a-pod': {
      camera: { position: [0, 5, 8], target: [0, 0.9, 0] },
      highlight: ['pod', 'cafe'],
      keyTerm: 'Pod',
      description:
        'A see-through purple capsule, the Pod, stands on the Node. Inside it is one pink container: the café.',
    },
    'look-inside': {
      camera: { position: [-1.5, 3.5, 5], target: [-0.6, 1, 0] },
      highlight: ['cafe', 'logs'],
      keyTerm: 'kubectl describe, logs and exec',
      description:
        'Close-up of the café container inside the Pod. A stack of thin yellow sheets beside it stands for its logs.',
    },
    'reach-the-pod': {
      camera: { position: [3, 4.5, 8], target: [1, 0.8, 1.5] },
      highlight: ['laptop', 'tunnel'],
      keyTerm: 'Port forwarding',
      description:
        'Your computer, a low grey block, sits on the floor in front of the Node. A yellow line runs from it into the café container: the port forward from port 8000.',
    },
    labels: {
      camera: { position: [0, 6, 7], target: [0, 1.5, 0] },
      highlight: ['label-tag', 'label-tag-2'],
      keyTerm: 'Label',
      description:
        'Two orange tags sit on top of the Pod capsule: its labels, app.kubernetes.io/name=learn-cafe and stage=practice.',
    },
    lifecycle: {
      camera: { position: [0, 5.5, 8.5], target: [0, 0.8, 0] },
      highlight: ['node'],
      keyTerm: 'Bare Pod',
      description:
        'The capsule and the café are gone. The Node is empty, and nothing puts the Pod back: a bare Pod is not replaced.',
    },
    'two-containers': {
      camera: { position: [0, 4.5, 7.5], target: [0, 0.9, 0] },
      highlight: ['checker', 'volume', 'localhost-link'],
      keyTerm: 'Sidecar',
      description:
        'A new, wider capsule holds two containers: the pink café and a yellow checker. A purple line joins them: localhost. A teal slab under both is the shared emptyDir volume.',
    },
    'tidy-up': {
      camera: { position: [0, 5.5, 8.5], target: [0, 0.8, 0] },
      highlight: ['node'],
      keyTerm: 'Clean up',
      description: 'The two-container Pod is gone. The Node is empty again, ready for the next Lesson.',
    },
  },
  hotspots: [
    {
      id: 'pod',
      label: 'Pod',
      explanation:
        'The smallest thing Kubernetes runs. It wraps one or more containers, gives them one shared IP address, and runs them together on one Node.',
      position: [0, 2.1, 0],
    },
    {
      id: 'shared-volume',
      label: 'emptyDir volume',
      explanation:
        'A folder that starts empty when the Pod starts. Both containers mount it at /shared, so the checker’s file can be read by the café. It is deleted with the Pod.',
      position: [0, 0.45, 1.1],
    },
    {
      id: 'localhost',
      label: 'localhost',
      explanation:
        'Containers in one Pod share a network, so the checker visits the café at http://localhost:8000/healthz. The café’s log shows the visits from 127.0.0.1.',
      position: [0, 1.2, 0],
    },
  ],
});
