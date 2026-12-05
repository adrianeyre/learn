import { defineSceneMeta } from '../../lib/scene/types';

/**
 * Kubernetes Fundamentals · Deployments & ReplicaSets — Scene data (no Three.js):
 * per-Step camera and descriptions, Hotspots and the static fallback picture.
 */
export default defineSceneMeta({
  title: 'A Deployment managing ReplicaSets that keep the café Pods running, with a rolling update',
  fallback: {
    image: '/scenes/kubernetes-fundamentals-deployments-and-replicasets.svg',
    alt: 'A Deployment called cafe at the back manages two ReplicaSets. The old ReplicaSet, for version 1, has been scaled down to 0 Pods. The new ReplicaSet, for version 2, keeps 3 café Pods running. An arrow shows the rolling update moving Pods from the old ReplicaSet to the new one, at most one extra Pod at a time.',
  },
  initial: {
    camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
    description: 'A wide grey platform, the learn cluster, with nothing of the café running on it yet.',
  },
  steps: {
    'why-deployments': {
      camera: { position: [-2, 5.5, 8], target: [-2, 0.8, -0.5] },
      highlight: ['deployment'],
      keyTerm: 'Deployment',
      description:
        'A purple board, the cafe Deployment, stands at the back of the cluster. In front of it, a teal pad holds three pink café Pods: the three replicas it asked for.',
    },
    'three-layers': {
      camera: { position: [-2, 5, 7], target: [-2, 0.8, -0.3] },
      highlight: ['deployment', 'old-rs', 'old-link'],
      keyTerm: 'ReplicaSet',
      description:
        'A purple bar links the Deployment to the teal pad, its ReplicaSet. The three pink Pods sit on the ReplicaSet: the Deployment manages the ReplicaSet, and the ReplicaSet manages the Pods.',
    },
    'self-healing': {
      camera: { position: [-2, 4.5, 6.5], target: [-2, 0.6, 0.5] },
      highlight: ['replacement'],
      keyTerm: 'Self-healing',
      description:
        'One Pod has been knocked off the ReplicaSet and lies faded on the floor in front: it was deleted. A new, glowing Pod already stands in its place, so there are still three.',
    },
    scale: {
      camera: { position: [-2, 5.5, 7.5], target: [-2, 0.6, 0] },
      highlight: ['extra-pods'],
      keyTerm: 'Scaling',
      description:
        'Two more Pods, glowing, join the teal ReplicaSet, making five. After scaling back down, the ReplicaSet would remove two again.',
    },
    'rolling-update': {
      camera: { position: [0, 6, 9], target: [0, 0.6, 0] },
      highlight: ['new-rs', 'new-link'],
      keyTerm: 'Rolling update',
      description:
        'A second, orange ReplicaSet appears on the right, linked to the Deployment. It holds three yellow Pods running the new greeting. The old teal ReplicaSet on the left is still there but empty: it was scaled to 0, one Pod at a time.',
    },
    'roll-back': {
      camera: { position: [0, 6, 9], target: [0, 0.6, 0] },
      highlight: ['old-rs', 'old-link'],
      keyTerm: 'Rollback',
      description:
        'The rollback swaps them over. The teal ReplicaSet on the left has three pink Pods again, and the orange ReplicaSet on the right is empty, kept in case you need it.',
    },
    'tidy-up': {
      camera: { position: [0, 7, 10], target: [0, 0.5, 0] },
      highlight: ['cluster'],
      keyTerm: 'Clean up',
      description:
        'The Deployment, both ReplicaSets and all the Pods are gone. Only the grey learn cluster is left, ready for the next Lesson.',
    },
  },
  hotspots: [
    {
      id: 'deployment',
      label: 'Deployment',
      explanation:
        'The cafe Deployment. It holds the Pod template and the number of replicas, makes a ReplicaSet for each version of the template, and runs rolling updates between them.',
      position: [0, 2.3, -2.2],
    },
    {
      id: 'replicaset',
      label: 'ReplicaSet',
      explanation:
        'A ReplicaSet keeps exactly the right number of Pods that match its selector. If one disappears, it makes another. Old ReplicaSets are kept at 0 Pods so you can roll back.',
      position: [-2.2, 0.6, 1.8],
    },
    {
      id: 'strategy',
      label: 'maxSurge and maxUnavailable',
      explanation:
        'With maxSurge 1 and maxUnavailable 0, a rolling update adds at most one extra Pod at a time and never drops below the replicas you asked for, so the café never closes.',
      position: [0, 1.2, 0.4],
    },
  ],
});
